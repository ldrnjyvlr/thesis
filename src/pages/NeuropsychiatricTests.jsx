// pages/NeuropsychiatricTests.jsx - Updated to Handle Enhanced Mental Status Exam
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { FaPlus, FaEye, FaEdit, FaTrash, FaSearch, FaPrint, FaFilePdf } from 'react-icons/fa';
import NeuropsychiatricTestForm from '../components/NeuropsychiatricTestForm';
import { useNotification } from '../contexts/NotificationContext';
import { logAuditEvent, AUDIT_ACTIONS, RESOURCE_TYPES } from '../utils/auditLogger';
import '../styles/NeuropsychiatricReport.css';
import msGorospeLogo from '../assets/logo.png';

const NeuropsychiatricTests = ({ user, userRole }) => {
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
      console.log('Fetching patients for Neuropsychiatric Tests...');
      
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

      // Fetch appointments for neuropsychiatric test – only show patients who booked/appointed this service
      const { data: appointments, error: appointmentError } = await supabase
        .from('appointments')
        .select('patient_id')
        .eq('appointment_type', 'neuropsychiatric_test');

      if (appointmentError) {
        console.error('Error fetching neuropsychiatric test appointments:', appointmentError);
        setAvailablePatients(allPatients || []);
        return;
      }

      // Unique patient IDs who have a neuropsychiatric test appointment (booked or scheduled)
      const appointedPatientIds = new Set(
        (appointments || []).map(a => a.patient_id).filter(Boolean)
      );

      // Only show patients who have an appointment for neuropsychiatric test
      const filtered = (allPatients || []).filter(p => appointedPatientIds.has(p.id));

      console.log('Available patients (with neuropsychiatric test appointment):', filtered);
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
        .from('neuropsychiatric_tests')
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

          let psychologistData = null;
          if (test.psychologist_id) {
            const { data: psychData } = await supabase
              .from('users')
              .select('full_name')
              .eq('id', test.psychologist_id)
              .single();
            psychologistData = psychData;
          }

          return {
            ...test,
            patient: patientData,
            patient_name: patientData?.name || 'Unknown Patient',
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
          .from('neuropsychiatric_tests')
          .delete()
          .eq('id', id);
          
        if (error) throw error;
        
        // Log audit event for test deletion
        await logAuditEvent({
          actionType: AUDIT_ACTIONS.DELETE,
          resourceType: RESOURCE_TYPES.TEST_RESULT,
          resourceId: id,
          description: 'Neuropsychiatric test record deleted',
          details: {
            test_id: id,
            test_type: 'neuropsychiatric',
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

  const handleSearchPatientForAdd = () => {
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
        .from('neuropsychiatric_tests')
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
    const reportElement = document.getElementById('neuropsychiatric-report');
    
    if (!reportElement) {
      alert('Report element not found.');
      return;
    }

    try {
      reportElement.classList.add('pdf-mode');

      await new Promise(resolve => setTimeout(resolve, 50));

      const pageElements = reportElement.querySelectorAll('.np-page');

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
      const fileName = `neuropsychiatric_report_${patientName}.pdf`;

      pdf.save(fileName);
    } catch (error) {
      console.error('Error generating Neuropsychiatric PDF:', error);
      alert('Failed to generate PDF: ' + error.message);
    } finally {
      if (reportElement) {
        reportElement.classList.remove('pdf-mode');
      }
    }
  };

  const getPronouns = (gender) => {
    if (!gender) return { subject: 'they', object: 'them', possessive: 'their' };
    const normalized = gender.toLowerCase();
    if (normalized === 'male' || normalized === 'boy') return { subject: 'he', object: 'him', possessive: 'his' };
    if (normalized === 'female' || normalized === 'girl') return { subject: 'she', object: 'her', possessive: 'her' };
    return { subject: 'they', object: 'them', possessive: 'their' };
  };

  const upper = (v) => (v ? String(v).toUpperCase() : 'N/A');

  const formatDateLongUpper = (dateValue) => {
    if (!dateValue) return 'N/A';
    const d = new Date(dateValue);
    if (Number.isNaN(d.getTime())) return 'N/A';
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: '2-digit' }).toUpperCase();
  };

  const formatMedicalHistoryPersonal = (medicalHistory) => {
    if (!medicalHistory || typeof medicalHistory !== 'object') return 'None';
    const labels = {
      diabetes: 'Diabetes',
      hypertension: 'Hypertension',
      heart_disease: 'Heart Disease',
      stroke: 'Stroke',
      seizure: 'Seizure',
      head_injury: 'Head Injury',
      cancer: 'Cancer',
      thyroid_disorder: 'Thyroid Disorder',
      respiratory_disease: 'Respiratory Disease',
      other: 'Other'
    };

    const present = Object.entries(medicalHistory)
      .filter(([, v]) => v === 'yes')
      .map(([k]) => labels[k] || k);

    return present.length ? present.join(', ') : 'None';
  };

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
    <div className="neuropsychiatric-tests-container">
      {view === 'list' && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="mb-0">Neuropsychiatric Tests</h2>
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
                          No neuropsychiatric tests found. Add a new test to get started.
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
            <h5 className="mb-0">Add Neuropsychiatric Test</h5>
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
                  const patient = availablePatients.find(p => p.id === e.target.value);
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
              <NeuropsychiatricTestForm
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
            <h5 className="mb-0">Edit Neuropsychiatric Test</h5>
            <button
              className="btn btn-sm btn-secondary"
              onClick={() => handleViewChange('list')}
            >
              Back to List
            </button>
          </div>
          <div className="card-body">
            <NeuropsychiatricTestForm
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
          <div className="card-header d-flex justify-content-between align-items-center no-print">
            <h5 className="mb-0">
              Neuropsychiatric Test Results
            </h5>
            <div>
              <button
                className="btn btn-sm btn-secondary me-2"
                onClick={() => handleViewChange('list')}
              >
                Back to List
              </button>
              {(userRole === 'psychometrician' || userRole === 'psychologist' || userRole === 'admin') && (
                <button
                  className="btn btn-sm btn-outline-warning me-2"
                  onClick={() => handleEdit(selectedTest)}
                >
                  <FaEdit /> Edit
                </button>
              )}
              <button
                className="btn btn-sm btn-outline-primary me-2"
                onClick={handlePrintReport}
              >
                <FaPrint /> Print Report
              </button>
              <button
                className="btn btn-sm btn-primary"
                onClick={handleExportPdf}
              >
                <FaFilePdf /> Export PDF
              </button>
            </div>
          </div>
          <div className="card-body np-report-host">
            <div className="no-print mb-3">
              <small className="text-muted">
                Tip: Use your browser print dialog and set paper size to <strong>A4</strong>.
              </small>
            </div>

            <div id="neuropsychiatric-report" className="np-report">
              {(() => {
                const p = selectedTest.patient || {};
                const obs = selectedTest.observations || {};
                const mse = selectedTest.mental_status_exam || {};
                const pronouns = getPronouns(p.sex);

                const mseOrientation = `The client answered ${mse.orientation_score || '0'}/10 questions about time and place.`;
                const mseRegistration = `The client repeated ${mse.registration_score || '0'}/3 words correctly.`;
                const mseAttention = mse.attention_calculation_score === '1'
                  ? `The client was able to focus during the examination. ${pronouns.subject.toUpperCase().charAt(0) + pronouns.subject.slice(1)} was able to subtract seven from one hundred five times correctly.`
                  : `The client had difficulty focusing during the examination and performing calculations.`;
                const mseRecall = `The client recalled ${mse.recall_score || '0'}/3 words mentioned by the examiner.`;
                const mseLanguage = mse.language_score === '1'
                  ? 'The client has good verbal and written communication skills. The client was able to name objects and their functions.'
                  : 'The client showed difficulty in verbal and/or written communication.';
                const mseCopying = mse.copying_score === '1'
                  ? 'The client was able to copy the image presented correctly.'
                  : 'The client was not able to copy the image presented correctly.';

                return (
                  <>
                    {/* PAGE 1 */}
                    <div className="np-page page-break">
                      <div className="np-header">
                        <img className="np-logo" src={msGorospeLogo} alt="MS Gorospe logo" />
                        <div className="np-header-center">
                          <p className="np-center-title">MS GOROSPE</p>
                          <p className="np-center-subtitle">Psychological Assessment Center</p>
                          <p className="np-center-subtitle">"Your Partner in Building Your Human Capital"</p>
                          <p className="np-center-small">2nd Floor Bantay Arcade, Barangay VI, Roxas Dike, Bantay, Ilocos Sur</p>
                          <p className="np-center-small">Contact No: (077-674-0984) Email: msgorospepac@gmail.com</p>
                        </div>
                        <div className="np-confidential">STRICTLY<br />CONFIDENTIAL</div>
                      </div>

                      <hr className="np-hr" />

                      <div className="np-title">NEURO PSYCHIATRIC SCREENING REPORT</div>

                      <div className="np-section">
                        <p className="np-section-label">Personal Information</p>
                        <table className="np-table">
                          <tbody>
                            <tr>
                              <td><strong>NAME:</strong> {upper(p.name)}</td>
                              <td><strong>AGE:</strong> {p.age ?? 'N/A'}</td>
                              <td><strong>SEX:</strong> {upper(p.sex)}</td>
                              <td><strong>CIVIL STATUS:</strong> {upper(p.civil_status)}</td>
                            </tr>
                            <tr>
                              <td colSpan="2"><strong>DATE OF BIRTH:</strong> {formatDateLongUpper(p.date_of_birth)}</td>
                              <td colSpan="2"><strong>PLACE OF BIRTH:</strong> {upper(p.place_of_birth)}</td>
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

                      <div className="np-section">
                        <p className="np-section-label text-center">Brief Personal History</p>
                        <div className="np-personal-history">
                          {selectedTest.brief_personal_history || ''}
                        </div>
                      </div>

                      <div className="np-section np-observations np-avoid-break">
                        <p className="np-section-label">General Assessment</p>
                        <p className="np-section-label" style={{ fontWeight: 700 }}>Observations:</p>
                        <table className="np-table">
                          <tbody>
                            <tr><td>APPEARANCE</td><td>{obs.appearance || 'N/A'}</td></tr>
                            <tr><td>SPEECH</td><td>{obs.speech || 'N/A'}</td></tr>
                            <tr><td>EYE CONTACT</td><td>{obs.eye_contact || 'N/A'}</td></tr>
                            <tr><td>MOTOR ACTIVITY</td><td>{obs.motor_activity || 'N/A'}</td></tr>
                            <tr><td>AFFECT</td><td>{obs.affect || 'N/A'}</td></tr>
                          </tbody>
                        </table>

                        <div className="np-footer-muted">
                          This document must not be used for any legal proceedings.<br />
                          This report is not valid without the official dry seal.
                        </div>
                      </div>
                    </div>

                    {/* PAGE 2 */}
                    <div className="np-page">
                      <div className="np-header">
                        <img className="np-logo" src={msGorospeLogo} alt="MS Gorospe logo" />
                        <div className="np-header-center">
                          <p className="np-center-title">MS GOROSPE</p>
                          <p className="np-center-subtitle">Psychological Assessment Center</p>
                          <p className="np-center-subtitle">"Your Partner in Building Your Human Capital"</p>
                          <p className="np-center-small">2nd Floor Bantay Arcade, Barangay VI, Roxas Dike, Bantay, Ilocos Sur</p>
                          <p className="np-center-small">Contact No: (077-674-0984) Email: msgorospepac@gmail.com</p>
                        </div>
                        <div className="np-confidential">STRICTLY<br />CONFIDENTIAL</div>
                      </div>

                      <hr className="np-hr" />

                      <div className="np-section">
                        <p className="np-section-label">Mental Status Examination:</p>
                        <table className="np-table np-mse-table">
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

                      <div className="np-lines">
                        <div className="np-line">
                          <strong>Psychological/Psychiatric History:</strong> {selectedTest.psychological_history || 'None; No history of psychiatric medication'}
                        </div>
                        <div className="np-line">
                          <strong>Medical History</strong><br />
                          <span style={{ paddingLeft: '18px', display: 'inline-block' }}>
                            <strong>Personal:</strong> {formatMedicalHistoryPersonal(selectedTest.medical_history)}
                          </span>
                        </div>
                        <div className="np-line">
                          <strong>Psychological Symptoms:</strong> {selectedTest.psychological_symptoms || 'None'}
                        </div>
                        <div className="np-line">
                          <strong>Risk Assessment:</strong> {selectedTest.risk_assessment || 'None'}
                        </div>
                        <div className="np-line">
                          <strong>Substance Dependency/ Addiction Problem:</strong> {selectedTest.substance_dependency || 'None'}
                        </div>
                        <div className="np-line">
                          <strong>Lifetime History of Stressful Events:</strong> {selectedTest.stressful_events || 'None'}
                        </div>
                        <div className="np-line">
                          <strong>Insight:</strong> {selectedTest.insight || 'N/A'}
                        </div>
                        <div className="np-line">
                          <strong>Judgment:</strong> {selectedTest.judgment || 'N/A'}
                        </div>
                      </div>

                      <div className="np-remarks">
                        <p className="np-section-label">Remarks: <span className="np-underline">{selectedTest.remarks || 'The psychological test result is only suggestive of central behavioral tendencies and should still be correlated with clinical findings. Further, there are no signs and symptoms of psychopathology during the time of evaluation.'}</span></p>
                      </div>

                      <div className="np-signature">
                        <p className="np-section-label">Noted by:</p>
                        <div className="np-signature-line"></div>
                      </div>

                      <div className="np-footer">
                        <em>*To check the veracity of this report, you may contact us at<br />
                        0927 545 0235 or email us at msgorospepac@gmail.com</em>
                      </div>

                      <div className="np-footer-muted">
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

export default NeuropsychiatricTests;