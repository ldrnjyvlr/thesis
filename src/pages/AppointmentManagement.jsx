// pages/AppointmentManagement.jsx - Restricted to Admin and Psychometricians only
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { FaCalendarAlt, FaUsers, FaFilter, FaSync, FaExclamationTriangle, FaListOl } from 'react-icons/fa';
import { logAuditEvent, AUDIT_ACTIONS, RESOURCE_TYPES } from '../utils/auditLogger';

const AppointmentManagement = ({ user, userRole }) => {
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');
  const [dailyStats, setDailyStats] = useState({});
  const [processing, setProcessing] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [disabledDates, setDisabledDates] = useState([]);

  const appointmentTypes = [
    { value: 'psychological_test', label: 'Psychological Test', maxSlots: 50 },
    { value: 'neuropsychological_test', label: 'Neuropsychological Test', maxSlots: 50 },
    { value: 'neuropsychiatric_test', label: 'Neuropsychiatric Test', maxSlots: 50 },
    { value: 'mental_health_consultation', label: 'Mental Health Consultation', maxSlots: 15 },
    { value: 'applied_behavioral_analysis', label: 'Applied Behavioral Analysis', maxSlots: 15 },
    { value: 'play_therapy', label: 'Play Therapy', maxSlots: 15 },
    { value: 'academic_tutor', label: 'Academic Tutor', maxSlots: 15 },
    { value: 'sped_evaluation', label: 'Special Education Evaluation', maxSlots: 15 },
    { value: 'behavioral_assessment', label: 'Behavioral Assessment', maxSlots: 15 }
  ];

  // Check if user has access to appointment management
  const hasAccess = userRole === 'admin' || userRole === 'psychometrician';

  useEffect(() => {
    if (hasAccess) {
      fetchAppointments();
    } else {
      setLoading(false);
    }
  }, [hasAccess]);

  useEffect(() => {
    if (hasAccess) {
      fetchDisabledDates();
    }
  }, [hasAccess]);

  useEffect(() => {
    if (hasAccess) {
      applyFilters();
    }
  }, [appointments, typeFilter, dateFilter, hasAccess]);

  // If user doesn't have access, show restricted access message
  if (!hasAccess) {
    return (
      <div className="container mt-5">
        <div className="row justify-content-center">
          <div className="col-md-8">
            <div className="card border-danger">
              <div className="card-header bg-danger text-white">
                <h5 className="mb-0">
                  <FaExclamationTriangle className="me-2" />
                  Access Restricted
                </h5>
              </div>
              <div className="card-body text-center">
                <FaUsers className="text-muted mb-3" size={64} />
                <h4 className="text-danger mb-3">Appointment Management Access Denied</h4>
                <p className="text-muted mb-4">
                  This section is restricted to <strong>Administrators</strong> and <strong>Psychometricians</strong> only.
                </p>
                <div className="alert alert-info">
                  <h6 className="alert-heading">Your Role: {userRole?.charAt(0).toUpperCase() + userRole?.slice(1) || 'Unknown'}</h6>
                  <p className="mb-0">
                    {userRole === 'psychologist' && 'As a Psychologist, you have access to patient records and clinical tools, but not appointment scheduling management.'}
                    {userRole === 'patient' && 'As a Patient, you can view and manage your own appointments through "My Appointments" section.'}
                    {!userRole && 'Your role could not be determined. Please contact the administrator.'}
                  </p>
                </div>
                <div className="mt-4">
                  <p className="text-muted">
                    If you believe this is an error, please contact your system administrator.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Fetching appointments for user role:', userRole, 'User ID:', user.id);

      // Method 1: Try using the view with relationships first
      let appointmentsData = null;
      let appointmentsError = null;

      try {
        console.log('Attempting to fetch from appointments_with_details view...');
        const { data, error } = await supabase
          .from('appointments_with_details')
          .select('*')
          .order('created_at', { ascending: false })
          .order('appointment_date', { ascending: false })
          .order('queue_number', { ascending: false });

        if (!error && data) {
          appointmentsData = data;
          console.log('Successfully fetched from view:', data.length, 'appointments');
        } else {
          throw error;
        }
      } catch (viewError) {
        console.log('View method failed, trying direct relationship query...', viewError);
        
        // Method 2: Try using Supabase relationship syntax
        try {
          const { data, error } = await supabase
            .from('appointments')
            .select(`
              *,
              patient:patient_id (
                id,
                name,
                age,
                sex,
                user_id,
                civil_status,
                occupation
              ),
              psychometrician:psychometrician_id (
                id,
                email,
                raw_user_meta_data
              )
            `)
            .order('created_at', { ascending: false })
            .order('appointment_date', { ascending: false })
            .order('queue_number', { ascending: false });

          if (!error && data) {
            appointmentsData = data.map(apt => ({
              ...apt,
              patient_name: apt.patient?.name,
              patient_age: apt.patient?.age,
              patient_sex: apt.patient?.sex,
              patient_user_id: apt.patient?.user_id,
              psychometrician_name: apt.psychometrician?.raw_user_meta_data?.full_name,
              psychometrician_email: apt.psychometrician?.email
            }));
            console.log('Successfully fetched with relationships:', data.length, 'appointments');
          } else {
            throw error;
          }
        } catch (relationError) {
          console.log('Relationship method failed, using fallback...', relationError);
          
          // Method 3: Fallback to separate queries (original method but improved)
          const { data: rawAppointments, error: rawError } = await supabase
            .from('appointments')
            .select('*')
            .order('created_at', { ascending: false })
            .order('appointment_date', { ascending: false })
            .order('queue_number', { ascending: false });

          if (rawError) throw rawError;

          console.log('Raw appointments fetched:', rawAppointments?.length || 0);

          if (!rawAppointments || rawAppointments.length === 0) {
            appointmentsData = [];
          } else {
            // Get unique patient IDs
            const patientIds = [...new Set(rawAppointments.map(apt => apt.patient_id).filter(Boolean))];
            console.log('Patient IDs to fetch:', patientIds);

            // Fetch patient info separately
            let patientsData = [];
            if (patientIds.length > 0) {
              const { data: patients, error: patientsError } = await supabase
                .from('personal_info')
                .select('id, name, age, sex, user_id, civil_status, occupation')
                .in('id', patientIds);

              if (patientsError) {
                console.error('Patients fetch error:', patientsError);
                // Continue without patient data
                patientsData = [];
              } else {
                patientsData = patients || [];
                console.log('Patients data fetched:', patientsData.length);
              }
            }

            // Get unique psychometrician IDs
            const psychometricianIds = [...new Set(rawAppointments.map(apt => apt.psychometrician_id).filter(Boolean))];
            let psychometriciansData = [];
            
            if (psychometricianIds.length > 0) {
              const { data: psychometricians, error: psychError } = await supabase
                .from('auth.users')
                .select('id, email, raw_user_meta_data')
                .in('id', psychometricianIds);

              if (!psychError && psychometricians) {
                psychometriciansData = psychometricians;
              }
            }

            // Combine data
            appointmentsData = rawAppointments.map(appointment => {
              const patient = patientsData.find(p => p.id === appointment.patient_id);
              const psychometrician = psychometriciansData.find(p => p.id === appointment.psychometrician_id);
              
              return {
                ...appointment,
                patient_name: patient?.name || 'Unknown Patient',
                patient_age: patient?.age || 'N/A',
                patient_sex: patient?.sex || 'N/A',
                patient_user_id: patient?.user_id,
                patient_civil_status: patient?.civil_status,
                patient_occupation: patient?.occupation,
                psychometrician_name: psychometrician?.raw_user_meta_data?.full_name,
                psychometrician_email: psychometrician?.email,
                // Determine assignment status
                assignmentStatus: appointment.psychometrician_id 
                  ? (appointment.psychometrician_id === user.id ? 'Assigned to you' : 'Assigned to other')
                  : 'Unassigned'
              };
            });
          }
        }
      }

      // Apply role-based filtering
      if (userRole === 'psychometrician') {
        // For psychometricians: show unassigned appointments AND appointments assigned to them
        appointmentsData = appointmentsData.filter(apt => 
          !apt.psychometrician_id || apt.psychometrician_id === user.id
        );
      }
      // For admin: show all appointments (no filter needed)

      console.log('Final appointments with all data:', appointmentsData.length);
      console.log('Sample appointment:', appointmentsData[0]);

      setAppointments(appointmentsData);
      calculateDailyStats(appointmentsData);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setError(`Failed to load appointments: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const calculateDailyStats = (appointmentsData) => {
    const stats = {};
    appointmentsData.forEach(appointment => {
      const date = appointment.appointment_date;
      const type = appointment.appointment_type;
      
      if (!stats[date]) {
        stats[date] = {};
      }
      
      if (!stats[date][type]) {
        stats[date][type] = {
          total: 0,
          pending: 0,
          approved: 0,
          maxSlots: appointmentTypes.find(t => t.value === type)?.maxSlots || 15
        };
      }
      
      stats[date][type].total++;
      if (appointment.status === 'pending') {
        stats[date][type].pending++;
      } else if (appointment.status === 'approved') {
        stats[date][type].approved++;
      }
    });
    
    setDailyStats(stats);
  };

  const applyFilters = () => {
    let filtered = appointments;

    if (typeFilter !== 'all') {
      filtered = filtered.filter(apt => apt.appointment_type === typeFilter);
    }

    if (dateFilter) {
      filtered = filtered.filter(apt => apt.appointment_date === dateFilter);
    }

    setFilteredAppointments(filtered);
  };

  const fetchDisabledDates = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('disabled_dates')
        .select('date, name')
        .gte('date', new Date().toISOString().split('T')[0]);

      if (fetchError) {
        if (fetchError.code === 'PGRST116' || fetchError.message?.includes('does not exist')) {
          return;
        }
        console.error('Error fetching disabled dates:', fetchError);
        return;
      }

      setDisabledDates(data || []);
    } catch (err) {
      console.error('Error fetching disabled dates:', err);
    }
  };

  const isSunday = (dateString) => {
    const date = new Date(dateString);
    return date.getDay() === 0;
  };

  const isDisabledDate = (dateString) => {
    return disabledDates.some(d => d.date === dateString);
  };

  const getDisabledDateName = (dateString) => {
    const disabledDate = disabledDates.find(d => d.date === dateString);
    return disabledDate ? (disabledDate.name || 'Holiday') : null;
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);
    return maxDate.toISOString().split('T')[0];
  };

  const handleRescheduleDateChange = (e) => {
    const selectedDateValue = e.target.value;

    if (!selectedDateValue) {
      setRescheduleDate('');
      return;
    }

    if (isSunday(selectedDateValue)) {
      setError('Appointments cannot be scheduled on Sundays. Please select a different date.');
      setRescheduleDate('');
      return;
    }

    if (isDisabledDate(selectedDateValue)) {
      const dateName = getDisabledDateName(selectedDateValue);
      setError(`Appointments cannot be scheduled on ${dateName || 'this date'} (${selectedDateValue}). Please select a different date.`);
      setRescheduleDate('');
      return;
    }

    setError(null);
    setRescheduleDate(selectedDateValue);
  };

  const handleRescheduleAndApprove = async () => {
    if (!selectedAppointment) return;
    if (!rescheduleDate) {
      setError('Please select a new appointment date before rescheduling.');
      return;
    }

    try {
      setProcessing(selectedAppointment.id);
      setError(null);

      const serviceType = selectedAppointment.appointment_type;
      const appointmentTypeInfo = appointmentTypes.find(t => t.value === serviceType);
      const maxSlots = appointmentTypeInfo?.maxSlots || 15;

      const { data, error: queueError } = await supabase
        .from('appointments')
        .select('queue_number')
        .eq('appointment_date', rescheduleDate)
        .eq('appointment_type', serviceType)
        .neq('status', 'cancelled')
        .order('queue_number', { ascending: false })
        .limit(1);

      if (queueError) {
        console.error('Queue info error during reschedule:', queueError);
        throw queueError;
      }

      const currentMaxQueue = data && data.length > 0 ? data[0].queue_number : 0;
      const nextQueueNumber = currentMaxQueue + 1;

      if (nextQueueNumber > maxSlots) {
        setError(`No more slots available on the selected date for this service. Please choose a different date.`);
        return;
      }

      const { error: updateError } = await supabase
        .from('appointments')
        .update({
          appointment_date: rescheduleDate,
          queue_number: nextQueueNumber,
          status: 'approved',
          psychometrician_id: user.id,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedAppointment.id);

      if (updateError) {
        console.error('Error updating appointment during reschedule:', updateError);
        throw updateError;
      }

      await logAuditEvent({
        actionType: AUDIT_ACTIONS.UPDATE,
        resourceType: RESOURCE_TYPES.APPOINTMENT,
        resourceId: selectedAppointment.id,
        description: 'Appointment rescheduled and approved by psychometrician',
        details: {
          appointment_id: selectedAppointment.id,
          old_date: selectedAppointment.appointment_date,
          new_date: rescheduleDate,
          appointment_type: serviceType,
          queue_number: nextQueueNumber,
          psychometrician_id: user.id
        }
      });

      setSuccess('Appointment successfully rescheduled and automatically approved.');
      setRescheduleDate('');
      setShowModal(false);
      setSelectedAppointment(null);
      await fetchAppointments();
    } catch (err) {
      console.error('Error rescheduling appointment:', err);
      setError(`Failed to reschedule appointment: ${err.message}`);
    } finally {
      setProcessing(null);
    }
  };

  const openModal = (appointment) => {
    setSelectedAppointment(appointment);
    setRescheduleDate('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedAppointment(null);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '70vh' }}>
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading appointments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="appointment-management-container" style={{ 
      overflow: 'hidden', 
      minHeight: '100vh',
      background: 'white',
      padding: '2rem'
    }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <div className="me-3 p-3 rounded-circle" style={{
            background: '#bd7880',
            color: 'white'
          }}>
            <FaCalendarAlt size={24} />
          </div>
          <div>
            <h2 className="mb-1 fw-bold text-dark">Appointment Management</h2>
            <small className="text-muted">
              {userRole === 'admin' && 'Administrator View - All Appointments'}
              {userRole === 'psychometrician' && 'Psychometrician View - Your Assignments & Unassigned'}
            </small>
          </div>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-sm shadow-sm"
            onClick={() => fetchAppointments()}
            disabled={loading}
            style={{
              background: '#bd7880',
              border: 'none',
              color: 'white',
              borderRadius: '15px',
              padding: '8px 16px',
              fontWeight: '600',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 25px rgba(189, 120, 128, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0px)';
              e.target.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
            }}
          >
            <FaSync className={`me-2 ${loading ? 'fa-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible" role="alert">
          <strong>Error:</strong> {error}
          <button type="button" className="btn-close" onClick={() => setError(null)}></button>
        </div>
      )}

      {success && (
        <div className="alert alert-success alert-dismissible" role="alert">
          <strong>Success:</strong> {success}
          <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
        </div>
      )}

      {/* Role-specific Notice */}
      {userRole === 'psychometrician' && (
        <div className="alert alert-info mb-4">
          <h6 className="alert-heading">
            <FaUsers className="me-2" />
            Psychometrician Dashboard
          </h6>
          <p className="mb-0">
            You can see unassigned appointments and appointments assigned to you.
          </p>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="row mb-4">
        <div className="col-md-12 mb-3">
          <div
            className="card h-100 shadow border-0 text-center"
            style={{
              background: '#bd7880',
              color: '#fff',
              borderRadius: '1rem',
              minHeight: 120,
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div className="card-body d-flex flex-column justify-content-center">
              <h4 className="card-title mb-2" style={{ fontWeight: 700, fontSize: '2rem', color: '#fff' }}>
                {appointments.length}
              </h4>
              <p className="card-text mb-0" style={{ fontWeight: 600, letterSpacing: 1, color: '#fff' }}>Total Appointments {userRole === 'psychometrician' ? '(Yours)' : ''}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4 shadow border-0" style={{
        borderRadius: '1.5rem',
        overflow: 'hidden',
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 4px 24px rgba(189, 120, 128, 0.15)',
        border: 'none'
      }}>
        <div
          className="card-header"
          style={{
            background: '#bd7880',
            color: '#fff',
            borderBottom: 'none',
            padding: '1.5rem 2rem'
          }}
        >
          <h6 className="mb-0 d-flex align-items-center" style={{ fontWeight: 800, letterSpacing: 1, color: '#fff' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#fff',
              borderRadius: '50%',
              width: 32,
              height: 32,
              marginRight: 12,
              boxShadow: '0 2px 8px rgba(189, 120, 128, 0.2)'
            }}>
              <FaFilter style={{ color: '#bd7880', fontSize: 16 }} />
            </span>
            Filters
          </h6>
        </div>
        <div className="card-body" style={{ padding: '2rem' }}>
          <div className="row">
            <div className="col-md-5">
              <label className="form-label fw-bold" style={{ color: '#2c3e50' }}>Service Type</label>
              <select
                className="form-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                style={{
                  borderRadius: '10px',
                  border: '2px solid rgba(189, 120, 128, 0.2)',
                  padding: '10px 15px'
                }}
              >
                <option value="all">All Services</option>
                {appointmentTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-5">
              <label className="form-label fw-bold" style={{ color: '#2c3e50' }}>Appointment Date</label>
              <input
                type="date"
                className="form-control"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                style={{
                  borderRadius: '10px',
                  border: '2px solid rgba(189, 120, 128, 0.2)',
                  padding: '10px 15px'
                }}
              />
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button
                className="btn w-100 shadow-sm"
                onClick={() => {
                  setTypeFilter('all');
                  setDateFilter('');
                }}
                style={{
                  background: 'linear-gradient(135deg, #d49a9f 0%, #bd7880 100%)',
                  border: 'none',
                  color: '#fff',
                  borderRadius: '15px',
                  padding: '10px 15px',
                  fontWeight: '600',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(189, 120, 128, 0.25)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(189, 120, 128, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0px)';
                  e.target.style.boxShadow = '0 4px 15px rgba(189, 120, 128, 0.25)';
                }}
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Appointment Queue Tracker */}
      <div className="card mb-4 shadow border-0" style={{
        borderRadius: '1.5rem',
        overflow: 'hidden',
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 4px 24px rgba(189, 120, 128, 0.15)',
        border: 'none'
      }}>
        <div
          className="card-header"
          style={{
            background: 'linear-gradient(135deg, #8b5a6b 0%, #bd7880 100%)',
            color: '#fff',
            borderBottom: 'none',
            padding: '1rem 1.5rem'
          }}
        >
          <h6 className="mb-0 d-flex align-items-center" style={{ fontWeight: 800, letterSpacing: 1, color: '#fff' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#fff',
              borderRadius: '50%',
              width: 32,
              height: 32,
              marginRight: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
            }}>
              <FaListOl style={{ color: '#bd7880', fontSize: 16 }} />
            </span>
            Appointment Queue Tracker
            {dateFilter && (
              <span className="ms-2 opacity-90" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                — {new Date(dateFilter).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            )}
          </h6>
        </div>
        <div className="card-body p-3">
          {(() => {
            const queueBase = filteredAppointments.filter(apt => apt.status !== 'cancelled');
            const queueSorted = [...queueBase]
              .sort((a, b) => {
                // Sort from latest to oldest by appointment date,
                // and within the same date, higher queue numbers first
                const dateA = a.appointment_date || '';
                const dateB = b.appointment_date || '';
                const dateCompare = dateB.localeCompare(dateA);
                if (dateCompare !== 0) return dateCompare;
                return (b.queue_number ?? 0) - (a.queue_number ?? 0);
              });
            const byDate = queueSorted.reduce((acc, apt) => {
              const d = apt.appointment_date || 'No date';
              if (!acc[d]) acc[d] = [];
              acc[d].push(apt);
              return acc;
            }, {});
            if (queueSorted.length === 0) {
              return (
                <p className="text-muted mb-0 text-center py-3">
                  {dateFilter || typeFilter !== 'all'
                    ? 'No appointments in queue for the current filters.'
                    : 'Select a date and/or service above to see the queue.'}
                </p>
              );
            }
            return (
              <div className="appointment-queue-tracker">
                {Object.entries(byDate).map(([dateKey, list]) => (
                  <div key={dateKey} className="mb-3">
                    {!dateFilter && Object.keys(byDate).length > 1 && (
                      <div className="small fw-bold text-muted mb-2" style={{ color: '#2c3e50' }}>
                        {dateKey === 'No date' ? 'No date' : new Date(dateKey).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                      </div>
                    )}
                    <div className="d-flex flex-wrap gap-2">
                      {list.map((apt, idx) => (
                        <div
                          key={apt.id}
                          role="button"
                          onClick={() => openModal(apt)}
                          className="queue-item d-flex align-items-center gap-2 rounded-3 px-3 py-2 shadow-sm"
                          style={{
                            background: idx === 0 ? 'linear-gradient(135deg, rgba(189, 120, 128, 0.2) 0%, rgba(189, 120, 128, 0.08) 100%)' : 'rgba(189, 120, 128, 0.06)',
                            border: `1px solid ${idx === 0 ? 'rgba(189, 120, 128, 0.4)' : 'rgba(189, 120, 128, 0.15)'}`,
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            minWidth: '180px'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(189, 120, 128, 0.12)';
                            e.currentTarget.style.borderColor = 'rgba(189, 120, 128, 0.35)';
                            e.currentTarget.style.transform = 'translateY(-1px)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = idx === 0 ? 'linear-gradient(135deg, rgba(189, 120, 128, 0.2) 0%, rgba(189, 120, 128, 0.08) 100%)' : 'rgba(189, 120, 128, 0.06)';
                            e.currentTarget.style.borderColor = idx === 0 ? 'rgba(189, 120, 128, 0.4)' : 'rgba(189, 120, 128, 0.15)';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}
                        >
                          <span
                            className="rounded-2 d-inline-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
                            style={{
                              width: 28,
                              height: 28,
                              fontSize: '0.8rem',
                              background: idx === 0 ? '#bd7880' : 'rgba(189, 120, 128, 0.6)'
                            }}
                          >
                            {apt.queue_number ?? idx + 1}
                          </span>
                          <div className="text-truncate small">
                            <div className="fw-semibold text-dark" style={{ fontSize: '0.9rem' }}>
                              {apt.patient_name || 'Unknown'}
                            </div>
                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                              {appointmentTypes.find(t => t.value === apt.appointment_type)?.label || apt.appointment_type}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </div>

      {/* Appointment Detail Modal */}
      {showModal && selectedAppointment && (
        <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1">
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header" style={{
                background: 'linear-gradient(135deg, #d49a9f 0%, #bd7880 100%)',
                borderBottom: 'none',
                color: '#fff'
              }}>
                <h5 className="modal-title" style={{ color: '#fff', fontWeight: 600 }}>Appointment Details</h5>
                <button type="button" className="btn-close btn-close-white" onClick={closeModal} style={{ filter: 'brightness(0) invert(1)' }}></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <h6 className="text-primary">Patient Information</h6>
                    <table className="table table-sm">
                      <tbody>
                        <tr>
                          <td><strong>Name:</strong></td>
                          <td>{selectedAppointment.patient_name}</td>
                        </tr>
                        <tr>
                          <td><strong>Age:</strong></td>
                          <td>{selectedAppointment.patient_age}</td>
                        </tr>
                        <tr>
                          <td><strong>Sex:</strong></td>
                          <td>{selectedAppointment.patient_sex}</td>
                        </tr>
                        {selectedAppointment.patient_civil_status && (
                          <tr>
                            <td><strong>Civil Status:</strong></td>
                            <td>{selectedAppointment.patient_civil_status}</td>
                          </tr>
                        )}
                        {selectedAppointment.patient_occupation && (
                          <tr>
                            <td><strong>Occupation:</strong></td>
                            <td>{selectedAppointment.patient_occupation}</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="col-md-6">
                    <h6 style={{ color: '#bd7880', fontWeight: 600 }}>Appointment Details</h6>
                    <table className="table table-sm">
                      <tbody>
                        <tr>
                          <td><strong>Service:</strong></td>
                          <td>{appointmentTypes.find(type => type.value === selectedAppointment.appointment_type)?.label}</td>
                        </tr>
                        <tr>
                          <td><strong>Date:</strong></td>
                          <td>{new Date(selectedAppointment.appointment_date).toLocaleDateString()}</td>
                        </tr>
                        <tr>
                          <td><strong>Queue Number:</strong></td>
                          <td>#{selectedAppointment.queue_number}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {userRole === 'psychometrician' && (
                  <div className="mt-3">
                    <h6 style={{ color: '#bd7880', fontWeight: 600 }}>Psychometrician Actions</h6>
                    <div className="mb-3">
                      <label className="form-label fw-bold" style={{ color: '#2c3e50' }}>
                        New Appointment Date (Reschedule &amp; Auto-Approve)
                      </label>
                      <input
                        type="date"
                        className="form-control"
                        value={rescheduleDate}
                        onChange={handleRescheduleDateChange}
                        min={getMinDate()}
                        max={getMaxDate()}
                      />
                      <small className="text-muted">
                        Selecting a new date will automatically approve this appointment and assign it to you, subject to slot availability.
                      </small>
                    </div>
                  </div>
                )}

                {selectedAppointment.patient_notes && (
                  <div className="mt-3">
                    <h6 className="text-success">Patient Notes</h6>
                    <div className="border rounded p-3 bg-light">
                      {selectedAppointment.patient_notes}
                    </div>
                  </div>
                )}
                
                {selectedAppointment.notes && (
                  <div className="mt-3">
                    <h6 className="text-warning">Professional Notes</h6>
                    <div className="border rounded p-3 bg-light">
                      {selectedAppointment.notes}
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <small className="text-muted">
                    <strong>Created:</strong> {new Date(selectedAppointment.created_at).toLocaleString()}
                    {selectedAppointment.updated_at !== selectedAppointment.created_at && (
                      <> | <strong>Last updated:</strong> {new Date(selectedAppointment.updated_at).toLocaleString()}</>
                    )}
                  </small>
                </div>
              </div>
              <div className="modal-footer">
                {userRole === 'psychometrician' && (
                  <button
                    type="button"
                    className="btn btn-primary me-2"
                    onClick={handleRescheduleAndApprove}
                    disabled={!rescheduleDate || processing === selectedAppointment.id}
                  >
                    {processing === selectedAppointment.id ? 'Saving...' : 'Reschedule & Approve'}
                  </button>
                )}
                <button 
                  type="button" 
                  className="btn shadow-sm" 
                  onClick={closeModal}
                  style={{
                    background: 'linear-gradient(135deg, #d49a9f 0%, #bd7880 100%)',
                    border: 'none',
                    color: 'white',
                    borderRadius: '15px',
                    padding: '10px 20px',
                    fontWeight: '600',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 15px rgba(189, 120, 128, 0.25)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 25px rgba(189, 120, 128, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0px)';
                    e.target.style.boxShadow = '0 4px 15px rgba(189, 120, 128, 0.25)';
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showModal && <div className="modal-backdrop fade show"></div>}
    </div>
  );
};

export default AppointmentManagement;