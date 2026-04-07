// pages/NeuropsychologicalTests.jsx - Updated with Enhanced Mental Status Exam and CFIT
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { FaPlus, FaEye, FaEdit, FaTrash, FaSearch, FaPrint, FaFilePdf } from 'react-icons/fa';
import NeuropsychologicalTestForm from '../components/NeuropsychologicalTestForm';
import { useNotification } from '../contexts/NotificationContext';
import { logAuditEvent, AUDIT_ACTIONS, RESOURCE_TYPES } from '../utils/auditLogger';
import '../styles/NeuropsychologicalReport.css';
import msGorospeLogo from '../assets/logo.png';

const NeuropsychologicalTests = ({ user, userRole }) => {
  const { showSuccess, showError } = useNotification();
  const [view, setView] = useState('list'); // 'list', 'add', 'view', 'edit'
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTest, setSelectedTest] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredTests, setFilteredTests] = useState([]);
  const [selectedPatientInfo, setSelectedPatientInfo] = useState(null);
  const [patients, setPatients] = useState([]);
  const [availablePatients, setAvailablePatients] = useState([]);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [editingTestId, setEditingTestId] = useState(null);

  useEffect(() => {
    fetchTests();
    fetchPatients();
  }, []);

  useEffect(() => {
    if (tests.length > 0 && searchQuery) {
      const filtered = tests.filter(test => 
        test.patient_name && test.patient_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredTests(filtered);
    } else {
      setFilteredTests(tests);
    }
  }, [tests, searchQuery]);

  const fetchPatients = async () => {
    try {
      setLoadingPatients(true);
      console.log('Fetching patients for Neuropsychological Tests...');
      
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
        setLoadingPatients(false);
        return;
      }
      
      // Extract user IDs
      const userIds = patientUserIds.map(role => role.user_id);
      
      // Now fetch personal_info for those user IDs
      const { data: allPatients, error: patientError } = await supabase
        .from('personal_info')
        .select('*')
        .in('user_id', userIds)
        .order('name');
        
      console.log('All patients from personal_info:', allPatients);

      if (patientError) {
        console.error('Error fetching patient personal info:', patientError);
        throw patientError;
      }

      setPatients(allPatients || []);

      // Fetch appointments for neuropsychological test – only show patients who booked/appointed this service
      const { data: appointments, error: appointmentError } = await supabase
        .from('appointments')
        .select('patient_id')
        .eq('appointment_type', 'neuropsychological_test');

      if (appointmentError) {
        console.error('Error fetching neuropsychological test appointments:', appointmentError);
        setAvailablePatients(allPatients || []);
        return;
      }

      // Unique patient IDs who have a neuropsychological test appointment (booked or scheduled)
      const appointedPatientIds = new Set(
        (appointments || []).map(a => a.patient_id).filter(Boolean)
      );

      // Only show patients who have an appointment for neuropsychological test
      const filtered = (allPatients || []).filter(p => appointedPatientIds.has(p.id));

      console.log('Available patients (with neuropsychological test appointment):', filtered);
      setAvailablePatients(filtered);
    } catch (error) {
      console.error('Error fetching patients:', error);
      setPatients([]);
      setAvailablePatients([]);
    } finally {
      setLoadingPatients(false);
    }
  };

  const fetchTests = async () => {
    try {
      setLoading(true);
      
      const { data: testsData, error: testsError } = await supabase
        .from('neuropsychological_tests')
        .select('*')
        .order('created_at', { ascending: false });

      if (testsError) throw testsError;

      const testsWithDetails = await Promise.all(
        testsData.map(async (test) => {
          const { data: patientData } = await supabase
            .from('personal_info')
            .select('*')
            .eq('id', test.patient_id)
            .single();

          let psychometricianData = null;
          if (test.psychometrician_id) {
            const { data: userData } = await supabase
              .from('users')
              .select('full_name')
              .eq('id', test.psychometrician_id)
              .single();
            psychometricianData = userData;
          }

          let psychologistData = null;
          if (test.psychologist_id) {
            const { data: userData } = await supabase
              .from('users')
              .select('full_name')
              .eq('id', test.psychologist_id)
              .single();
            psychologistData = userData;
          }

          return {
            ...test,
            patient: patientData,
            patient_name: patientData?.name || 'Unknown Patient',
            psychometrician_name: psychometricianData?.full_name || 'Unassigned',
            psychologist_name: psychologistData?.full_name || 'Unassigned'
          };
        })
      );

      setTests(testsWithDetails);
      setFilteredTests(testsWithDetails);
    } catch (error) {
      console.error('Error fetching tests:', error);
      setTests([]);
      setFilteredTests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewChange = (newView, testData = null) => {
    setView(newView);
    if (testData) {
      setSelectedTest(testData);
    } else {
      setSelectedTest(null);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this test record? This action cannot be undone.')) {
      try {
        const { error } = await supabase
          .from('neuropsychological_tests')
          .delete()
          .eq('id', id);
          
        if (error) throw error;
        
        // Log audit event for test deletion
        await logAuditEvent({
          actionType: AUDIT_ACTIONS.DELETE,
          resourceType: RESOURCE_TYPES.TEST_RESULT,
          resourceId: id,
          description: 'Neuropsychological test record deleted',
          details: {
            test_id: id,
            test_type: 'neuropsychological',
            deleted_by_user: user?.email
          }
        });
        
        fetchTests();
        showSuccess('Test record deleted successfully.');
      } catch (error) {
        console.error('Error deleting test:', error);
        showError('Failed to delete the test. Please try again.');
      }
    }
  };

  const handleEdit = (test) => {
    setSelectedTest(test);
    setSelectedPatientInfo(test.patient);
    setEditingTestId(test.id);
    setView('edit');
  };

  const handleSearchPatient = async () => {
    const patient = patients.find(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    if (patient) {
      setSelectedPatientInfo(patient);
    } else {
      alert('No patient found with that name. Please check and try again.');
      setSelectedPatientInfo(null);
    }
  };

  const handleUpdateRemarks = async (testId, remarks) => {
    try {
      const { error } = await supabase
        .from('neuropsychological_tests')
        .update({ remarks })
        .eq('id', testId);
        
      if (error) throw error;
      
      showSuccess('Remarks updated successfully.');
      fetchTests();
    } catch (error) {
      console.error('Error updating remarks:', error);
      showError('Failed to update remarks. Please try again.');
    }
  };

  const handlePrintReport = () => {
    window.print();
  };

  const handleExportPdf = async () => {
    const reportElement = document.getElementById('neuropsychological-report');
    
    if (!reportElement) {
      alert('Report element not found.');
      return;
    }

    try {
      reportElement.classList.add('pdf-mode');

      await new Promise(resolve => setTimeout(resolve, 50));

      const pageElements = reportElement.querySelectorAll('.npsy-page');

      if (!pageElements || pageElements.length === 0) {
        alert('No pages found in report.');
        return;
      }

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < pageElements.length; i++) {
        const page = pageElements[i];

        const canvas = await html2canvas(page, {
          scale: 2,
          useCORS: true,
          logging: false
        });

        const imgData = canvas.toDataURL('image/jpeg', 1.0);

        const ratio = Math.min(
          pdfWidth / canvas.width,
          pdfHeight / canvas.height
        );

        const imgWidth = canvas.width * ratio;
        const imgHeight = canvas.height * ratio;
        const x = (pdfWidth - imgWidth) / 2;
        const y = 0;

        if (i > 0) {
          pdf.addPage();
        }

        pdf.addImage(
          imgData,
          'JPEG',
          x,
          y,
          imgWidth,
          imgHeight,
          undefined,
          'FAST'
        );
      }

      const patientName = selectedTest?.patient?.name
        ? selectedTest.patient.name.replace(/\s+/g, '_')
        : 'patient';
      const fileName = `neuropsychological_report_${patientName}.pdf`;

      pdf.save(fileName);
    } catch (error) {
      console.error('Error generating Neuropsychological PDF:', error);
      alert('Failed to generate PDF: ' + error.message);
    } finally {
      if (reportElement) {
        reportElement.classList.remove('pdf-mode');
      }
    }
  };

  const upper = (v) => (v ? String(v).toUpperCase() : 'N/A');

  const formatDateLongUpper = (dateValue) => {
    if (!dateValue) return 'N/A';
    const d = new Date(dateValue);
    if (Number.isNaN(d.getTime())) return 'N/A';
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: '2-digit' }).toUpperCase();
  };

  const getPronouns = (gender) => {
    if (!gender) return { subject: 'they', object: 'them', possessive: 'their' };
    const normalized = gender.toLowerCase();
    if (normalized === 'male' || normalized === 'boy') return { subject: 'he', object: 'him', possessive: 'his' };
    if (normalized === 'female' || normalized === 'girl') return { subject: 'she', object: 'her', possessive: 'her' };
    return { subject: 'they', object: 'them', possessive: 'their' };
  };

  const getLastName = (fullName) => {
    if (!fullName) return 'the client';
    const parts = String(fullName).split(',');
    if (parts.length > 1) return parts[0].trim();
    const nameParts = String(fullName).trim().split(/\s+/);
    return nameParts[nameParts.length - 1] || 'the client';
  };

  const buildBpiNarrative = (patientName, sex, bpi) => {
    const lastName = getLastName(patientName);
    const p = getPronouns(sex);

    const hypochondriasis = bpi?.hypochondriasis;
    const depression = bpi?.depression;
    const anxiety = bpi?.anxiety;
    const denial = bpi?.denial;
    const persecutory = bpi?.persecutory_ideas;
    const socialIntroversion = bpi?.social_introversion;
    const thinkingDisorder = bpi?.thinking_disorder;
    const impulseExpression = bpi?.impulse_expression;
    const alienation = bpi?.alienation;
    const selfDepreciation = bpi?.self_depreciation;
    const deviation = bpi?.deviation;

    const cap = (w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w);

    const sentences = [];

    if (depression === 'low') {
      sentences.push(`${lastName} reports usual feelings of confidence, cheerfulness and persistence, even when experiencing disappointment.`);
    } else if (depression === 'high') {
      sentences.push(`${lastName} tends to feel down-hearted and may show signs of despondency when faced with difficulties.`);
    }

    if (anxiety === 'low') {
      sentences.push(`${cap(p.subject)} remains calm and unruffled even when confronted by unexpected occurrences.`);
    } else if (anxiety === 'high') {
      sentences.push(`${cap(p.subject)} tends to be easily scared and may experience heightened anxiety in stressful situations.`);
    }

    if (hypochondriasis === 'low') {
      sentences.push(`${lastName} has no bodily concern or preoccupation with physical complaints.`);
    } else if (hypochondriasis === 'high') {
      sentences.push(`${lastName} tends to have concerns regarding physical complaints and bodily sensations.`);
    }

    if (denial === 'high') {
      sentences.push(`${lastName} may lack insight into the causes of ${p.possessive} own behavior and may emotionally avoid confronting difficulties.`);
    }

    if (persecutory === 'high') {
      sentences.push(`${lastName} may have difficulty trusting others and can become cautious in social interactions.`);
    }

    if (socialIntroversion === 'high') {
      sentences.push(`${cap(p.subject)} seems to prefer asocial or solitary activities and may feel uncomfortable around others.`);
    }

    if (thinkingDisorder === 'high') {
      sentences.push(`${lastName} may tend to show confusion and may lack the ability to think beyond the present when confronted by challenges.`);
    }

    if (impulseExpression === 'high') {
      sentences.push(`${cap(p.subject)} may be prone to impulsive actions and may have difficulty with lengthy and tedious tasks.`);
    }

    if (alienation === 'high') {
      sentences.push(`${lastName} may express attitudes that are markedly different from common social codes.`);
    }

    if (selfDepreciation === 'high') {
      sentences.push(`${lastName} may generally express a low opinion of ${p.object}self and may refuse to take credit for accomplishments.`);
    }

    if (deviation === 'high') {
      sentences.push(`${lastName} shows behavior patterns that may be different from most people.`);
    }

    if (!sentences.length) {
      return `${lastName} presents behavior patterns that are generally within the normal range based on the Basic Personality Inventory results.`;
    }

    return sentences.join(' ');
  };

  const wssOrder = [
    ['communication', 'Communication'],
    ['adapting_to_change', 'Adapting to Change'],
    ['problem_solving', 'Problem Solving'],
    ['work_ethics', 'Work Ethics'],
    ['technological_literacy', 'Technological Literacy'],
    ['teamwork', 'Teamwork']
  ];

  // Helper function to calculate total MMSE score from mental_status_exam
  const calculateMMSETotal = (mentalStatusExam) => {
    if (!mentalStatusExam) return 0;
    
    const scores = [
      parseInt(mentalStatusExam.orientation_score) || 0,
      parseInt(mentalStatusExam.registration_score) || 0,
      parseInt(mentalStatusExam.attention_calculation_score) || 0,
      parseInt(mentalStatusExam.recall_score) || 0,
      parseInt(mentalStatusExam.language_score) || 0,
      parseInt(mentalStatusExam.copying_score) || 0
    ];
    
    return scores.reduce((sum, score) => sum + score, 0);
  };

  if (loading && view === 'list') {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '70vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="neuropsychological-tests-container">
      {view === 'list' && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="mb-0">Neuropsychological Tests</h2>
            {(userRole === 'psychometrician' || userRole === 'psychologist' || userRole === 'admin') && (
              <button className="btn btn-primary" onClick={() => handleViewChange('add')}>
                <FaPlus className="me-2" /> Add New Test
              </button>
            )}
          </div>
          
          <div className="card mb-4">
            <div className="card-body">
              <div className="input-group mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search patients by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button className="btn btn-outline-secondary" type="button">
                  <FaSearch />
                </button>
              </div>
              
              <div className="table-responsive">
                <table className="table table-striped table-hover">
                  <thead>
                    <tr>
                      <th>Patient Name</th>
                      <th>Age</th>
                      <th>Sex</th>
                      <th>Purpose</th>
                      <th>Date Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTests.length > 0 ? (
                      filteredTests.map((test) => (
                        <tr key={test.id}>
                          <td>
                            <div>
                              <div>{test.patient_name}</div>
                              {test.patient?.reference_number && (
                                <div className="text-muted small">Ref: {test.patient.reference_number}</div>
                              )}
                            </div>
                          </td>
                          <td>{test.patient?.age || 'N/A'}</td>
                          <td>{test.patient?.sex || 'N/A'}</td>
                          <td>{test.patient?.purpose_of_examination || 'N/A'}</td>
                          <td>{new Date(test.created_at).toLocaleDateString()}</td>
                          <td>
                            <div className="d-flex">
                              <button 
                                className="btn btn-sm me-2" 
                                style={{
                                  background: '#bd7880',
                                  border: 'none',
                                  color: 'white',
                                  borderRadius: '10px',
                                  padding: '8px 16px',
                                  fontWeight: '500',
                                  transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                  e.target.style.transform = 'translateY(-2px)';
                                  e.target.style.boxShadow = '0 6px 20px rgba(189, 120, 128, 0.4)';
                                }}
                                onMouseLeave={(e) => {
                                  e.target.style.transform = 'translateY(0px)';
                                  e.target.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
                                }}
                                onClick={() => handleViewChange('view', test)}
                                title="View"
                              >
                                <FaEye />
                              </button>
                              
                              {(userRole === 'psychometrician' || userRole === 'psychologist' || userRole === 'admin') && (
                                <>
                                  <button 
                                    className="btn btn-sm me-2" 
                                    style={{
                                      background: '#bd7880',
                                      border: 'none',
                                      color: 'white',
                                      borderRadius: '10px',
                                      padding: '8px 16px',
                                      fontWeight: '500',
                                      transition: 'all 0.3s ease'
                                    }}
                                    onMouseEnter={(e) => {
                                      e.target.style.transform = 'translateY(-2px)';
                                      e.target.style.boxShadow = '0 6px 20px rgba(189, 120, 128, 0.4)';
                                      e.target.style.background = '#c98a92';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.target.style.transform = 'translateY(0px)';
                                      e.target.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
                                      e.target.style.background = '#bd7880';
                                    }}
                                    onClick={() => handleEdit(test)}
                                    title="Edit"
                                  >
                                    <FaEdit />
                                  </button>
                                  <button 
                                    className="btn btn-sm" 
                                    style={{
                                      background: '#bd7880',
                                      border: 'none',
                                      color: 'white',
                                      borderRadius: '10px',
                                      padding: '8px 16px',
                                      fontWeight: '500',
                                      transition: 'all 0.3s ease'
                                    }}
                                    onMouseEnter={(e) => {
                                      e.target.style.transform = 'translateY(-2px)';
                                      e.target.style.boxShadow = '0 6px 20px rgba(189, 120, 128, 0.4)';
                                      e.target.style.background = '#c98a92';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.target.style.transform = 'translateY(0px)';
                                      e.target.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
                                      e.target.style.background = '#bd7880';
                                    }}
                                    onClick={() => handleDelete(test.id)}
                                    title="Delete"
                                  >
                                    <FaTrash />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center">
                          No neuropsychological tests found. Add a new test to get started.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
      
      {view === 'add' && (
        <div className="card">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Add Neuropsychological Test</h5>
            <button
              className="btn btn-sm btn-secondary"
              onClick={() => handleViewChange('list')}
            >
              Back to List
            </button>
          </div>
          <div className="card-body">
            <div className="mb-4">
              <label className="form-label">Select Patient:</label>
              <select
                className="form-select"
                value={selectedPatientInfo ? selectedPatientInfo.id : ''}
                onChange={e => {
                  const patient = patients.find(p => p.id === e.target.value);
                  setSelectedPatientInfo(patient || null);
                }}
                disabled={loadingPatients}
              >
                <option value="">-- Select a patient --</option>
                {availablePatients.map(patient => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name} ({patient.age} y/o, {patient.sex})
                  </option>
                ))}
              </select>
            </div>
            {selectedPatientInfo && (
              <NeuropsychologicalTestForm
                patientInfo={selectedPatientInfo}
                userRole={userRole}
                userId={user.id}
                onSuccess={() => {
                  fetchTests();
                  handleViewChange('list');
                }}
              />
            )}
          </div>
        </div>
      )}
      
      {view === 'edit' && selectedTest && (
        <div className="card">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h5 className="mb-0">Edit Neuropsychological Test</h5>
            <button
              className="btn btn-sm btn-secondary"
              onClick={() => handleViewChange('list')}
            >
              Back to List
            </button>
          </div>
          <div className="card-body">
            <NeuropsychologicalTestForm
              patientInfo={selectedPatientInfo}
              userRole={userRole}
              userId={user.id}
              testData={selectedTest}
              testId={editingTestId}
              onSuccess={() => {
                fetchTests();
                handleViewChange('list');
              }}
            />
          </div>
        </div>
      )}
      
      {view === 'view' && selectedTest && (
        <div className="card">
          <div className="card-header d-flex justify-content-between align-items-center bg-primary text-white no-print">
            <h5 className="mb-0">
              Neuropsychological Test Results
            </h5>
            <div>
              <button
                className="btn btn-sm btn-light me-2"
                onClick={() => handleViewChange('list')}
              >
                Back to List
              </button>
              {(userRole === 'psychometrician' || userRole === 'psychologist' || userRole === 'admin') && (
                <button
                  className="btn btn-sm btn-warning me-2"
                  onClick={() => handleEdit(selectedTest)}
                >
                  <FaEdit /> Edit
                </button>
              )}
              <button
                className="btn btn-sm btn-light me-2"
                onClick={handlePrintReport}
              >
                <FaPrint /> Print Report
              </button>
              <button
                className="btn btn-sm btn-secondary"
                onClick={handleExportPdf}
              >
                <FaFilePdf /> Export PDF
              </button>
            </div>
          </div>
          <div className="card-body npsy-report-host">
            <div className="no-print mb-3">
              <small className="text-muted">
                Tip: Use your browser print dialog and set paper size to <strong>A4</strong>.
              </small>
            </div>

            <div id="neuropsychological-report" className="npsy-report">
              {(() => {
                const p = selectedTest.patient || {};
                const obs = selectedTest.observations || {};
                const mse = selectedTest.mental_status_exam || {};
                const pronouns = getPronouns(p.sex);

                const mseOrientation = `The client answered ${mse.orientation_score || '0'}/10 questions about time and place.`;
                const mseRegistration = `The client repeated ${mse.registration_score || '0'}/3 words correctly.`;
                const mseAttention = mse.attention_calculation_score === '1'
                  ? `The client was able to focus during the examination. ${pronouns.subject.charAt(0).toUpperCase() + pronouns.subject.slice(1)} was able to spell "CLOCK", backwards correctly.`
                  : `The client had difficulty focusing during the examination and performing calculations.`;
                const mseRecall = `The client recalled ${mse.recall_score || '0'}/3 words mentioned by the examiner.`;
                const mseLanguage = mse.language_score === '1'
                  ? 'The client has good verbal and written communication skills. He was able to name objects and their functions.'
                  : 'The client showed difficulty in verbal and/or written communication.';
                const mseCopying = mse.copying_score === '1'
                  ? 'The client was able to copy the image presented correctly.'
                  : 'The client was not able to copy the image presented correctly.';

                const cfit = selectedTest.cfit_results || {};
                const bpi = selectedTest.bpi_results || {};
                const wss = selectedTest.wss_results || {};

                const wssMark = (val, col) => {
                  if (!val) return '';
                  if (col === 'below' && val === 'Below Average') return 'X';
                  if (col === 'avg' && val === 'Average') return 'X';
                  if (col === 'above' && val === 'Above Average') return 'X';
                  return '';
                };

                const bpiNarrative = buildBpiNarrative(p.name, p.sex, bpi);

                return (
                  <>
                    <div className="npsy-page page-break">
                      <div className="npsy-header">
                        <img className="npsy-logo" src={msGorospeLogo} alt="MS Gorospe logo" />
                        <div className="npsy-header-center">
                          <p className="npsy-center-title">MS GOROSPE</p>
                          <p className="npsy-center-subtitle">Psychological Assessment Center</p>
                          <p className="npsy-center-subtitle">"Your Partner in Building Your Human Capital"</p>
                          <p className="npsy-center-small">2nd Floor Bantay Arcade, Barangay VI, Roxas Dike, Bantay, Ilocos Sur</p>
                          <p className="npsy-center-small">Contact No: (077-674-0984) Email: msgorospepac@gmail.com</p>
                        </div>
                        <div className="npsy-confidential">STRICTLY<br />CONFIDENTIAL</div>
                      </div>

                      <hr className="npsy-hr" />

                      <div className="npsy-title">NEURO-PSYCHOLOGICAL TEST RESULTS REPORT</div>

                      <div className="npsy-section">
                        <p className="npsy-section-label">Personal Information</p>
                        <table className="npsy-table">
                          <tbody>
                            <tr>
                              <td><strong>NAME:</strong> {upper(p.name)}</td>
                              <td><strong>AGE:</strong> {p.age ?? 'N/A'}</td>
                              <td><strong>SEX:</strong> {upper(p.sex)}</td>
                              <td><strong>CIVIL STATUS:</strong> {upper(p.civil_status)}</td>
                            </tr>
                            <tr>
                              <td><strong>DATE OF BIRTH:</strong> {formatDateLongUpper(p.date_of_birth)}</td>
                              <td colSpan="3"><strong>PLACE OF BIRTH:</strong> {upper(p.place_of_birth)}</td>
                            </tr>
                            <tr>
                              <td><strong>NATIONALITY:</strong> {upper(p.nationality)}</td>
                              <td><strong>RELIGION:</strong> {upper(p.religion)}</td>
                              <td colSpan="2"><strong>OCCUPATION:</strong> {upper(p.occupation)}</td>
                            </tr>
                            <tr>
                              <td colSpan="4"><strong>ADDRESS:</strong> {upper(p.address)}</td>
                            </tr>
                            <tr>
                              <td colSpan="4"><strong>EDUCATIONAL ATTAINMENT:</strong> {upper(p.educational_attainment)}</td>
                            </tr>
                            <tr>
                              <td colSpan="4"><strong>PURPOSE OF EXAMINATION:</strong> {upper(p.purpose_of_examination)}</td>
                            </tr>
                            <tr>
                              <td colSpan="4"><strong>DATE OF EXAMINATION:</strong> {formatDateLongUpper(p.date_of_examination)}</td>
                            </tr>
                            <tr>
                              <td colSpan="4"><strong>AGENCY/AFFILIATION:</strong> {upper(p.agency_affiliation)}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      <div className="npsy-section">
                        <p className="npsy-section-label">Tests Administered</p>
                        <div className="npsy-text" style={{ textAlign: 'left' }}>
                          The tests administered to the client were:
                          <ol className="npsy-list" type="a">
                            <li><strong>Mini Mental Status Examination (MMSE)</strong> – to measure cognitive impairment.</li>
                            <li><strong>Culture Fair Intelligence Test (CFIT)</strong> - to measure intellectual capacity; and</li>
                            <li><strong>Basic Personality Inventory (BPI)</strong> - to appraise any maladjustment or psychopathology.</li>
                            <li><strong>Workplace Skills Survey (WSS)</strong> - to measure nonspecific but essential skills related to workplace success across industries and job levels.</li>
                          </ol>
                        </div>
                      </div>

                      <div className="npsy-section">
                        <p className="npsy-section-label">Results</p>
                        <div className="npsy-subsection">
                          <p className="npsy-subtitle">a.&nbsp;&nbsp;Mental Status Examination:</p>
                          <table className="npsy-table npsy-mse-table">
                            <tbody>
                              <tr><td>ORIENTATION</td><td>{mseOrientation}</td></tr>
                              <tr><td>REGISTRATION</td><td>{mseRegistration}</td></tr>
                              <tr><td>ATTENTION AND CALCULATION</td><td>{mseAttention}</td></tr>
                              <tr><td>RECALL</td><td>{mseRecall}</td></tr>
                              <tr><td>LANGUAGE</td><td>{mseLanguage}</td></tr>
                              <tr><td>COPYING</td><td>{mseCopying}</td></tr>
                            </tbody>
                          </table>
                        </div>

                        {/* Footer for first page */}
                        <div className="npsy-footer-muted">
                          This document must not be used for any legal proceedings.<br />
                          This report is not valid without the official dry seal.
                        </div>
                      </div>
                    </div>

                    <div className="npsy-page page-break">
                      {/* Repeated header for continuity on following pages */}
                      <div className="npsy-header">
                        <img className="npsy-logo" src={msGorospeLogo} alt="MS Gorospe logo" />
                        <div className="npsy-header-center">
                          <p className="npsy-center-title">MS GOROSPE</p>
                          <p className="npsy-center-subtitle">Psychological Assessment Center</p>
                          <p className="npsy-center-subtitle">"Your Partner in Building Your Human Capital"</p>
                          <p className="npsy-center-small">2nd Floor Bantay Arcade, Barangay VI, Roxas Dike, Bantay, Ilocos Sur</p>
                          <p className="npsy-center-small">Contact No: (077-674-0984) Email: msgorospepac@gmail.com</p>
                        </div>
                        <div className="npsy-confidential">STRICTLY<br />CONFIDENTIAL</div>
                      </div>

                      <hr className="npsy-hr" />

                      <div className="npsy-section">
                        <div className="npsy-subsection npsy-avoid-break">
                          <p className="npsy-subtitle">Observations:</p>
                          <table className="npsy-table npsy-observations-table">
                            <tbody>
                              <tr><td>APPEARANCE</td><td>{obs.appearance || 'N/A'}</td></tr>
                              <tr><td>SPEECH</td><td>{obs.speech || 'N/A'}</td></tr>
                              <tr><td>EYE CONTACT</td><td>{obs.eye_contact || 'N/A'}</td></tr>
                              <tr><td>MOTOR ACTIVITY</td><td>{obs.motor_activity || 'N/A'}</td></tr>
                              <tr><td>AFFECT</td><td>{obs.affect || 'N/A'}</td></tr>
                            </tbody>
                          </table>

                          <div className="npsy-footer-muted">
                            This document must not be used for any legal proceedings.<br />
                            This report is not valid without the official dry seal.
                          </div>
                        </div>

                      <div className="npsy-subsection">
                        <p className="npsy-subtitle">b.&nbsp;&nbsp;Culture Fair Intelligence Test (CFIT)</p>
                        <table className="npsy-table">
                          <thead>
                            <tr>
                              <th style={{ textAlign: 'center' }}>CFIT – Scale 3<br />Form A</th>
                              <th style={{ textAlign: 'center' }}>Raw Score</th>
                              <th style={{ textAlign: 'center' }}>Percentile</th>
                              <th style={{ textAlign: 'center' }}>IQ Equivalent</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td></td>
                              <td style={{ textAlign: 'center' }}>{cfit.raw_score ?? 'N/A'}</td>
                              <td style={{ textAlign: 'center' }}>{cfit.percentile ?? 'N/A'}</td>
                              <td style={{ textAlign: 'center' }}>{cfit.iq_equivalent ?? 'N/A'}</td>
                            </tr>
                          </tbody>
                        </table>

                        <div className="npsy-text">
                          {cfit.interpretation || `${getLastName(p.name)} obtained a result on the Culture Fair Intelligence Test. Interpretation is not available.`}
                        </div></div>
                      </div>

                      <div className="npsy-section">
                        <p className="npsy-subtitle">c.&nbsp;&nbsp;Basic Personality Inventory (BPI)</p>
                        <div className="npsy-text">
                          {bpiNarrative}
                        </div>
                      </div>

                      <div className="npsy-section">
                        <p className="npsy-subtitle">d.&nbsp;&nbsp;Workplace Skills Survey (WSS)</p>
                        <table className="npsy-table npsy-wss-table">
                          <thead>
                            <tr>
                              <th>Workplace Skill</th>
                              <th>Below Average</th>
                              <th>Average</th>
                              <th>Above Average</th>
                            </tr>
                          </thead>
                          <tbody>
                            {wssOrder.map(([key, label]) => (
                              <tr key={key}>
                                <td>{label}</td>
                                <td>{wssMark(wss[key], 'below')}</td>
                                <td>{wssMark(wss[key], 'avg')}</td>
                                <td>{wssMark(wss[key], 'above')}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>

                        <div className="npsy-text">
                          {wss.summary || `${getLastName(p.name)} obtained a composite rating of "${wss.summary_type || 'N/A'}".`}
                        </div>
                      </div>
                      
                      {/* Remarks and signatures continue smoothly after WSS on the same page */}
                      <div className="npsy-section npsy-remarks">
                        <p className="npsy-section-label">
                          REMARKS:&nbsp;
                          <span className="npsy-underline">
                            {selectedTest.remarks || 'The psychological test result is only suggestive of central behavioral tendencies and should still be correlated with clinical findings.'}
                          </span>
                        </p>
                        <div className="npsy-text" style={{ textAlign: 'left' }}>
                          <em>*This Psychological Test Report is valid for 6 months from the date of release.</em>
                        </div>
                      </div>

                      <div className="npsy-signatures">
                        <div className="npsy-signature-block">
                          <div style={{ textAlign: 'left' }}><strong>Test Administered by:</strong></div>
                          <div className="npsy-signature-line"></div>
                          <div>{selectedTest.psychometrician_name || '___________________________'}</div>
                        </div>
                        <div className="npsy-signature-block">
                          <div style={{ textAlign: 'left' }}><strong>Noted by:</strong></div>
                          <div className="npsy-signature-line"></div>
                          <div>{selectedTest.psychologist_name || '___________________________'}</div>
                        </div>
                      </div>

                      <div className="npsy-footer">
                        <em>*To check the veracity of this report, you may contact us at<br />
                        0927 545 0235 or email us at msgorospepac@gmail.com</em>
                      </div>

                      <div className="npsy-footer-muted">
                        This document must not be used for any legal proceedings.<br />
                        This report is not valid without the official dry seal.
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NeuropsychologicalTests;