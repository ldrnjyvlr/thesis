// Utility function to send test result notification email via Supabase Edge Function
import { supabase } from '../lib/supabaseClient';

/**
 * Sends a test result notification email to the patient via SendGrid
 * @param {string} patientId - Patient ID from personal_info table
 * @param {string} testType - Type of test ('psychological', 'neuropsychological', 'neuropsychiatric')
 * @param {string} testId - Optional test ID
 * @returns {Promise<{success: boolean, error?: string, needsDeployment?: boolean}>}
 */
export const sendTestResultEmail = async (patientId, testType, testId = null) => {
  try {
    // Get the current session for authentication
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !session) {
      console.error('No active session for sending email');
      return { success: false, error: 'Not authenticated' };
    }

    console.log('Attempting to call send-test-result-email Edge Function...');
    console.log('Patient ID:', patientId, 'Test Type:', testType);

    // Call the Supabase Edge Function
    const { data, error } = await supabase.functions.invoke('send-test-result-email', {
      body: {
        patient_id: patientId,
        test_type: testType,
        test_id: testId,
      },
    });

    if (error) {
      console.error('Error calling send-test-result-email function:', error);
      console.error('Error details:', {
        message: error.message,
        name: error.name,
        stack: error.stack
      });

      // Check if it's a function not found error
      if (error.message?.includes('Failed to send a request') || 
          error.message?.includes('ERR_FAILED') ||
          error.message?.includes('404') ||
          error.name === 'FunctionsFetchError') {
        console.warn('Edge Function may not be deployed. Please deploy the send-test-result-email function in Supabase Dashboard.');
        return { 
          success: false, 
          error: 'Edge Function not found. Please deploy the send-test-result-email function in Supabase Dashboard.',
          needsDeployment: true
        };
      }

      return { success: false, error: error.message || 'Unknown error occurred' };
    }

    if (data?.error) {
      console.error('Error from send-test-result-email function:', data.error);
      return { success: false, error: data.error };
    }

    console.log('Test result notification email sent successfully to patient:', patientId);
    return { success: true };

  } catch (error) {
    console.error('Error in sendTestResultEmail:', error);
    console.error('Error details:', {
      message: error.message,
      name: error.name,
      stack: error.stack
    });

    // Check if it's a network/fetch error
    if (error.message?.includes('Failed to fetch') || 
        error.message?.includes('ERR_FAILED') ||
        error.name === 'TypeError') {
      return { 
        success: false, 
        error: 'Edge Function not accessible. Please ensure the send-test-result-email function is deployed in Supabase Dashboard.',
        needsDeployment: true
      };
    }

    return { success: false, error: error.message || 'Unknown error occurred' };
  }
};

