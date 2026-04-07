// Supabase Edge Function to send reference number email via SendGrid
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SENDGRID_API_KEY = Deno.env.get('SENDGRID_API_KEY')
const SENDGRID_FROM_EMAIL = Deno.env.get('SENDGRID_FROM_EMAIL') || 'ajavalera@unp.edu.ph'
const SENDGRID_FROM_NAME = Deno.env.get('SENDGRID_FROM_NAME') || 'Ms Gorospe'

interface EmailRequest {
  to_email: string
  reference_number: string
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
    // In production, this should always require authentication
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
    if (!isTestMode) {
      const supabaseClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        {
          global: {
            headers: { Authorization: authHeader },
          },
        }
      )

      const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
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
    const { to_email, reference_number }: EmailRequest = await req.json()

    if (!to_email || !reference_number) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: to_email and reference_number' }),
        { 
          status: 400,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      )
    }

    // Prepare SendGrid email
    const emailData = {
      personalizations: [
        {
          to: [{ email: to_email }],
          subject: 'Your Reference Number',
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
          value: `Good day,\n\nYour reference number is: ${reference_number}\n\nPlease keep this for your records.\n\nRegards,\n${SENDGRID_FROM_NAME}`,
        },
        {
          type: 'text/html',
          value: `
            <p>Good day,</p>
            <p>Your reference number is:</p>
            <h2>${reference_number}</h2>
            <p>Please keep this for your records.</p>
            <br>
            <p>Regards,<br>${SENDGRID_FROM_NAME}</p>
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
        message: 'Email sent successfully',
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
    console.error('Error in send-reference-email function:', error)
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

