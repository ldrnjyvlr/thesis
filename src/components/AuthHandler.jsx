// components/AuthHandler.jsx - Fixed to prevent admin users from being treated as patients
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { useAuditLogger, AUDIT_ACTIONS } from '../utils/auditLogger';
import { sendReferenceEmail } from '../utils/sendReferenceEmail';
/**
 * This component handles authentication events and performs additional operations
 * required for new users, such as creating patient profiles automatically.
 */
const AuthHandler = ({ children, userRole }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('AuthHandler - Auth state changed:', event);
        console.log('Session user:', session?.user?.email);
        console.log('Email confirmed:', session?.user?.email_confirmed_at);
        
        if (event === 'SIGNED_IN') {
          // User just signed in - ensure their records are properly set up
          if (session?.user) {
            setIsProcessing(true);
            await handleUserSignIn(session.user);
            setIsProcessing(false);
          }
        } else if (event === 'USER_UPDATED') {
          // Handle email confirmations and other user updates
          if (session?.user) {
            setIsProcessing(true);
            await handleUserUpdate(session.user);
            setIsProcessing(false);
          }
        } else if (event === 'TOKEN_REFRESHED') {
          // Sometimes email confirmation happens during token refresh
          if (session?.user && (session.user.email_confirmed_at || session.user.confirmed_at)) {
            console.log('Email confirmed detected in TOKEN_REFRESHED event');
            setIsProcessing(true);
            await handleUserUpdate(session.user);
            setIsProcessing(false);
          }
        }
      }
    );

    // Also check on mount if user is already verified (with a delay to ensure everything is loaded)
    // Note: This runs in the background and won't block the app if email sending fails
    const checkExistingUser = async () => {
      try {
        // Wait a bit for the app to initialize
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && (session.user.email_confirmed_at || session.user.confirmed_at)) {
          console.log('Checking existing verified user on mount:', session.user.email);
          await ensureUserRecord(session.user);
          const role = await ensureUserRole(session.user);
          if (role === 'patient') {
            const referenceNumber = await ensurePatientInfo(session.user);
            if (referenceNumber) {
              // Try to send email, but don't fail if Edge Function isn't deployed
              // This is a non-blocking operation
              console.log('Attempting to send reference number email for existing verified user:', referenceNumber);
              try {
                const emailResult = await sendReferenceEmail(session.user.email, referenceNumber);
                if (emailResult.success) {
                  console.log('✅ Reference number email sent successfully on mount');
                } else {
                  if (emailResult.needsDeployment) {
                    console.warn('⚠️ Edge Function not deployed. Email not sent. Reference number:', referenceNumber);
                    console.warn('📖 See EDGE_FUNCTION_DEPLOYMENT.md for deployment instructions.');
                  } else {
                    console.warn('⚠️ Failed to send reference number email:', emailResult.error);
                  }
                }
              } catch (emailError) {
                // Don't throw - this is a non-critical operation
                console.warn('⚠️ Email sending failed (non-critical):', emailError.message);
                console.warn('📖 Reference number is:', referenceNumber);
                console.warn('📖 See EDGE_FUNCTION_DEPLOYMENT.md to enable email sending.');
              }
            } else {
              console.log('No reference number found for existing verified user');
            }
          }
        }
      } catch (error) {
        // Don't let this break the app
        console.error('Error checking existing user (non-critical):', error);
      }
    };
    
    // Run in background, don't await
    checkExistingUser().catch(err => {
      console.warn('Background check failed (non-critical):', err);
    });

    // Cleanup listener on unmount
    return () => {
      subscription?.unsubscribe();
    };
  }, [navigate, userRole]);

  // Handle user sign in
  const handleUserSignIn = async (authUser) => {
    try {
      console.log('handleUserSignIn called for:', authUser.email);
      console.log('Email confirmed:', authUser.email_confirmed_at, 'Confirmed:', authUser.confirmed_at);
      
      // 1. Check if the user exists in the users table
      await ensureUserRecord(authUser);
      
      // 2. Check if user has a role
      const role = await ensureUserRole(authUser);
      
      // 3. Only create patient info if the user is actually a patient
      if (role === 'patient') {
        const referenceNumber = await ensurePatientInfo(authUser);
        
        // Check if email is confirmed and send reference number email
        // This handles the case where user verifies email and signs in
        // Email sending is non-blocking - app continues even if it fails
        if ((authUser.email_confirmed_at || authUser.confirmed_at) && referenceNumber) {
          console.log('Email confirmed on sign in. Reference number:', referenceNumber);
          // Send email in background, don't block the flow
          sendReferenceEmail(authUser.email, referenceNumber)
            .then(emailResult => {
              if (emailResult.success) {
                console.log('✅ Reference number email sent successfully on sign in');
              } else {
                if (emailResult.needsDeployment) {
                  console.warn('⚠️ Edge Function not deployed. Email not sent.');
                  console.warn('📖 See EDGE_FUNCTION_DEPLOYMENT.md for deployment instructions.');
                } else {
                  console.warn('⚠️ Failed to send reference number email:', emailResult.error);
                }
              }
            })
            .catch(emailError => {
              // Don't throw - this is non-critical
              console.warn('⚠️ Email sending failed (non-critical):', emailError.message);
            });
        } else if (!authUser.email_confirmed_at && !authUser.confirmed_at) {
          console.log('Email not yet confirmed, skipping email send');
        } else if (!referenceNumber) {
          console.log('No reference number available yet, skipping email send');
        }
      } else {
        console.log(`User is ${role}, skipping patient info creation`);
      }
      
      console.log('User setup complete for:', authUser.email);
      
    } catch (error) {
      console.error('Error in handleUserSignIn:', error);
    }
  };
  
  // Handle user update (like email confirmation)
  const handleUserUpdate = async (authUser) => {
    try {
      console.log('handleUserUpdate called for:', authUser.email);
      console.log('Email confirmed:', authUser.email_confirmed_at, 'Confirmed:', authUser.confirmed_at);
      
      // Check if email was just confirmed (either field can indicate confirmation)
      const isEmailConfirmed = authUser.email_confirmed_at || authUser.confirmed_at;
      
      if (isEmailConfirmed) {
        console.log('User confirmed email:', authUser.email);
        
        // Ensure all required records exist
        await ensureUserRecord(authUser);
        const role = await ensureUserRole(authUser);
        
        // Only create patient info if user is a patient
        if (role === 'patient') {
          const referenceNumber = await ensurePatientInfo(authUser);
          
          console.log('Reference number retrieved:', referenceNumber);
          
          // If reference number was just created or exists, try to send email
          // Email sending is non-blocking - app continues even if it fails
          if (referenceNumber) {
            console.log('Reference number retrieved:', referenceNumber);
            // Send email in background, don't block the flow
            sendReferenceEmail(authUser.email, referenceNumber)
              .then(emailResult => {
                if (emailResult.success) {
                  console.log('✅ Reference number email sent successfully');
                } else {
                  if (emailResult.needsDeployment) {
                    console.warn('⚠️ Edge Function not deployed. Email not sent.');
                    console.warn('📖 Reference number:', referenceNumber);
                    console.warn('📖 See EDGE_FUNCTION_DEPLOYMENT.md for deployment instructions.');
                  } else {
                    console.warn('⚠️ Failed to send reference number email:', emailResult.error);
                  }
                }
              })
              .catch(emailError => {
                // Don't throw - this is non-critical
                console.warn('⚠️ Email sending failed (non-critical):', emailError.message);
                console.warn('📖 Reference number is:', referenceNumber);
              });
          } else {
            console.warn('No reference number found for patient:', authUser.email);
          }
        } else {
          console.log(`User is ${role}, skipping reference number email`);
        }
      } else {
        console.log('Email not confirmed yet in USER_UPDATED event');
      }
    } catch (error) {
      console.error('Error in handleUserUpdate:', error);
    }
  };

  // Ensure user record exists in users table
  const ensureUserRecord = async (authUser) => {
    try {
      // Check if user exists
      const { data: existingUser, error: userError } = await supabase
        .from('users')
        .select('id')
        .eq('id', authUser.id)
        .single();

      if (userError && userError.code !== 'PGRST116') {
        console.error('Error checking for existing user:', userError);
        throw userError;
      }

      // If user doesn't exist, create one
      if (!existingUser) {
        const metadata = authUser.user_metadata || {};
        const firstName = (metadata.first_name || '').trim();
        const middleName = (metadata.middle_name || '').trim();
        const lastName = (metadata.last_name || '').trim();

        let normalizedFullName = metadata.full_name || authUser.email.split('@')[0];

        // Prefer structured name parts when available
        if (firstName || middleName || lastName) {
          const firstMiddle = middleName ? `${firstName} ${middleName}`.trim() : firstName;
          if (lastName && firstMiddle) {
            normalizedFullName = `${lastName}, ${firstMiddle}`;
          } else {
            normalizedFullName = [lastName, firstName, middleName].filter(Boolean).join(' ');
          }
        }

        const { error } = await supabase
          .from('users')
          .insert([
            {
              id: authUser.id,
              full_name: normalizedFullName,
              email: authUser.email,
              avatar_url: authUser.user_metadata?.avatar_url || null,
              created_at: new Date(),
              updated_at: new Date()
            }
          ]);

        if (error) {
          console.error('Error creating user record:', error);
          throw error;
        }

        console.log('Created new user record for:', authUser.email);
      }
    } catch (error) {
      console.error('Error in ensureUserRecord:', error);
      throw error;
    }
  };

  // Ensure user has a role and return it
  const ensureUserRole = async (authUser) => {
    try {
      // Check if role exists
      const { data: existingRole, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', authUser.id)
        .single();

      if (roleError && roleError.code !== 'PGRST116') {
        console.error('Error checking user role:', roleError);
        throw roleError;
      }

      // If role already exists, return it
      if (existingRole) {
        console.log(`User ${authUser.email} has role: ${existingRole.role}`);
        return existingRole.role;
      }
      
      // No existing role - check metadata for role
      const metadataRole = authUser.user_metadata?.role;
      
      // IMPORTANT: Don't default to patient for all users
      // Only default to patient if no role is specified in metadata
      let role = 'patient';
      
      if (metadataRole) {
        // Use the role from metadata if available
        role = metadataRole;
        console.log(`Using role from metadata: ${role}`);
      } else {
        // Check if this user might be an admin based on email domain or other criteria
        if (authUser.email && authUser.email.includes('@admin.')) {
          role = 'admin';
        }
        console.log(`No metadata role, defaulting to: ${role}`);
      }
      
      // Create the role
      const { error } = await supabase
        .from('user_roles')
        .insert([
          {
            user_id: authUser.id,
            role: role,
            created_at: new Date(),
            updated_at: new Date()
          }
        ]);

      if (error) {
        console.error('Error creating user role:', error);
        throw error;
      }

      console.log(`Created ${role} role for user:`, authUser.email);
      return role;
    } catch (error) {
      console.error('Error in ensureUserRole:', error);
      throw error;
    }
  };

  // Ensure patient has personal info
  const ensurePatientInfo = async (authUser) => {
    try {
      // Double-check that user is actually a patient
      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', authUser.id)
        .single();

      if (roleError) {
        console.error('Error checking user role for patient info:', roleError);
        throw roleError;
      }

      // Only proceed if user is confirmed to be a patient
      if (roleData.role !== 'patient') {
        console.log(`User is ${roleData.role}, not creating patient info`);
        return null;
      }

      // Check if personal_info already exists
      const { data: existingInfo, error: infoError } = await supabase
        .from('personal_info')
        .select('id, sex, civil_status')
        .eq('user_id', authUser.id)
        .single();

      if (infoError && infoError.code !== 'PGRST116') {
        console.error('Error checking for existing patient info:', infoError);
        throw infoError;
      }

      // If personal_info doesn't exist, create it
      if (!existingInfo) {
        const metadata = authUser.user_metadata || {};
        const firstName = (metadata.first_name || '').trim();
        const middleName = (metadata.middle_name || '').trim();
        const lastName = (metadata.last_name || '').trim();

        let formattedName = metadata.full_name || authUser.email.split('@')[0];

        // Prefer structured name parts when available
        if (firstName || middleName || lastName) {
          const firstMiddle = middleName ? `${firstName} ${middleName}`.trim() : firstName;
          if (lastName && firstMiddle) {
            formattedName = `${lastName}, ${firstMiddle}`;
          } else {
            formattedName = [lastName, firstName, middleName].filter(Boolean).join(' ');
          }
        } else if (formattedName && !formattedName.includes(',')) {
          // Fallback: attempt to normalize plain full name string
          const nameParts = formattedName.split(' ').filter(Boolean);
          if (nameParts.length > 1) {
            const fallbackLastName = nameParts[nameParts.length - 1];
            const fallbackFirstMiddle = nameParts.slice(0, nameParts.length - 1).join(' ');
            formattedName = `${fallbackLastName}, ${fallbackFirstMiddle}`;
          }
        }

        const { data: newPatientInfo, error } = await supabase
          .from('personal_info')
          .insert([
            {
              user_id: authUser.id,
              name: formattedName,
              sex: 'Unspecified',
              civil_status: 'Unspecified',
              date_of_birth: null,
              place_of_birth: 'Unspecified',
              nationality: 'Filipino',
              religion: 'Unspecified',
              occupation: 'Unspecified',
              address: 'Unspecified',
              educational_attainment: 'Unspecified',
              purpose_of_examination: 'Initial Assessment',
              date_of_examination: new Date(),
              created_at: new Date(),
              updated_at: new Date()
            }
          ])
          .select('reference_number')
          .single();

        if (error) {
          console.error('Error creating patient personal info:', error);
          throw error;
        }

        console.log('Created personal info for patient:', authUser.email);
        
        // Return the reference number if it was created
        return newPatientInfo?.reference_number || null;
      }
      
      // If personal_info exists, fetch the reference number and check if profile is incomplete
      const { data: patientInfo, error: fetchError } = await supabase
        .from('personal_info')
        .select('reference_number, sex, civil_status')
        .eq('user_id', authUser.id)
        .single();
      
      // If record exists but is incomplete, navigate to complete profile
      // Only do this for patients
      if (patientInfo && (
        patientInfo.sex === 'Unspecified' || 
        patientInfo.civil_status === 'Unspecified'
      )) {
        // Use setTimeout to avoid navigate during render
        setTimeout(() => {
          navigate('/complete-profile');
        }, 100);
      }
      
      // Return the reference number if it exists
      if (!fetchError && patientInfo?.reference_number) {
        return patientInfo.reference_number;
      }
      
      return null;
    } catch (error) {
      console.error('Error in ensurePatientInfo:', error);
      throw error;
    }
  };

  // We don't need to show a loading state as this happens in the background
  // Just render the children as normal
  return <>{children}</>;
};

export default AuthHandler;