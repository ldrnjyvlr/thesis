// Supabase Edge Function to send test result notification email via SendGrid
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SENDGRID_API_KEY = Deno.env.get('SENDGRID_API_KEY')
const SENDGRID_FROM_EMAIL = Deno.env.get('SENDGRID_FROM_EMAIL') || 'ajavalera@unp.edu.ph'
const SENDGRID_FROM_NAME = Deno.env.get('SENDGRID_FROM_NAME') || 'Ms Gorospe'

interface EmailRequest {
  patient_id: string
  test_type: string
  test_id?: string
}

serve(async (req) => {
  try {
    // Handle CORS
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        },
      })
    }

    if (!SENDGRID_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'SendGrid API key not configured' }),
        { 
          status: 500,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      )
    }

    // Get the authorization header
    const authHeader = req.headers.get('Authorization')
    
    // Allow testing from Supabase Dashboard (when no auth header is provided)
    const isTestMode = !authHeader && Deno.env.get('ALLOW_TEST_MODE') === 'true'
    
    if (!authHeader && !isTestMode) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { 
          status: 401,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      )
    }

    // Verify the user is authenticated (skip in test mode)
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    if (!isTestMode) {
      const { data: { user }, error: userError } = await supabaseClient.auth.getUser(
        authHeader?.replace('Bearer ', '') ?? ''
      )
      if (userError || !user) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized' }),
          { 
            status: 401,
            headers: { 
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
            },
          }
        )
      }
    }

    // Parse request body
    const { patient_id, test_type, test_id }: EmailRequest = await req.json()

    if (!patient_id || !test_type) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: patient_id and test_type' }),
        { 
          status: 400,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      )
    }

    // Fetch patient information to get email
    const { data: patientInfo, error: patientError } = await supabaseClient
      .from('personal_info')
      .select('id, name, user_id')
      .eq('id', patient_id)
      .single()

    if (patientError || !patientInfo) {
      console.error('Error fetching patient info:', patientError)
      return new Response(
        JSON.stringify({ error: 'Patient not found' }),
        { 
          status: 404,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      )
    }

    // Fetch user email from users table
    let patientEmail: string | null = null
    
    const { data: userData, error: userDataError } = await supabaseClient
      .from('users')
      .select('email')
      .eq('id', patientInfo.user_id)
      .single()

    if (!userDataError && userData && userData.email) {
      patientEmail = userData.email
    } else {
      console.log('Email not found in users table, trying auth.users...')
      // Try to get email from auth.users as fallback using admin API
      try {
        const { data: authUser, error: authError } = await supabaseClient.auth.admin.getUserById(patientInfo.user_id)
        
        if (!authError && authUser?.user?.email) {
          patientEmail = authUser.user.email
        }
      } catch (authErr) {
        console.error('Error fetching email from auth.users:', authErr)
      }
    }

    if (!patientEmail) {
      return new Response(
        JSON.stringify({ error: 'Patient email not found' }),
        { 
          status: 404,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      )
    }
    const patientName = patientInfo.name || 'Patient'

    // Prepare email content based on test type
    const testTypeNames: Record<string, string> = {
      'psychological': 'Psychological Test',
      'neuropsychological': 'Neuropsychological Test',
      'neuropsychiatric': 'Neuropsychiatric Test',
      'psychotherapy': 'Psychotherapy Session',
      'aba_therapy': 'ABA Therapy Session'
    }

    const testTypeName = testTypeNames[test_type] || 'Test'

    // Prepare SendGrid email
    const emailData = {
      personalizations: [
        {
          to: [{ email: patientEmail }],
          subject: `Your ${testTypeName} Results Are Ready`,
        },
      ],
      from: {
        email: SENDGRID_FROM_EMAIL,
        name: SENDGRID_FROM_NAME,
      },
      reply_to: {
        email: SENDGRID_FROM_EMAIL,
      },
      content: [
        {
          type: 'text/plain',
          value: `Good day ${patientName},\n\nYour ${testTypeName} results have been completed and are now available for review.\n\nYou can log in to your account to view your test results.\n\nIf you have any questions, please feel free to contact us.\n\nRegards,\n${SENDGRID_FROM_NAME}`,
        },
        {
          type: 'text/html',
          value: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h2 style="color: #007bff;">Test Results Notification</h2>
              <p>Good day ${patientName},</p>
              <p>Your <strong>${testTypeName}</strong> results have been completed and are now available for review.</p>
              <p>You can log in to your account to view your test results.</p>
              <p>If you have any questions, please feel free to contact us.</p>
              <br>
              <p>Regards,<br>${SENDGRID_FROM_NAME}</p>
            </div>
          `,
        },
      ],
    }

    // Send email via SendGrid API
    const sendGridResponse = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SENDGRID_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailData),
    })

    if (!sendGridResponse.ok) {
      const errorText = await sendGridResponse.text()
      console.error('SendGrid error:', errorText)
      return new Response(
        JSON.stringify({ 
          error: 'Failed to send email',
          details: errorText,
        }),
        { 
          status: sendGridResponse.status,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      )
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Test result notification email sent successfully',
        recipient: patientEmail,
      }),
      { 
        status: 200,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    )

  } catch (error) {
    console.error('Error in send-test-result-email function:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error.message,
      }),
      { 
        status: 500,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    )
  }
})

