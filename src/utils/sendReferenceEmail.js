// Utility function to send reference number email via Supabase Edge Function
import { supabase } from '../lib/supabaseClient';

/**
 * Sends a reference number email to the user via SendGrid
 * @param {string} toEmail - Recipient email address
 * @param {string} referenceNumber - The reference number to send
 * @returns {Promise<{success: boolean, error?: string, needsDeployment?: boolean}>}
 */
export const sendReferenceEmail = async (toEmail, referenceNumber) => {
  try {
    // Get the current session for authentication
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !session) {
      console.error('No active session for sending email');
      return { success: false, error: 'Not authenticated' };
    }

    console.log('Attempting to call send-reference-email Edge Function...');
    console.log('Email:', toEmail, 'Reference:', referenceNumber);

    // Call the Supabase Edge Function
    const { data, error } = await supabase.functions.invoke('send-reference-email', {
      body: {
        to_email: toEmail,
        reference_number: referenceNumber,
      },
    });

    if (error) {
      console.error('Error calling send-reference-email function:', error);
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
        console.warn('Edge Function may not be deployed. Please deploy the send-reference-email function in Supabase Dashboard.');
        return { 
          success: false, 
          error: 'Edge Function not found. Please deploy the send-reference-email function in Supabase Dashboard.',
          needsDeployment: true
        };
      }

      return { success: false, error: error.message || 'Unknown error occurred' };
    }

    if (data?.error) {
      console.error('Error from send-reference-email function:', data.error);
      return { success: false, error: data.error };
    }

    console.log('Reference number email sent successfully to:', toEmail);
    return { success: true };

  } catch (error) {
    console.error('Error in sendReferenceEmail:', error);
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
        error: 'Edge Function not accessible. Please ensure the send-reference-email function is deployed in Supabase Dashboard.',
        needsDeployment: true
      };
    }

    return { success: false, error: error.message || 'Unknown error occurred' };
  }
};

