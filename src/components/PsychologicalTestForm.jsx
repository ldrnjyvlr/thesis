// components/PsychologicalTestForm.jsx - Updated with Blue-filled Range Sliders
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaArrowRight, FaSave, FaCheck } from 'react-icons/fa';
import { useNotification } from '../contexts/NotificationContext';
import { logAuditEvent, AUDIT_ACTIONS, RESOURCE_TYPES } from '../utils/auditLogger';
import { sendTestResultEmail } from '../utils/sendTestResultEmail';
import {
  getCompositeWorkplaceRating,
  getWorkplaceSkillInterpretation
} from '../utils/interpretationUtils';

const PsychologicalTestForm = ({ testId = null, onSuccess, userRole, testData = null }) => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();
  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState([]);
  const [availablePatients, setAvailablePatients] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [currentUser, setCurrentUser] = useState(null);
  const [currentPatient, setCurrentPatient] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  
  // Form data state
  const [formData, setFormData] = useState({
    patient_id: '',
    date_of_examination: new Date().toISOString().split('T')[0],
    // CFIT data - REORDERED: Raw Score, IQ Equivalent, Percentile
    cfit_raw_score: '',
    cfit_iq_equivalent: '',
    cfit_percentile: '',
    cfit_interpretation: '',
    // 16PF data with interpretations
    personality_factors: {
      warmth: '5',
      reasoning: '5',
      emotionalStability: '5',
      dominance: '5',
      liveliness: '5',
      ruleConsciousness: '5',
      socialBoldness: '5',
      sensitivity: '5',
      vigilance: '5',
      abstractedness: '5',
      privateness: '5',
      apprehension: '5',
      opennessToChange: '5',
      selfReliance: '5',
      perfectionism: '5',
      tension: '5'
    },
    personality_interpretations: {
      warmth: '',
      reasoning: '',
      emotionalStability: '',
      dominance: '',
      liveliness: '',
      ruleConsciousness: '',
      socialBoldness: '',
      sensitivity: '',
      vigilance: '',
      abstractedness: '',
      privateness: '',
      apprehension: '',
      opennessToChange: '',
      selfReliance: '',
      perfectionism: '',
      tension: ''
    },
    // Workplace Skills data
    workplace_skills: {
      communication: 'average',
      adaptingToChange: 'average',
      problemSolving: 'average',
      workEthics: 'average',
      technologicalLiteracy: 'average',
      teamwork: 'average',
      summary_type: 'average', // 'above_average', 'average', 'below_average'
      summary: ''
    },
    remarks: 'The psychological test result is only suggestive of central behavioral tendencies and should still be correlated with clinical findings.'
  });

  // CFIT conversion table
  const cfitConversionTable = {
    7: { percentile: 1, iq: 55 },
    8: { percentile: 1, iq: 57 },
    9: { percentile: 1, iq: 60 },
    10: { percentile: 1, iq: 63 },
    11: { percentile: 2, iq: 67 },
    12: { percentile: 3, iq: 70 },
    13: { percentile: 4, iq: 72 },
    14: { percentile: 6, iq: 75 },
    15: { percentile: 8, iq: 78 },
    16: { percentile: 12, iq: 81 },
    17: { percentile: 17, iq: 85 },
    18: { percentile: 25, iq: 88 },
    19: { percentile: 28, iq: 91 },
    20: { percentile: 35, iq: 94 },
    21: { percentile: 40, iq: 96 },
    22: { percentile: 50, iq: 100 },
    23: { percentile: 58, iq: 105 },
    24: { percentile: 65, iq: 106 },
    25: { percentile: 72, iq: 109 },
    26: { percentile: 79, iq: 113 },
    27: { percentile: 84, iq: 116 },
    28: { percentile: 86, iq: 117 },
    29: { percentile: 90, iq: 121 },
    30: { percentile: 93, iq: 124 },
    31: { percentile: 96, iq: 128 },
    32: { percentile: 67, iq: 131 },
    33: { percentile: 98, iq: 133 },
    34: { percentile: 99, iq: 137 },
    35: { percentile: 99, iq: 140 },
    36: { percentile: 99, iq: 142 },
    37: { percentile: 99, iq: 145 },
    38: { percentile: 99, iq: 149 },
    39: { percentile: 99, iq: 152 },
    40: { percentile: 99, iq: 155 },
    41: { percentile: 99, iq: 157 },
    42: { percentile: 99, iq: 161 },
    43: { percentile: 99, iq: 165 },
    44: { percentile: 99, iq: 167 },
    45: { percentile: 99, iq: 169 },
    46: { percentile: 99, iq: 173 },
    47: { percentile: 99, iq: 176 },
    48: { percentile: 99, iq: 179 }
  };
  
  // Utility functions for personalization (keeping only CFIT-specific ones)
  const getPronouns = (gender) => {
    if (!gender) return { subject: 'they', object: 'them', possessive: 'their', reflexive: 'themselves' };
    
    const normalizedGender = gender.toLowerCase();
    if (normalizedGender === 'male' || normalizedGender === 'boy') {
      return { subject: 'he', object: 'him', possessive: 'his', reflexive: 'himself' };
    } else if (normalizedGender === 'female' || normalizedGender === 'girl') {
      return { subject: 'she', object: 'her', possessive: 'her', reflexive: 'herself' };
    }
    
    return { subject: 'they', object: 'them', possessive: 'their', reflexive: 'themselves' };
  };
  
  const getLastName = (fullName) => {
    if (!fullName) return 'the client';
    
    // Assumes format "Last, First Middle"
    const parts = fullName.split(',');
    if (parts.length > 1) {
      return parts[0].trim();
    }
    
    // If not in that format, try to get last word
    const nameParts = fullName.split(' ');
    return nameParts[nameParts.length - 1].trim();
  };
  
  // Effects
  useEffect(() => {
    getCurrentUser();
    fetchPatients();
    
    if (testId) {
      fetchTestData();
    }
  }, [testId]);

  // Populate form data when in edit mode
  useEffect(() => {
    if (testData) {
      setFormData({
        ...formData,
        ...testData,
        // Ensure nested objects are properly handled
        personality_factors: testData.personality_factors || formData.personality_factors,
        personality_interpretations: testData.personality_interpretations || formData.personality_interpretations,
        workplace_skills: testData.workplace_skills || formData.workplace_skills
      });
      
      // Set the selected patient if we have patient info
      if (testData.personal_info) {
        setSelectedPatient(testData.personal_info);
      }
    }
  }, [testData]);
  
  // Update personality interpretations when patient or scores change
  useEffect(() => {
    if (selectedPatient) {
      generatePersonalityInterpretationsForm();
    }
  }, [selectedPatient, formData.personality_factors]);
  
  // Fetch test data for editing
  const fetchTestData = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('psychological_tests')
        .select('*')
        .eq('id', testId)
        .single();
        
      if (error) throw error;
      
      // Update form data with fetched test data
      setFormData({
        ...formData,
        ...data
      });
    } catch (error) {
      console.error('Error fetching test data:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Get current logged in user
  const getCurrentUser = async () => {
    try {
      const { data: session } = await supabase.auth.getSession();
      
      if (session?.session?.user) {
        const currentUserId = session.session.user.id;
        setCurrentUser(session.session.user);
        
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('id', currentUserId)
          .single();
          
        if (userError) throw userError;
        
        const { data: roleData, error: roleError } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', currentUserId)
          .single();
          
        if (roleError) throw roleError;
        
        const userRole = roleData?.role;
        
        if (userRole === 'psychometrician') {
          // Auto-assign current user as psychometrician if needed
        }
        
        if (userRole === 'patient') {
          const { data: patientData, error: patientError } = await supabase
            .from('personal_info')
            .select('id')
            .eq('user_id', currentUserId)
            .single();
            
          if (patientError) throw patientError;
          
          if (patientData) {
            setCurrentPatient(patientData);
            setFormData(prev => ({
              ...prev,
              patient_id: patientData.id
            }));
          }
        }
      }
    } catch (error) {
      console.error('Error getting current user:', error);
    }
  };
  
  // Fetch patients
  const fetchPatients = async () => {
    try {
      console.log('Fetching patients...');

      // Determine current user + role (for role-based filtering)
      const { data: session } = await supabase.auth.getSession();
      const currentUserId = session?.session?.user?.id ?? null;

      let currentRole = null;
      if (currentUserId) {
        const { data: roleData, error: roleError } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', currentUserId)
          .single();

        if (roleError) {
          console.warn('Error fetching current user role (continuing without role filter):', roleError);
        } else {
          currentRole = roleData?.role ?? null;
        }
      }
      
      // First, get all user IDs that are patients
      const { data: patientUserIds, error: roleError } = await supabase
        .from('user_roles')
        .select('user_id')
        .eq('role', 'patient');
        
      if (roleError) {
        console.error('Error fetching patient user IDs:', roleError);
        throw roleError;
      }
      
      console.log('Patient user IDs:', patientUserIds);
      
      if (!patientUserIds || patientUserIds.length === 0) {
        console.log('No patients found in user_roles table');
        console.log('DEBUG: Fetching all personal_info records to see what exists...');
        
        // Debug: Show all personal_info records
        const { data: allPersonalInfo, error: debugError } = await supabase
          .from('personal_info')
          .select('id, name, age, sex, user_id')
          .order('name');
          
        console.log('DEBUG: All personal_info records:', allPersonalInfo);
        
        // Debug: Show all user_roles records
        const { data: allRoles, error: rolesError } = await supabase
          .from('user_roles')
          .select('user_id, role');
          
        console.log('DEBUG: All user_roles records:', allRoles);
        
        setPatients([]);
        setAvailablePatients([]);
        return;
      }
      
      // Extract user IDs
      const userIds = patientUserIds.map(role => role.user_id);
      
      // Now fetch personal_info for those user IDs
      const { data: allPatients, error: patientError } = await supabase
        .from('personal_info')
        .select('id, name, age, sex')
        .in('user_id', userIds)
        .order('name');

      console.log('All patients from personal_info:', allPatients);

      if (patientError) {
        console.error('Error fetching patient personal info:', patientError);
        throw patientError;
      }

      setPatients(allPatients || []);

      // Fetch appointments for psychological test – only show patients who booked/appointed this service
      let appointmentQuery = supabase
        .from('appointments')
        .select('patient_id')
        .eq('appointment_type', 'psychological_test');

      // Exclude cancelled appointments from patient selection
      appointmentQuery = appointmentQuery.neq('status', 'cancelled');

      // Psychometricians should only see patients assigned to them
      if (currentRole === 'psychometrician' && currentUserId) {
        appointmentQuery = appointmentQuery.eq('psychometrician_id', currentUserId);
      }

      const { data: appointments, error: appointmentError } = await appointmentQuery;

      if (appointmentError) {
        console.error('Error fetching psychological test appointments:', appointmentError);
        setPatients(allPatients || []);
        setAvailablePatients(allPatients || []);
        return;
      }

      // Unique patient IDs who have a psychological test appointment (booked or scheduled)
      const appointedPatientIds = new Set(
        (appointments || []).map(a => a.patient_id).filter(Boolean)
      );

      // Only show patients who have an appointment for psychological test
      const filtered = (allPatients || []).filter(p => appointedPatientIds.has(p.id));

      console.log('Available patients (with psychological test appointment):', filtered);
      setPatients(filtered);
      setAvailablePatients(filtered);
    } catch (error) {
      console.error('Error fetching patients:', error);
      setPatients([]);
      setAvailablePatients([]);
    }
  };
  
  
  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Clamp cfit_raw_score to 49
    if (name === 'cfit_raw_score') {
      let val = value;
      if (val === '') {
        setFormData({
          ...formData,
          [name]: ''
        });
        return;
      }
      let num = parseInt(val, 10);
      if (isNaN(num)) num = '';
      if (num > 49) num = 49;
      if (num < 1) num = 1;
      setFormData({
        ...formData,
        [name]: num
      });
      calculateCFIT(num);
      return;
    }

    // Handle WSS summary type dropdown (manual override allowed)
    if (name === 'workplace_skills.summary_type') {
      setFormData({
        ...formData,
        workplace_skills: {
          ...formData.workplace_skills,
          summary_type: value
        }
      });
      // Regenerate summary from database based on the chosen rating
      generateWorkplaceSkillsSummary(value);
      return;
    }

    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }

    // Update selected patient
    if (name === 'patient_id') {
      const patient = patients.find(p => p.id === value);
      setSelectedPatient(patient);
    }
  };

  // Helper to build interpretation text from DB template
  const buildCFITInterpretationFromTemplate = (template, lastName, pronouns) => {
    if (!template) return '';
    
    let text = template;
    const replacements = {
      '{{LastName}}': lastName,
      '{{lastName}}': lastName,
      '{{subjectPronoun}}': pronouns.subject,
      '{{objectPronoun}}': pronouns.object,
      '{{possessivePronoun}}': pronouns.possessive,
      '{{reflexivePronoun}}': pronouns.reflexive
    };
    
    Object.entries(replacements).forEach(([key, value]) => {
      if (!value) return;
      text = text.split(key).join(value);
    });
    
    return text;
  };

  // Determine IQ classification band for CFIT
  const getCFITClassification = (iqEquivalent) => {
    if (!iqEquivalent || Number.isNaN(Number(iqEquivalent))) return null;
    const iq = Number(iqEquivalent);

    if (iq >= 130) return 'Very Superior';
    if (iq >= 121) return 'Superior';
    if (iq >= 111) return 'Above Average';
    if (iq >= 104) return 'High Average';
    if (iq >= 96)  return 'Average';
    if (iq >= 89)  return 'Low Average';
    if (iq >= 79)  return 'Below Average';
    if (iq >= 72)  return 'Low';
    if (iq >= 1)   return 'Very Low';
    return null;
  };

  // Fetch CFIT interpretation template from database based on IQ band
  const fetchCFITInterpretationFromDB = async (iqEquivalent) => {
    try {
      const classification = getCFITClassification(iqEquivalent);
      if (!classification || !selectedPatient) return '';

      const { data, error } = await supabase
        .from('cfit_interpretations')
        .select('template')
        .eq('classification', classification)
        .single();

      if (error) {
        console.error('Error fetching CFIT interpretation from DB:', error);
        return '';
      }

      const lastName = getLastName(selectedPatient?.name);
      const pronouns = getPronouns(selectedPatient?.sex);

      return buildCFITInterpretationFromTemplate(
        data?.template || '',
        lastName,
        pronouns
      );
    } catch (error) {
      console.error('Unexpected error fetching CFIT interpretation from DB:', error);
      return '';
    }
  };

  // Auto-calculate CFIT based on raw score
  const calculateCFIT = async (rawScore) => {
    const score = parseInt(rawScore);
    if (!score || !selectedPatient) {
      setFormData(prev => ({
        ...prev,
        cfit_iq_equivalent: "0",
        cfit_percentile: "0",
        cfit_interpretation: ""
      }));
      return;
    }

    // Get conversion data from table
    const conversionData = cfitConversionTable[score];

    if (!conversionData) {
      // Handle scores outside the table range
      let percentile, iqEquivalent;
      if (score < 7) {
        percentile = 1;
        iqEquivalent = 50;
      } else if (score > 48) {
        percentile = 99;
        iqEquivalent = 180;
      } else {
        return; // Should not happen
      }

      // Get DB-driven interpretation (fallback to empty string on error)
      const dbInterpretation = await fetchCFITInterpretationFromDB(iqEquivalent);

      setFormData(prev => ({
        ...prev,
        cfit_iq_equivalent: iqEquivalent.toString(),
        cfit_percentile: percentile.toString(),
        cfit_interpretation: dbInterpretation || ""
      }));
      return;
    }

    // Generate DB-driven interpretation
    const interpretation = await fetchCFITInterpretationFromDB(conversionData.iq);

    // Update form data
    setFormData(prev => ({
      ...prev,
      cfit_iq_equivalent: conversionData.iq.toString(),
      cfit_percentile: conversionData.percentile.toString(),
      cfit_interpretation: interpretation || ""
    }));
  };
  
  // Generate personality interpretations based on scores (database-driven)
  const generatePersonalityInterpretationsForm = async () => {
    if (!selectedPatient) return;
    
    try {
      // Fetch all 16PF templates once per update
      const { data, error } = await supabase
        .from('personality_factor_interpretations')
        .select('factor_key, score_band, template');

      if (error) {
        console.error('Error fetching personality factor interpretations from DB:', error);
        return;
      }

      const lastName = getLastName(selectedPatient.name);
      const pronouns = getPronouns(selectedPatient.sex);

      // Build lookup map: `${factor_key}_${score_band}` -> template
      const templateMap = {};
      (data || []).forEach(row => {
        const key = `${row.factor_key}_${row.score_band}`;
        templateMap[key] = row.template;
      });

      const newInterpretations = {};

      Object.entries(formData.personality_factors).forEach(([factor, value]) => {
        const score = parseInt(value);
        if (!score || Number.isNaN(score)) {
          newInterpretations[factor] = '';
          return;
        }

        const band = score >= 6 ? 'high' : 'low';
        const templateKey = `${factor}_${band}`;
        const template = templateMap[templateKey] || '';

        // Reuse CFIT-style templating for personalization
        newInterpretations[factor] = buildCFITInterpretationFromTemplate(
          template,
          lastName,
          pronouns
        );
      });

      setFormData(prev => ({
        ...prev,
        personality_interpretations: newInterpretations
      }));
    } catch (err) {
      console.error('Unexpected error generating personality interpretations from DB:', err);
    }
  };
  
  // Generate workplace skills summary using database-driven templates.
  // If forcedType is provided, use that rating; otherwise compute composite from skills.
  const generateWorkplaceSkillsSummary = async (forcedType = null) => {
    try {
      const { workplace_skills } = formData;
      let rating = forcedType;

      if (!rating) {
        rating = getCompositeWorkplaceRating(workplace_skills);
      }

      const summary = await getWorkplaceSkillInterpretation('summary', rating);

      setFormData(prev => ({
        ...prev,
        workplace_skills: {
          ...prev.workplace_skills,
          summary_type: rating,
          summary: summary || prev.workplace_skills.summary
        }
      }));

      return summary;
    } catch (error) {
      console.error('Error generating workplace skills summary from DB:', error);
      return '';
    }
  };
  
  // Validate form
  const validateForm = () => {
    const errors = {};
    
    if (!formData.patient_id) errors.patient_id = 'Patient is required';
    if (!formData.cfit_raw_score) errors.cfit_raw_score = 'Raw score is required';
    if (!formData.cfit_iq_equivalent) errors.cfit_iq_equivalent = 'IQ Equivalent is required';
    if (!formData.cfit_percentile) errors.cfit_percentile = 'Percentile is required';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    
    try {
      setLoading(true);
      
      // Generate workplace skills summary from DB if not set
      if (!formData.workplace_skills.summary) {
        await generateWorkplaceSkillsSummary();
      }
      
      // Prepare data for saving
      const testData = {
        patient_id: formData.patient_id,
        cfit_raw_score: formData.cfit_raw_score,
        cfit_percentile: formData.cfit_percentile,
        cfit_iq_equivalent: formData.cfit_iq_equivalent,
        cfit_interpretation: formData.cfit_interpretation,
        personality_factors: formData.personality_factors,
        personality_interpretations: formData.personality_interpretations,
        workplace_skills: formData.workplace_skills,
        workplace_skills_interpretation: formData.workplace_skills.summary,
        remarks: formData.remarks,
        updated_at: new Date()
      };
      
      let savedTestId = testId;
      
      if (testId) {
        // Update existing record
        const { data, error } = await supabase
          .from('psychological_tests')
          .update(testData)
          .eq('id', testId)
          .select();
          
        if (error) throw error;
        
        // Log audit event for test update
        await logAuditEvent({
          actionType: AUDIT_ACTIONS.UPDATE,
          resourceType: RESOURCE_TYPES.TEST_RESULT,
          resourceId: testId,
          description: 'Psychological test record updated',
          details: {
            test_id: testId,
            test_type: 'psychological',
            patient_id: testData.patient_id,
            updated_by_user: currentUser?.id,
            user_role: userRole
          }
        });
        
        console.log('Test updated:', data);
      } else {
        // Create new record
        testData.created_at = new Date();
        
        const { data: newTestData, error } = await supabase
          .from('psychological_tests')
          .insert([testData])
          .select();
          
        if (error) throw error;
        savedTestId = newTestData[0]?.id;
        
        // Log audit event for test creation
        await logAuditEvent({
          actionType: AUDIT_ACTIONS.CREATE,
          resourceType: RESOURCE_TYPES.TEST_RESULT,
          resourceId: savedTestId,
          description: 'Psychological test record created',
          details: {
            test_id: savedTestId,
            test_type: 'psychological',
            patient_id: testData.patient_id,
            created_by_user: currentUser?.id,
            user_role: userRole
          }
        });
        
        console.log('New test created:', newTestData);
      }
      
      // Send email notification to patient
      try {
        const emailResult = await sendTestResultEmail(
          testData.patient_id,
          'psychological',
          savedTestId
        );
        
        if (!emailResult.success) {
          console.warn('Failed to send test result notification email:', emailResult.error);
          // Don't show error to user as the test was saved successfully
          // Email failure is not critical
        }
      } catch (emailError) {
        console.error('Error sending test result notification email:', emailError);
        // Don't show error to user as the test was saved successfully
      }
      
      showSuccess(testId ? 'Test data updated successfully!' : 'Test data saved successfully!');
      
      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/psychological-tests');
      }
    } catch (error) {
      console.error('Error saving test data:', error);
      showError('Failed to save test data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };
  
  
  // Render patient info content (without step navigation)
  const renderPatientInfoContent = () => {
    return (
      <div className="patient-info-content">
        <div className="mb-3">
          <label className="form-label">Patient Information</label>
          {testData ? (
            // Show patient info as read-only when editing
            <div className="form-control-plaintext bg-light p-3 rounded border">
              <div className="row">
                <div className="col-md-4">
                  <strong>Name:</strong> {selectedPatient?.name || testData.personal_info?.name || 'N/A'}
                </div>
                <div className="col-md-4">
                  <strong>Age:</strong> {selectedPatient?.age || testData.personal_info?.age || 'N/A'}
                </div>
                <div className="col-md-4">
                  <strong>Sex:</strong> {selectedPatient?.sex || testData.personal_info?.sex || 'N/A'}
                </div>
              </div>
            </div>
          ) : (
            // Show dropdown when creating new test
            <>
              <select
                id="patient_id"
                name="patient_id"
                className={`form-select ${formErrors.patient_id ? 'is-invalid' : ''}`}
                value={formData.patient_id}
                onChange={handleInputChange}
                disabled={userRole === 'patient'}
                required
              >
                <option value="">Select Patient</option>
                {availablePatients.map(patient => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name} ({patient.age} / {patient.sex})
                  </option>
                ))}
              </select>
              {formErrors.patient_id && (
                <div className="invalid-feedback">{formErrors.patient_id}</div>
              )}
            </>
          )}
        </div>
        
        <div className="mb-3">
          <label htmlFor="date_of_examination" className="form-label">Date of Examination</label>
          <input
            type="date"
            id="date_of_examination"
            name="date_of_examination"
            className="form-control"
            value={formData.date_of_examination}
            onChange={handleInputChange}
          />
        </div>
      </div>
    );
  };
  
  // Render CFIT content (without step navigation)
  const renderCFITContent = () => {
    return (
      <div className="cfit-content">
        <div className="row mb-3">
          <div className="col-md-4">
            <label htmlFor="cfit_raw_score" className="form-label">Raw Score *</label>
            <input
              type="number"
              id="cfit_raw_score"
              name="cfit_raw_score"
              className={`form-control ${formErrors.cfit_raw_score ? 'is-invalid' : ''}`}
              value={formData.cfit_raw_score}
              onChange={(e) => {
                handleInputChange(e);
                calculateCFIT(e.target.value);
              }}
              required
              min="1"
              max="49"
            />
            {formErrors.cfit_raw_score && (
              <div className="invalid-feedback">{formErrors.cfit_raw_score}</div>
            )}
            <small className="form-text text-muted">Enter raw score to auto-calculate IQ and percentile</small>
          </div>
          
          <div className="col-md-4">
            <label htmlFor="cfit_iq_equivalent" className="form-label">IQ Equivalent *</label>
            <input
              type="number"
              id="cfit_iq_equivalent"
              name="cfit_iq_equivalent"
              className={`form-control ${formErrors.cfit_iq_equivalent ? 'is-invalid' : ''}`}
              value={formData.cfit_iq_equivalent}
              readOnly
              required
            />
            {formErrors.cfit_iq_equivalent && (
              <div className="invalid-feedback">{formErrors.cfit_iq_equivalent}</div>
            )}
            <small className="form-text text-muted">Auto-calculated from raw score</small>
          </div>
          
          <div className="col-md-4">
            <label htmlFor="cfit_percentile" className="form-label">Percentile *</label>
            <input
              type="number"
              id="cfit_percentile"
              name="cfit_percentile"
              className={`form-control ${formErrors.cfit_percentile ? 'is-invalid' : ''}`}
              value={formData.cfit_percentile}
              readOnly
              required
            />
            {formErrors.cfit_percentile && (
              <div className="invalid-feedback">{formErrors.cfit_percentile}</div>
            )}
            <small className="form-text text-muted">Auto-calculated from raw score</small>
          </div>
        </div>
        
        <div className="mb-4">
          <label htmlFor="cfit_interpretation" className="form-label">Interpretation (Editable)</label>
          <textarea
            id="cfit_interpretation"
            name="cfit_interpretation"
            className="form-control"
            rows="5"
            value={formData.cfit_interpretation}
            onChange={handleInputChange}
          ></textarea>
          <small className="form-text text-muted">Auto-generated based on IQ equivalent, but can be customized</small>
        </div>

        <div className="alert alert-info">
          <strong>IQ Classification: </strong>
          {(() => {
            const iq = parseInt(formData.cfit_iq_equivalent);
            if (!iq) return "Not yet determined";
            if (iq >= 130) return "Very Superior (130+)";
            if (iq >= 120) return "Superior (120-129)";
            if (iq >= 110) return "High Average (110-119)";
            if (iq >= 90) return "Average (90-109)";
            if (iq >= 80) return "Low Average (80-89)";
            if (iq >= 70) return "Borderline (70-79)";
            return "Extremely Low (Below 70)";
          })()}
        </div>
      </div>
    );
  };
  
  // Render personality factors content (without step navigation)
  const renderPersonalityContent = () => {
    const personalityFactors = [
      { key: 'warmth', label: 'A (Warmth)' },
      { key: 'reasoning', label: 'B (Reasoning)' },
      { key: 'emotionalStability', label: 'C (Emotional Stability)' },
      { key: 'dominance', label: 'E (Dominance)' },
      { key: 'liveliness', label: 'F (Liveliness)' },
      { key: 'ruleConsciousness', label: 'G (Rule-Consciousness)' },
      { key: 'socialBoldness', label: 'H (Social Boldness)' },
      { key: 'sensitivity', label: 'I (Sensitivity)' },
      { key: 'vigilance', label: 'L (Vigilance)' },
      { key: 'abstractedness', label: 'M (Abstractedness)' },
      { key: 'privateness', label: 'N (Privateness)' },
      { key: 'apprehension', label: 'O (Apprehension)' },
      { key: 'opennessToChange', label: 'Q1 (Openness to Change)' },
      { key: 'selfReliance', label: 'Q2 (Self-Reliance)' },
      { key: 'perfectionism', label: 'Q3 (Perfectionism)' },
      { key: 'tension', label: 'Q4 (Tension)' }
    ];

    return (
      <div className="personality-data-content">
        <style jsx>{`
          /* Enhanced range slider styling with blue fill */
          .custom-range-wrapper {
            position: relative;
            margin: 15px 0;
          }
          
          .custom-range {
            -webkit-appearance: none;
            appearance: none;
            width: 100%;
            height: 8px;
            border-radius: 5px;
            background: #e9ecef;
            outline: none;
            opacity: 0.7;
            transition: opacity 0.2s;
            cursor: pointer;
          }
          
          .custom-range:hover {
            opacity: 1;
          }
          
          .custom-range::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            background: #007bff;
            cursor: pointer;
            border: 2px solid #fff;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
            transition: all 0.2s ease;
          }
          
          .custom-range::-webkit-slider-thumb:hover {
            background: #0056b3;
            transform: scale(1.1);
            box-shadow: 0 3px 6px rgba(0,0,0,0.3);
          }
          
          .custom-range::-moz-range-thumb {
            width: 20px;
            height: 20px;
            border-radius: 50%;
            background: #007bff;
            cursor: pointer;
            border: 2px solid #fff;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
            transition: all 0.2s ease;
          }
          
          .custom-range::-moz-range-thumb:hover {
            background: #0056b3;
            transform: scale(1.1);
            box-shadow: 0 3px 6px rgba(0,0,0,0.3);
          }
          
          /* Blue fill track effect */
          .range-fill {
            position: absolute;
            top: 50%;
            left: 0;
            height: 8px;
            background: linear-gradient(90deg, #007bff 0%, #0056b3 100%);
            border-radius: 5px;
            transform: translateY(-50%);
            transition: width 0.2s ease;
            pointer-events: none;
            z-index: 1;
          }
          
          .custom-range {
            position: relative;
            z-index: 2;
            background: transparent;
          }
          
          .range-track {
            position: absolute;
            top: 50%;
            left: 0;
            width: 100%;
            height: 8px;
            background: #e9ecef;
            border-radius: 5px;
            transform: translateY(-50%);
            z-index: 0;
          }
          
          .range-labels {
            display: flex;
            justify-content: space-between;
            margin-top: 8px;
            font-size: 0.75rem;
            color: #6c757d;
          }
          
          .score-display {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 35px;
            height: 35px;
            background: linear-gradient(135deg, #007bff, #0056b3);
            color: white;
            border-radius: 50%;
            font-weight: bold;
            font-size: 1rem;
            margin-left: 15px;
            box-shadow: 0 2px 4px rgba(0,123,255,0.3);
            transition: all 0.2s ease;
          }
          
          .score-display:hover {
            transform: scale(1.05);
            box-shadow: 0 3px 6px rgba(0,123,255,0.4);
          }
          
          .factor-row {
            padding: 20px;
            margin-bottom: 15px;
            background: #f8f9fa;
            border-radius: 8px;
            border-left: 4px solid #007bff;
            transition: all 0.3s ease;
          }
          
          .factor-row:hover {
            background: #e3f2fd;
            box-shadow: 0 2px 8px rgba(0,123,255,0.1);
          }
          
          .factor-label {
            font-weight: 600;
            color: #495057;
            margin-bottom: 8px;
            display: block;
          }
          
          .interpretation-textarea {
            transition: all 0.2s ease;
            border: 1px solid #ced4da;
          }
          
          .interpretation-textarea:focus {
            border-color: #007bff;
            box-shadow: 0 0 0 0.2rem rgba(0,123,255,0.25);
          }

          @media print {
            .custom-range-wrapper, .score-display, .factor-row {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
          }
        `}</style>
        
        <h5 className="mb-4">16 Personality Factors (16PF)</h5>
        <p className="text-muted mb-4">
          Adjust the sliders to set scores for each personality factor. The blue portion represents the current score level.
        </p>
        
        <div className="personality-factors-container">
          {personalityFactors.map(({ key, label }) => {
            const currentValue = parseInt(formData.personality_factors[key]);
            const fillWidth = ((currentValue - 1) / 9) * 100; // Convert 1-10 scale to percentage
            
            return (
              <div key={key} className="factor-row">
                <div className="row align-items-center">
                  <div className="col-md-2">
                    <label className="factor-label">{label}</label>
                  </div>
                  <div className="col-md-3">
                    <div className="custom-range-wrapper">
                      <div className="range-track"></div>
                      <div 
                        className="range-fill" 
                        style={{ width: `${fillWidth}%` }}
                      ></div>
                      <input
                        type="range"
                        className="custom-range"
                        min="1"
                        max="10"
                        step={1}
                        id={`personality_factors.${key}`}
                        name={`personality_factors.${key}`}
                        value={formData.personality_factors[key]}
                        onChange={handleInputChange}
                      />
                      <div className="range-labels">
                        <span>1</span>
                        <span>5</span>
                        <span>10</span>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-1">
                    <div className="score-display">
                      {formData.personality_factors[key]}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <textarea
                      className="form-control interpretation-textarea"
                      rows="2"
                      name={`personality_interpretations.${key}`}
                      value={formData.personality_interpretations[key]}
                      onChange={handleInputChange}
                      placeholder={`Enter interpretation for ${label.toLowerCase()}...`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="alert alert-info mt-4">
          <h6 className="alert-heading">Scoring Guide:</h6>
          <div className="row">
            <div className="col-md-6">
              <strong>Low Scores (1-5):</strong> Generally indicate one end of the personality dimension
            </div>
            <div className="col-md-6">
              <strong>High Scores (6-10):</strong> Generally indicate the opposite end of the personality dimension
            </div>
          </div>
        </div>
        
      </div>
    );
  };
  
  // Render workplace skills content (without step navigation)
  const renderWorkplaceSkillsContent = () => {
    return (
      <div className="workplace-skills-content">
        <div className="table-responsive">
          <table className="table table-bordered">
              <thead className="table-light">
                <tr>
                  <th>Workplace Skill</th>
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Communication</td>
                  <td>
                    <select
                      className="form-select"
                      id="workplace_skills.communication"
                      name="workplace_skills.communication"
                      value={formData.workplace_skills.communication}
                      onChange={handleInputChange}
                    >
                      <option value="below_average">Below Average</option>
                      <option value="average">Average</option>
                      <option value="above_average">Above Average</option>
                    </select>
                  </td>
                </tr>
                <tr>
                  <td>Adapting to Change</td>
                  <td>
                    <select
                      className="form-select"
                      id="workplace_skills.adaptingToChange"
                      name="workplace_skills.adaptingToChange"
                      value={formData.workplace_skills.adaptingToChange}
                      onChange={handleInputChange}
                    >
                      <option value="below_average">Below Average</option>
                      <option value="average">Average</option>
                      <option value="above_average">Above Average</option>
                    </select>
                  </td>
                </tr>
                <tr>
                  <td>Problem Solving</td>
                  <td>
                    <select
                      className="form-select"
                      id="workplace_skills.problemSolving"
                      name="workplace_skills.problemSolving"
                      value={formData.workplace_skills.problemSolving}
                      onChange={handleInputChange}
                    >
                      <option value="below_average">Below Average</option>
                      <option value="average">Average</option>
                      <option value="above_average">Above Average</option>
                    </select>
                  </td>
                </tr>
                <tr>
                  <td>Work Ethics</td>
                  <td>
                    <select
                      className="form-select"
                      id="workplace_skills.workEthics"
                      name="workplace_skills.workEthics"
                      value={formData.workplace_skills.workEthics}
                      onChange={handleInputChange}
                    >
                      <option value="below_average">Below Average</option>
                      <option value="average">Average</option>
                      <option value="above_average">Above Average</option>
                    </select>
                  </td>
                </tr>
                <tr>
                  <td>Technological Literacy</td>
                  <td>
                    <select
                      className="form-select"
                      id="workplace_skills.technologicalLiteracy"
                      name="workplace_skills.technologicalLiteracy"
                      value={formData.workplace_skills.technologicalLiteracy}
                      onChange={handleInputChange}
                    >
                      <option value="below_average">Below Average</option>
                      <option value="average">Average</option>
                      <option value="above_average">Above Average</option>
                    </select>
                  </td>
                </tr>
                <tr>
                  <td>Teamwork</td>
                  <td>
                    <select
                      className="form-select"
                      id="workplace_skills.teamwork"
                      name="workplace_skills.teamwork"
                      value={formData.workplace_skills.teamwork}
                      onChange={handleInputChange}
                    >
                      <option value="below_average">Below Average</option>
                      <option value="average">Average</option>
                      <option value="above_average">Above Average</option>
                    </select>
                  </td>
                </tr>
                <tr className="table-info">
                  <td><strong>Summary Type</strong></td>
                  <td>
                    <select
                      className="form-select"
                      id="workplace_skills.summary_type"
                      name="workplace_skills.summary_type"
                      value={formData.workplace_skills.summary_type}
                      onChange={handleInputChange}
                    >
                      <option value="above_average">Above Average</option>
                      <option value="average">Average</option>
                      <option value="below_average">Below Average</option>
                    </select>
                  </td>
                </tr>
                <tr className="table-light">
                  <td><strong>Summary</strong></td>
                  <td>
                    <textarea
                      className="form-control"
                      id="workplace_skills.summary"
                      name="workplace_skills.summary"
                      rows="3"
                      value={formData.workplace_skills.summary}
                      onChange={handleInputChange}
                      placeholder="Summary will be generated based on selected type..."
                    ></textarea>
                    <small className="form-text text-muted">Select summary type above to generate interpretation</small>
                  </td>
                </tr>
              </tbody>
          </table>
        </div>
        
        <div className="mb-3">
          <label htmlFor="remarks" className="form-label">Remarks</label>
          <textarea
            className="form-control"
            id="remarks"
            name="remarks"
            rows="3"
            value={formData.remarks}
            onChange={handleInputChange}
          ></textarea>
        </div>
        
      </div>
    );
  };
  
  
  return (
    <form onSubmit={handleSubmit}>
      {/* Patient Information Section */}
      <div className="card mb-4">
        <div className="card-header bg-light">
          <h5 className="mb-0">Patient Information</h5>
        </div>
        <div className="card-body">
          {renderPatientInfoContent()}
        </div>
      </div>

      {/* CFIT Section */}
      <div className="card mb-4">
        <div className="card-header bg-light">
          <h5 className="mb-0">Culture Fair Intelligence Test (CFIT)</h5>
        </div>
        <div className="card-body">
          {renderCFITContent()}
        </div>
      </div>

      {/* 16PF Section */}
      <div className="card mb-4">
        <div className="card-header bg-light">
          <h5 className="mb-0">16 Personality Factors (16PF)</h5>
        </div>
        <div className="card-body">
          {renderPersonalityContent()}
        </div>
      </div>

      {/* Workplace Skills Section */}
      <div className="card mb-4">
        <div className="card-header bg-light">
          <h5 className="mb-0">Workplace Skills Survey (WSS)</h5>
        </div>
        <div className="card-body">
          {renderWorkplaceSkillsContent()}
        </div>
      </div>

      {/* Submit Section */}
      <div className="text-end">
        <button 
          type="button" 
          className="btn btn-secondary me-2"
          onClick={() => onSuccess ? onSuccess() : null}
        >
          Cancel
        </button>
        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              {testId ? 'Updating...' : 'Saving...'}
            </>
          ) : (
            <>
              <FaSave className="me-2" /> {testId ? 'Update Test Results' : 'Save Test Results'}
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default PsychologicalTestForm;