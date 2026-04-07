// Full updated PsychologicalTestReport.jsx with consistent styling

import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { FaPrint, FaDownload } from 'react-icons/fa';
import { generatePersonalityInterpretations } from '../utils/personalityInterpretationUtils';
import { logAuditEvent, AUDIT_ACTIONS, RESOURCE_TYPES } from '../utils/auditLogger';
import '../styles/PsychologicalReport.css';
import msGorospeLogo from '../assets/logo.png';

const PsychologicalTestReport = ({ testId, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [testData, setTestData] = useState(null);
  const [patientData, setPatientData] = useState(null);
  const [staff, setStaff] = useState({
    psychometrician: null,
    psychologist: null
  });
  
  // Utility functions for personalization
  const getPronouns = (gender) => {
    if (!gender) return { subject: 'they', object: 'them', possessive: 'their' };
    
    const normalizedGender = gender.toLowerCase();
    if (normalizedGender === 'male' || normalizedGender === 'boy') {
      return { subject: 'he', object: 'him', possessive: 'his' };
    } else if (normalizedGender === 'female' || normalizedGender === 'girl') {
      return { subject: 'she', object: 'her', possessive: 'her' };
    }
    
    return { subject: 'they', object: 'them', possessive: 'their' };
  };
  
  const getLastName = (fullName) => {
    if (!fullName) return 'Client';
    
    // Assumes format "Last, First Middle"
    const parts = fullName.split(',');
    if (parts.length > 1) {
      return parts[0].trim();
    }
    
    // If not in that format, try to get last word
    const nameParts = fullName.split(' ');
    return nameParts[nameParts.length - 1].trim();
  };
  
  // Personalize text with proper pronouns and names
  const personalizeText = (text) => {
    if (!text) return '';
    
    const pronouns = getPronouns(patientData?.sex);
    const lastName = getLastName(patientData?.name);
    
    return text
      .replace(/The Client/g, lastName)
      .replace(/the client/g, lastName.toLowerCase())
      .replace(/\bshe\/he\b/g, pronouns.subject)
      .replace(/\bher\/his\b/g, pronouns.possessive)
      .replace(/\bher\/him\b/g, pronouns.object);
  };
  
  useEffect(() => {
    if (testId) {
      fetchTestData();
    }
  }, [testId]);
  
  const fetchTestData = async () => {
    try {
      setLoading(true);
      
      // Fetch test data with related patient info
      const { data, error } = await supabase
        .from('psychological_tests')
        .select(`
          *,
          personal_info:patient_id (*),
          psychometrician:psychometrician_id (id, full_name),
          psychologist:psychologist_id (id, full_name)
        `)
        .eq('id', testId)
        .single();
        
      if (error) throw error;
      
      // Debug: Log what we're getting from the database
      console.log('Raw data from database:', data);
      console.log('personality_interpretations field:', data.personality_interpretations);
      console.log('personality_interpretation field:', data.personality_interpretation);
      
      // Ensure JSON fields are properly parsed
      if (typeof data.personality_factors === 'string') {
        data.personality_factors = JSON.parse(data.personality_factors);
      }
      if (typeof data.personality_interpretations === 'string') {
        data.personality_interpretations = JSON.parse(data.personality_interpretations);
      }
      if (typeof data.workplace_skills === 'string') {
        data.workplace_skills = JSON.parse(data.workplace_skills);
      }
      
      setTestData(data);
      setPatientData(data.personal_info);
      
      // Set staff data
      setStaff({
        psychometrician: data.psychometrician,
        psychologist: data.psychologist
      });
    } catch (error) {
      console.error('Error fetching test data:', error);
      setError('Failed to load test data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handlePrint = async () => {
    // Log audit event for print action
    await logAuditEvent({
      actionType: AUDIT_ACTIONS.PRINT,
      resourceType: RESOURCE_TYPES.TEST_RESULT,
      resourceId: testId,
      description: 'Psychological test report printed',
      details: {
        test_id: testId,
        test_type: 'psychological',
        patient_id: patientData?.id,
        patient_name: patientData?.name,
        print_type: 'test_report'
      }
    });
    
    window.print();
  };
  
  const handleDownloadPDF = async () => {
    const reportElement = document.getElementById('psychological-report');
    
    if (!reportElement) {
      alert('Report element not found!');
      return;
    }
    
    try {
      // Apply print-like layout styling for PDF capture so it matches the printed report
      reportElement.classList.add('pdf-mode');

      // Give the browser a moment to apply layout changes before capturing
      await new Promise(resolve => setTimeout(resolve, 50));

      const pageElements = reportElement.querySelectorAll('.psy-page');
      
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
      
      const fileName = `psychological_report_${patientData?.name.replace(/\s+/g, '_')}.pdf`;
      
      // Log audit event for PDF download
      await logAuditEvent({
        actionType: AUDIT_ACTIONS.DOWNLOAD,
        resourceType: RESOURCE_TYPES.TEST_RESULT,
        resourceId: testId,
        description: 'Psychological test report downloaded as PDF',
        details: {
          test_id: testId,
          test_type: 'psychological',
          patient_id: patientData?.id,
          patient_name: patientData?.name,
          file_name: fileName,
          file_type: 'PDF',
          download_type: 'test_report'
        }
      });
      
      pdf.save(fileName);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF: ' + error.message);
    } finally {
      // Always remove the PDF-specific class so the on-screen view stays unchanged
      if (reportElement) {
        reportElement.classList.remove('pdf-mode');
      }
    }
  };
  
  const getPersonalityFactors = () => {
    if (!testData) return {};
    if (!testData.personality_factors) return {};
    
    if (typeof testData.personality_factors === 'string') {
      try {
        return JSON.parse(testData.personality_factors);
      } catch (e) {
        console.error('Failed to parse personality_factors:', e);
        return {};
      }
    }
    
    return testData.personality_factors;
  };
  
  const getPersonalityInterpretations = () => {
    if (!testData || !patientData) return {};
    
    // Generate interpretations dynamically using the same logic as the form
    const personalityFactors = getPersonalityFactors();
    return generatePersonalityInterpretations(
      personalityFactors, 
      patientData.name, 
      patientData.sex
    );
  };
  
  const getWorkplaceSkills = () => {
    if (!testData) return {};
    if (!testData.workplace_skills) return {};
    
    if (typeof testData.workplace_skills === 'string') {
      try {
        return JSON.parse(testData.workplace_skills);
      } catch (e) {
        console.error('Failed to parse workplace_skills:', e);
        return {};
      }
    }
    
    return testData.workplace_skills;
  };
  
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '70vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    );
  }
  
  if (!testData || !patientData) {
    return (
      <div className="alert alert-warning" role="alert">
        Test data or patient information not found.
      </div>
    );
  }
  
  const personalityFactors = getPersonalityFactors();
  const personalityInterpretations = getPersonalityInterpretations();
  const workplaceSkills = getWorkplaceSkills();
  const pronouns = getPronouns(patientData.sex);
  const lastName = getLastName(patientData.name);
  
  return (
    <div className="psychological-test-report">
      <div className="d-flex justify-content-between align-items-center mb-4 no-print">
        <div>
          {onClose && (
            <button
              className="btn btn-secondary me-2"
              onClick={onClose}
            >
              Back to List
            </button>
          )}
        </div>
        <h4 className="mb-0">Psychological Test Results Report</h4>
        <div>
          <button 
            className="btn btn-outline-primary me-2" 
            onClick={handlePrint}
          >
            <FaPrint className="me-2" /> Print Report
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleDownloadPDF}
          >
            <FaDownload className="me-2" /> Download PDF
          </button>
        </div>
      </div>
      
      <div id="psychological-report" className="psy-report">
        {/* PAGE 1 - Personal Info, Tests Administered, CFIT */}
        <div className="psy-page page-break">
          <div className="psy-header">
            <img className="psy-logo" src={msGorospeLogo} alt="MS Gorospe logo" />
            <div className="psy-header-center">
              <p className="psy-center-title">MS GOROSPE</p>
              <p className="psy-center-subtitle">Psychological Assessment Center</p>
              <p className="psy-center-subtitle">"Your Partner in Building Your Human Capital"</p>
              <p className="psy-center-small">2nd Floor Bantay Arcade, Barangay VI, Roxas Dike, Bantay, Ilocos Sur</p>
              <p className="psy-center-small">Contact No: (077-674-0984) Email: msgorospepac@gmail.com</p>
            </div>
            <div className="psy-confidential">STRICTLY<br />CONFIDENTIAL</div>
          </div>

          <hr className="psy-hr" />

          <div className="psy-title">PSYCHOLOGICAL TEST RESULTS REPORT</div>

          <div className="psy-section">
            <p className="psy-section-label">Personal Information</p>
            <table className="psy-table">
              <tbody>
                <tr>
                  <td><strong>NAME:</strong> {patientData.name?.toUpperCase()}</td>
                  <td><strong>AGE:</strong> {patientData.age}</td>
                  <td><strong>SEX:</strong> {patientData.sex?.toUpperCase()}</td>
                  <td><strong>CIVIL STATUS:</strong> {patientData.civil_status?.toUpperCase()}</td>
                </tr>
                <tr>
                  <td><strong>DATE OF BIRTH:</strong> {patientData.date_of_birth ? new Date(patientData.date_of_birth).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: '2-digit' 
                  }).toUpperCase() : 'N/A'}</td>
                  <td colSpan="3"><strong>PLACE OF BIRTH:</strong> {patientData.place_of_birth?.toUpperCase()}</td>
                </tr>
                <tr>
                  <td><strong>NATIONALITY:</strong> {patientData.nationality?.toUpperCase()}</td>
                  <td><strong>RELIGION:</strong> {patientData.religion?.toUpperCase()}</td>
                  <td colSpan="2"><strong>OCCUPATION:</strong> {patientData.occupation?.toUpperCase()}</td>
                </tr>
                <tr>
                  <td colSpan="4"><strong>ADDRESS:</strong> {patientData.address?.toUpperCase()}</td>
                </tr>
                <tr>
                  <td colSpan="4"><strong>EDUCATIONAL ATTAINMENT:</strong> {patientData.educational_attainment?.toUpperCase()}</td>
                </tr>
                <tr>
                  <td colSpan="4"><strong>PURPOSE OF EXAMINATION:</strong> {patientData.purpose_of_examination?.toUpperCase()}</td>
                </tr>
                <tr>
                  <td colSpan="4"><strong>DATE OF EXAMINATION:</strong> {testData.date_of_examination ? new Date(testData.date_of_examination).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: '2-digit' 
                  }).toUpperCase() : 'N/A'}</td>
                </tr>
                <tr>
                  <td colSpan="4"><strong>AGENCY/AFFILIATION:</strong> {patientData.agency_affiliation?.toUpperCase()}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="psy-section">
            <p className="psy-section-label">Tests Administered</p>
            <div className="psy-text" style={{ textAlign: 'left' }}>
              The tests administered to {lastName} were:
              <ol className="psy-list" type="a">
                <li><strong>Culture Fair Intelligence Test (CFIT)</strong> - to measure intellectual capacity; and</li>
                <li><strong>16 Personality Factor (16PF)</strong> - to describe a person's behavior in a variety of contexts.</li>
                <li><strong>Workplace Skill Survey (WSS)</strong> - to assess one's basic employment skills.</li>
              </ol>
            </div>
          </div>

          <div className="psy-section">
            <p className="psy-section-label">Results</p>
            <div className="psy-avoid-break">
              <p className="psy-subtitle">a. Culture Fair Intelligence Test (CFIT)</p>
              <table className="psy-table">
                <thead>
                  <tr>
                    <th className="text-center">CFIT – Scale 3<br />Form A</th>
                    <th className="text-center">Raw Score</th>
                    <th className="text-center">Percentile</th>
                    <th className="text-center">IQ Equivalent</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td></td>
                    <td className="text-center">{testData.cfit_raw_score || 'N/A'}</td>
                    <td className="text-center">{testData.cfit_percentile || 'N/A'}</td>
                    <td className="text-center">{testData.cfit_iq_equivalent || 'N/A'}</td>
                  </tr>
                </tbody>
              </table>

              <div className="psy-text">
                {personalizeText(testData.cfit_interpretation) || 'No interpretation available.'}
              </div>
            </div>

            <div className="psy-footer-muted">
              This document must not be used for any legal proceedings.<br />
              This report is not valid without the official dry seal.
            </div>
          </div>
        </div>

        {/* PAGE 2 - 16PF */}
        <div className="psy-page page-break">
          <div className="psy-header">
            <img className="psy-logo" src={msGorospeLogo} alt="MS Gorospe logo" />
            <div className="psy-header-center">
              <p className="psy-center-title">MS GOROSPE</p>
              <p className="psy-center-subtitle">Psychological Assessment Center</p>
              <p className="psy-center-subtitle">"Your Partner in Building Your Human Capital"</p>
              <p className="psy-center-small">2nd Floor Bantay Arcade, Barangay VI, Roxas Dike, Bantay, Ilocos Sur</p>
              <p className="psy-center-small">Contact No: (077-674-0984) Email: msgorospepac@gmail.com</p>
            </div>
            <div className="psy-confidential">STRICTLY<br />CONFIDENTIAL</div>
          </div>

          <hr className="psy-hr" />

          <div className="psy-section">
            <p className="psy-subtitle">b. 16 Personality Factors (16PF)</p>
            <table className="psy-table psy-table-compact">
              <thead>
                <tr>
                  <th rowSpan="2">FACTORS</th>
                  <th colSpan="10" className="text-center">Standard Ten Score (STEN)</th>
                </tr>
                <tr>
                  <th className="text-center">1</th>
                  <th className="text-center">2</th>
                  <th className="text-center">3</th>
                  <th className="text-center">4</th>
                  <th className="text-center">5</th>
                  <th className="text-center">6</th>
                  <th className="text-center">7</th>
                  <th className="text-center">8</th>
                  <th className="text-center">9</th>
                  <th className="text-center">10</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(personalityFactors).map(([key, value]) => {
                  const factorLabels = {
                    warmth: 'A (Warmth)',
                    reasoning: 'B (Reasoning)',
                    emotionalStability: 'C (Emotional Stability)',
                    dominance: 'E (Dominance)',
                    liveliness: 'F (Liveliness)',
                    ruleConsciousness: 'G (Rule-Consciousness)',
                    socialBoldness: 'H (Social Boldness)',
                    sensitivity: 'I (Sensitivity)',
                    vigilance: 'L (Vigilance)',
                    abstractedness: 'M (Abstractedness)',
                    privateness: 'N (Privateness)',
                    apprehension: 'O (Apprehension)',
                    opennessToChange: 'Q1 (Openness to Change)',
                    selfReliance: 'Q2 (Self-Reliance)',
                    perfectionism: 'Q3 (Perfectionism)',
                    tension: 'Q4 (Tension)'
                  };
                  
                  const score = parseInt(value);
                  
                  return (
                    <tr key={key}>
                      <td>{factorLabels[key] || key}</td>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
                        <td key={i} className="text-center">
                          {score === i ? 'X' : ''}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="psy-interpretations psy-text">
              {Object.entries(personalityFactors)
                .map(([factor]) => personalityInterpretations[factor])
                .filter(Boolean)
                .join(' ')}
            </div>

            <div className="psy-footer-muted">
              This document must not be used for any legal proceedings.<br />
              This report is not valid without the official dry seal.
            </div>
          </div>
        </div>

        {/* PAGE 3 - WSS, Remarks, Signatures */}
        <div className="psy-page">
          <div className="psy-header">
            <img className="psy-logo" src={msGorospeLogo} alt="MS Gorospe logo" />
            <div className="psy-header-center">
              <p className="psy-center-title">MS GOROSPE</p>
              <p className="psy-center-subtitle">Psychological Assessment Center</p>
              <p className="psy-center-subtitle">"Your Partner in Building Your Human Capital"</p>
              <p className="psy-center-small">2nd Floor Bantay Arcade, Barangay VI, Roxas Dike, Bantay, Ilocos Sur</p>
              <p className="psy-center-small">Contact No: (077-674-0984) Email: msgorospepac@gmail.com</p>
            </div>
            <div className="psy-confidential">STRICTLY<br />CONFIDENTIAL</div>
          </div>

          <hr className="psy-hr" />

          <div className="psy-section">
            <p className="psy-subtitle">c. Workplace Skills Survey (WSS)</p>
            <table className="psy-table">
              <thead>
                <tr>
                  <th>Workplace Skill</th>
                  <th>Below Average</th>
                  <th>Average</th>
                  <th>Above Average</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Communication</td>
                  <td className="text-center">{workplaceSkills.communication === 'below_average' ? 'X' : ''}</td>
                  <td className="text-center">{workplaceSkills.communication === 'average' ? 'X' : ''}</td>
                  <td className="text-center">{workplaceSkills.communication === 'above_average' ? 'X' : ''}</td>
                </tr>
                <tr>
                  <td>Adapting to Change</td>
                  <td className="text-center">{workplaceSkills.adaptingToChange === 'below_average' ? 'X' : ''}</td>
                  <td className="text-center">{workplaceSkills.adaptingToChange === 'average' ? 'X' : ''}</td>
                  <td className="text-center">{workplaceSkills.adaptingToChange === 'above_average' ? 'X' : ''}</td>
                </tr>
                <tr>
                  <td>Problem Solving</td>
                  <td className="text-center">{workplaceSkills.problemSolving === 'below_average' ? 'X' : ''}</td>
                  <td className="text-center">{workplaceSkills.problemSolving === 'average' ? 'X' : ''}</td>
                  <td className="text-center">{workplaceSkills.problemSolving === 'above_average' ? 'X' : ''}</td>
                </tr>
                <tr>
                  <td>Work Ethics</td>
                  <td className="text-center">{workplaceSkills.workEthics === 'below_average' ? 'X' : ''}</td>
                  <td className="text-center">{workplaceSkills.workEthics === 'average' ? 'X' : ''}</td>
                  <td className="text-center">{workplaceSkills.workEthics === 'above_average' ? 'X' : ''}</td>
                </tr>
                <tr>
                  <td>Technological Literacy</td>
                  <td className="text-center">{workplaceSkills.technologicalLiteracy === 'below_average' ? 'X' : ''}</td>
                  <td className="text-center">{workplaceSkills.technologicalLiteracy === 'average' ? 'X' : ''}</td>
                  <td className="text-center">{workplaceSkills.technologicalLiteracy === 'above_average' ? 'X' : ''}</td>
                </tr>
                <tr>
                  <td>Teamwork</td>
                  <td className="text-center">{workplaceSkills.teamwork === 'below_average' ? 'X' : ''}</td>
                  <td className="text-center">{workplaceSkills.teamwork === 'average' ? 'X' : ''}</td>
                  <td className="text-center">{workplaceSkills.teamwork === 'above_average' ? 'X' : ''}</td>
                </tr>
              </tbody>
            </table>

            <div className="psy-text">
              <strong>Summary:</strong> {personalizeText(workplaceSkills.summary) || 'No summary available.'}
            </div>
          </div>

          <div className="psy-section">
            <p className="psy-section-label">REMARKS</p>
            <div className="psy-text">
              {personalizeText(testData.remarks) || "The psychological test result is only suggestive of central behavioral tendencies and should still be correlated with clinical findings."}
            </div>
            <div className="psy-text">
              <em>*This Psychological Test Report is valid for 6 months from the date of release.</em>
            </div>
          </div>

          <div className="psy-signatures">
            <div className="psy-signature-block">
              <div style={{ textAlign: 'left' }}><strong>Test Administered by:</strong></div>
              <div className="psy-signature-line"></div>
              <div>{staff.psychometrician?.full_name || "___________________________"}</div>
            </div>
            <div className="psy-signature-block">
              <div style={{ textAlign: 'left' }}><strong>Noted by:</strong></div>
              <div className="psy-signature-line"></div>
              <div>{staff.psychologist?.full_name || "___________________________"}</div>
            </div>
          </div>

          <div className="psy-footer">
            <em>*To check the veracity of this report, you may contact us at<br />
            0927 545 0235 or email us at msgorospepac@gmail.com</em>
          </div>

          <div className="psy-footer-muted">
            This document must not be used for any legal proceedings.<br />
            This report is not valid without the official dry seal.
          </div>
        </div>
      </div>
    </div>
  );
};

export default PsychologicalTestReport;