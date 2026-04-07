// pages/AppointmentBooking.jsx - Fixed clean version
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaClock, FaUsers, FaCheckCircle, FaExclamationTriangle, FaChild } from 'react-icons/fa';
import { logAuditEvent, AUDIT_ACTIONS, RESOURCE_TYPES } from '../utils/auditLogger';
import { pickAlternatingPsychometricianId } from '../utils/assignment';

const AppointmentBooking = ({ user }) => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [personalInfo, setPersonalInfo] = useState(null);
  const [childProfiles, setChildProfiles] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [appointmentFor, setAppointmentFor] = useState('me'); // 'me' or 'child'
  const [selectedChildId, setSelectedChildId] = useState('');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [patientNotes, setPatientNotes] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');
  const [queueInfo, setQueueInfo] = useState({});
  const [disabledDates, setDisabledDates] = useState([]);

  const appointmentTypes = [
    { 
      value: 'psychological_test', 
      label: 'Psychological Test', 
      maxSlots: 50,
      description: 'Comprehensive psychological assessment including cognitive and personality evaluation'
    },
    { 
      value: 'neuropsychological_test', 
      label: 'Neuropsychological Test', 
      maxSlots: 50,
      description: 'Assessment of brain-behavior relationships and cognitive functioning'
    },
    { 
      value: 'neuropsychiatric_test', 
      label: 'Neuropsychiatric Test', 
      maxSlots: 50,
      description: 'Evaluation of psychiatric symptoms related to neurological conditions'
    },
    { 
      value: 'mental_health_consultation', 
      label: 'Mental Health Consultation', 
      maxSlots: 15,
      description: 'Professional consultation for mental health concerns and treatment planning'
    },
    { 
      value: 'applied_behavioral_analysis', 
      label: 'Applied Behavioral Analysis', 
      maxSlots: 15,
      description: 'Systematic approach to understanding and changing behavior patterns'
    },
    { 
      value: 'play_therapy', 
      label: 'Play Therapy', 
      maxSlots: 15,
      description: 'Therapeutic intervention using play to help children express and process emotions'
    },
    { 
      value: 'academic_tutor', 
      label: 'Academic Tutor', 
      maxSlots: 15,
      description: 'Educational support and academic skill development'
    },
    { 
      value: 'sped_evaluation', 
      label: 'Special Education Evaluation', 
      maxSlots: 15,
      description: 'Assessment for special education needs and accommodations'
    },
    { 
      value: 'behavioral_assessment', 
      label: 'Behavioral Assessment', 
      maxSlots: 15,
      description: 'Comprehensive evaluation of behavioral patterns and interventions'
    }
  ];

  useEffect(() => {
    if (user) {
      fetchPatientData();
      fetchDisabledDates();
    }
  }, [user]);

  useEffect(() => {
    if (selectedTypes.length > 0 && selectedDate) {
      fetchQueueInfo();
    } else {
      setQueueInfo({});
    }
  }, [selectedTypes, selectedDate]);

  const fetchPatientData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Fetching patient data for user:', user.id);

      // Get patient personal info with better error handling
      const { data: patientData, error: patientError } = await supabase
        .from('personal_info')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (patientError) {
        console.error('Patient data error:', patientError);
        if (patientError.code === 'PGRST116') {
          setError('Your profile is not complete. Please complete your profile before booking appointments.');
          setLoading(false);
          return;
        } else {
          setError(`Failed to load your profile: ${patientError.message}`);
          setLoading(false);
          return;
        }
      }

      if (!patientData) {
        setError('No profile found. Please complete your profile first.');
        setLoading(false);
        return;
      }

      console.log('Patient data loaded:', patientData);
      setPersonalInfo(patientData);

      // Fetch child profiles (profiles with parent_user_id matching current user)
      const { data: childrenData, error: childrenError } = await supabase
        .from('personal_info')
        .select('*')
        .eq('parent_user_id', user.id)
        .order('name', { ascending: true });

      if (childrenError) {
        console.error('Child profiles error:', childrenError);
        // Don't fail if child profiles can't be loaded
        setChildProfiles([]);
      } else {
        setChildProfiles(childrenData || []);
      }

      // Get existing appointments for the patient and their children
      const childIds = (childrenData || []).map(child => child.id);
      const allPatientIds = [patientData.id, ...childIds];
      
      const { data: appointmentsData, error: appointmentsError } = await supabase
        .from('appointments')
        .select('*')
        .in('patient_id', allPatientIds)
        .order('appointment_date', { ascending: true });

      if (appointmentsError) {
        console.error('Appointments error:', appointmentsError);
        // Don't fail completely if appointments can't be loaded
        setAppointments([]);
      } else {
        setAppointments(appointmentsData || []);
      }

    } catch (error) {
      console.error('Error in fetchPatientData:', error);
      setError(`An unexpected error occurred: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchQueueInfo = async () => {
    try {
      if (selectedTypes.length === 0 || !selectedDate) {
        setQueueInfo({});
        return;
      }

      // Fetch queue info for all selected services
      const queueInfoPromises = selectedTypes.map(async (serviceType) => {
        const { data, error } = await supabase
          .from('appointments')
          .select('queue_number')
          .eq('appointment_date', selectedDate)
          .eq('appointment_type', serviceType)
          .neq('status', 'cancelled')
          .order('queue_number', { ascending: false })
          .limit(1);

        if (error) {
          console.error(`Queue info error for ${serviceType}:`, error);
          return null;
        }

        const currentMaxQueue = data && data.length > 0 ? data[0].queue_number : 0;
        const nextQueueNumber = currentMaxQueue + 1;
        const appointmentTypeInfo = appointmentTypes.find(type => type.value === serviceType);
        const maxSlots = appointmentTypeInfo?.maxSlots || 15;

        return {
          serviceType,
          nextQueueNumber,
          maxSlots,
          slotsRemaining: maxSlots - currentMaxQueue,
          isAvailable: nextQueueNumber <= maxSlots
        };
      });

      const queueInfos = await Promise.all(queueInfoPromises);
      const validQueueInfos = queueInfos.filter(info => info !== null);

      // Check if all services are available
      const allAvailable = validQueueInfos.every(info => info.isAvailable);
      const minSlotsRemaining = Math.min(...validQueueInfos.map(info => info.slotsRemaining));

      setQueueInfo({
        services: validQueueInfos,
        allAvailable,
        minSlotsRemaining
      });
    } catch (error) {
      console.error('Error fetching queue info:', error);
      setQueueInfo({});
    }
  };

  const handleServiceToggle = (serviceValue) => {
    setSelectedTypes(prev => {
      if (prev.includes(serviceValue)) {
        return prev.filter(type => type !== serviceValue);
      } else {
        return [...prev, serviceValue];
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!personalInfo || selectedTypes.length === 0 || !selectedDate) {
      setError('Please select at least one service and a date.');
      return;
    }

    // Validate child selection if appointment is for child
    if (appointmentFor === 'child' && !selectedChildId) {
      setError('Please select a child profile or create one in your dashboard.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess('');

    try {
      // Check if slots are still available for all selected services
      await fetchQueueInfo();
      
      if (!queueInfo.allAvailable) {
        const unavailableServices = queueInfo.services
          ?.filter(info => !info.isAvailable)
          .map(info => {
            const typeInfo = appointmentTypes.find(t => t.value === info.serviceType);
            return typeInfo?.label || info.serviceType;
          })
          .join(', ');
        setError(`Sorry, no more slots available for the following service(s) on the selected date: ${unavailableServices}. Please remove them or select a different date.`);
        setSubmitting(false);
        return;
      }

      // Determine which patient ID to use
      const patientId = appointmentFor === 'child' ? selectedChildId : personalInfo.id;
      const patientName = appointmentFor === 'child' 
        ? childProfiles.find(c => c.id === selectedChildId)?.name || 'Child'
        : personalInfo.name;

      // Auto-assign a psychometrician (alternating distribution)
      const assignedPsychometricianId = await pickAlternatingPsychometricianId({ patientId });

      // Create appointments for each selected service
      const appointmentsToCreate = selectedTypes.map(serviceType => {
        const serviceQueueInfo = queueInfo.services?.find(info => info.serviceType === serviceType);
        return {
          patient_id: patientId,
          appointment_type: serviceType,
          appointment_date: selectedDate,
          queue_number: serviceQueueInfo?.nextQueueNumber || 1,
          patient_notes: patientNotes.trim() || null,
          // Auto-approve newly booked appointments
          status: 'approved',
          psychometrician_id: assignedPsychometricianId
        };
      });

      const { data, error } = await supabase
        .from('appointments')
        .insert(appointmentsToCreate)
        .select();

      if (error) {
        console.error('Insert appointment error:', error);
        throw error;
      }

      // Log audit events for each appointment booking
      const auditPromises = data.map(appointment => {
        const serviceType = appointment.appointment_type;
        const serviceQueueInfo = queueInfo.services?.find(info => info.serviceType === serviceType);
        return logAuditEvent({
          actionType: AUDIT_ACTIONS.APPOINTMENT_BOOKED,
          resourceType: RESOURCE_TYPES.APPOINTMENT,
          resourceId: appointment.id,
          description: 'Appointment booked successfully',
          details: {
            appointment_id: appointment.id,
            appointment_type: serviceType,
            appointment_date: selectedDate,
            queue_number: serviceQueueInfo?.nextQueueNumber || appointment.queue_number,
            patient_id: patientId,
            patient_name: patientName,
            appointment_for: appointmentFor,
            patient_notes: patientNotes.trim() || null,
            status: 'approved',
            psychometrician_id: assignedPsychometricianId
          }
        });
      });

      await Promise.all(auditPromises);

      const serviceLabels = selectedTypes.map(type => {
        const typeInfo = appointmentTypes.find(t => t.value === type);
        return typeInfo?.label || type;
      }).join(', ');

      const queueNumbers = data.map(apt => `#${apt.queue_number}`).join(', ');
      
      setSuccess(`Successfully booked ${data.length} appointment(s)${appointmentFor === 'child' ? ' for ' + patientName : ''}! Services: ${serviceLabels}. Queue numbers: ${queueNumbers}`);
      
      // Reset form
      setSelectedTypes([]);
      setSelectedDate('');
      setPatientNotes('');
      setAppointmentFor('me');
      setSelectedChildId('');
      setQueueInfo({});

      // Refresh appointments
      await fetchPatientData();

    } catch (error) {
      console.error('Error booking appointment:', error);
      setError(`Failed to book appointment: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-warning',
      approved: 'bg-success',
      rejected: 'bg-danger',
      completed: 'bg-info',
      cancelled: 'bg-secondary'
    };
    return badges[status] || 'bg-secondary';
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30); // Allow booking up to 30 days in advance
    return maxDate.toISOString().split('T')[0];
  };

  const fetchDisabledDates = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('disabled_dates')
        .select('date, name')
        .gte('date', new Date().toISOString().split('T')[0]); // Only get future dates

      if (fetchError) {
        // If table doesn't exist, just continue without disabled dates
        if (fetchError.code === 'PGRST116' || fetchError.message?.includes('does not exist')) {
          console.log('Disabled dates table not found, continuing without date restrictions');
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
    return date.getDay() === 0; // Sunday is 0
  };

  const isDisabledDate = (dateString) => {
    return disabledDates.some(d => d.date === dateString);
  };

  const getDisabledDateName = (dateString) => {
    const disabledDate = disabledDates.find(d => d.date === dateString);
    return disabledDate ? (disabledDate.name || 'Holiday') : null;
  };

  const handleDateChange = (e) => {
    const selectedDateValue = e.target.value;
    
    if (selectedDateValue && isSunday(selectedDateValue)) {
      setError('Sorry, appointments cannot be booked on Sundays. Please select a different date.');
      setSelectedDate('');
      return;
    }
    
    if (selectedDateValue && isDisabledDate(selectedDateValue)) {
      const dateName = getDisabledDateName(selectedDateValue);
      setError(`Sorry, appointments cannot be booked on ${dateName || 'this date'} (${selectedDateValue}). Please select a different date.`);
      setSelectedDate('');
      return;
    }
    
    setSelectedDate(selectedDateValue);
    setError(null);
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

  if (error && !personalInfo) {
    return (
      <div className="alert alert-warning">
        <h4 className="alert-heading">Profile Required</h4>
        <p>{error}</p>
        <div className="mt-3">
          <Link to="/complete-profile" className="btn btn-primary me-2">
            Complete Your Profile
          </Link>
          <button onClick={() => fetchPatientData()} className="btn btn-outline-secondary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="appointment-booking-container">
      <div className="row">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h4 className="mb-0">
                <FaCalendarAlt className="me-2" />
                Book New Appointment
              </h4>
            </div>
            <div className="card-body">
              {error && (
                <div className="alert alert-danger" role="alert">
                  <FaExclamationTriangle className="me-2" />
                  {error}
                </div>
              )}
              
              {success && (
                <div className="alert alert-success" role="alert">
                  <FaCheckCircle className="me-2" />
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="form-label">
                    <strong>Who is this appointment for?</strong>
                  </label>
                  <div className="d-flex gap-3 mb-3">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="appointmentFor"
                        id="appointmentForMe"
                        value="me"
                        checked={appointmentFor === 'me'}
                        onChange={(e) => {
                          setAppointmentFor(e.target.value);
                          setSelectedChildId('');
                        }}
                      />
                      <label className="form-check-label" htmlFor="appointmentForMe">
                        <FaUsers className="me-2" />
                        For Me
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="appointmentFor"
                        id="appointmentForChild"
                        value="child"
                        checked={appointmentFor === 'child'}
                        onChange={(e) => setAppointmentFor(e.target.value)}
                      />
                      <label className="form-check-label" htmlFor="appointmentForChild">
                        <FaChild className="me-2" />
                        For My Child
                      </label>
                    </div>
                  </div>

                  {appointmentFor === 'child' && (
                    <div className="mb-3">
                      {childProfiles.length > 0 ? (
                        <>
                          <label htmlFor="childSelect" className="form-label">
                            <strong>Select Child Profile</strong>
                          </label>
                          <select
                            id="childSelect"
                            className="form-select"
                            value={selectedChildId}
                            onChange={(e) => setSelectedChildId(e.target.value)}
                            required
                          >
                            <option value="">Choose a child...</option>
                            {childProfiles.map(child => (
                              <option key={child.id} value={child.id}>
                                {child.name} {child.age ? `(Age: ${child.age})` : ''}
                              </option>
                            ))}
                          </select>
                          <small className="text-muted d-block mt-2">
                            Don't see your child? <Link to="/dashboard">Add a child profile in your dashboard</Link>
                          </small>
                        </>
                      ) : (
                        <div className="alert alert-info">
                          <FaExclamationTriangle className="me-2" />
                          No child profiles found. Please <Link to="/dashboard">add a child profile in your dashboard</Link> first.
                        </div>
                      )}
                    </div>
                  )}

                  {personalInfo && appointmentFor === 'me' && (
                    <div className="mb-3">
                      <small className="text-muted">
                        Booking appointment for: <strong>{personalInfo.name}</strong>
                      </small>
                    </div>
                  )}
                </div>

                <div className="mb-4">
                  <label className="form-label">
                    <strong>Select Service Type(s)</strong>
                    <small className="text-muted ms-2">(You can select multiple services)</small>
                  </label>
                  <div className="border rounded p-3" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    {appointmentTypes.map(type => {
                      const isSelected = selectedTypes.includes(type.value);
                      const serviceQueueInfo = queueInfo.services?.find(info => info.serviceType === type.value);
                      const isAvailable = serviceQueueInfo?.isAvailable !== false;
                      
                      return (
                        <div key={type.value} className="mb-3">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id={`service-${type.value}`}
                              checked={isSelected}
                              onChange={() => handleServiceToggle(type.value)}
                              disabled={!isAvailable && selectedDate && !isSelected}
                            />
                            <label className="form-check-label" htmlFor={`service-${type.value}`} style={{ cursor: 'pointer', width: '100%' }}>
                              <div className="d-flex justify-content-between align-items-start">
                                <div>
                                  <strong>{type.label}</strong>
                                  <small className="text-muted d-block mt-1">{type.description}</small>
                                </div>
                                <div className="text-end ms-3">
                                  <small className="text-muted">Max {type.maxSlots} slots/day</small>
                                  {selectedDate && serviceQueueInfo && (
                                    <div className="mt-1">
                                      <small className={serviceQueueInfo.isAvailable ? 'text-success' : 'text-danger'}>
                                        {serviceQueueInfo.isAvailable 
                                          ? `Queue: #${serviceQueueInfo.nextQueueNumber} (${serviceQueueInfo.slotsRemaining} slots left)`
                                          : 'Full'}
                                      </small>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </label>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {selectedTypes.length > 0 && (
                    <div className="mt-2">
                      <small className="text-muted">
                        Selected: {selectedTypes.map(type => {
                          const typeInfo = appointmentTypes.find(t => t.value === type);
                          return typeInfo?.label || type;
                        }).join(', ')}
                      </small>
                    </div>
                  )}
                </div>

                <div className="mb-4">
                  <label htmlFor="appointmentDate" className="form-label">
                    <strong>Tentative date</strong>
                  </label>
                  <input
                    type="date"
                    id="appointmentDate"
                    className="form-control"
                    value={selectedDate}
                    onChange={handleDateChange}
                    min={getMinDate()}
                    max={getMaxDate()}
                    required
                  />
                  <small className="text-muted">
                   *This date may vary to the availability of the staff/ center please wait for the email or call<br/>
                   *Sundays are not available for appointment booking<br/>
                   *Holidays and other disabled dates are not available for booking
                  </small>
                </div>

                {queueInfo.services && queueInfo.services.length > 0 && (
                  <div className="alert alert-info">
                    <h6>Queue Information</h6>
                    {queueInfo.services.map(serviceInfo => {
                      const typeInfo = appointmentTypes.find(t => t.value === serviceInfo.serviceType);
                      return (
                        <div key={serviceInfo.serviceType} className="mb-2 pb-2 border-bottom">
                          <strong>{typeInfo?.label || serviceInfo.serviceType}</strong>
                          <p className="mb-1">
                            Your queue number will be: <strong>#{serviceInfo.nextQueueNumber}</strong>
                          </p>
                          <p className="mb-0">
                            Slots remaining: {serviceInfo.slotsRemaining} / {serviceInfo.maxSlots}
                          </p>
                          {!serviceInfo.isAvailable && (
                            <p className="text-danger mb-0">
                              <strong>No more slots available for this service!</strong>
                            </p>
                          )}
                        </div>
                      );
                    })}
                    {!queueInfo.allAvailable && (
                      <p className="text-danger mb-0 mt-2">
                        <strong>Some selected services are full. Please remove them or select a different date.</strong>
                      </p>
                    )}
                  </div>
                )}

                <div className="mb-4">
                  <label htmlFor="patientNotes" className="form-label">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    id="patientNotes"
                    className="form-control"
                    rows="3"
                    value={patientNotes}
                    onChange={(e) => setPatientNotes(e.target.value)}
                    placeholder="Any additional information or specific concerns you'd like to share..."
                  />
                </div>

                <div className="d-grid">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting || !queueInfo.allAvailable || !personalInfo || selectedTypes.length === 0 || (appointmentFor === 'child' && !selectedChildId)}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Booking Appointment{selectedTypes.length > 1 ? 's' : ''}...
                      </>
                    ) : (
                      `Book Appointment${selectedTypes.length > 1 ? 's' : ''} (${selectedTypes.length})`
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">My Recent Appointments</h5>
            </div>
            <div className="card-body">
              {appointments.length > 0 ? (
                <div className="appointment-list">
                  {appointments.slice(0, 5).map(appointment => (
                    <div key={appointment.id} className="appointment-item mb-3 p-3 border rounded">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h6 className="mb-1">
                          {appointmentTypes.find(type => type.value === appointment.appointment_type)?.label}
                        </h6>
                      </div>
                      <p className="mb-1">
                        <FaCalendarAlt className="me-1" />
                        {new Date(appointment.appointment_date).toLocaleDateString()}
                      </p>
                      <p className="mb-1">
                        <FaUsers className="me-1" />
                        Queue: #{appointment.queue_number}
                      </p>
                    </div>
                  ))}
                  <Link to="/my-appointments" className="btn btn-sm btn-outline-primary">
                    View All Appointments
                  </Link>
                </div>
              ) : (
                <p className="text-muted text-center">No appointments booked yet.</p>
              )}
            </div>
          </div>

          <div className="card mt-4">
            <div className="card-header">
              <h6 className="mb-0">Important Information</h6>
            </div>
            <div className="card-body">
              <ul className="list-unstyled">
                <li className="mb-2">
                  <small>• Appointments are automatically approved upon booking, subject to staff and center availability</small>
                </li>
                <li className="mb-2">
                  <small>• You'll receive a notification if your appointment needs to be rescheduled</small>
                </li>
                <li className="mb-2">
                  <small>• Please arrive 15 minutes before your scheduled time</small>
                </li>
                <li className="mb-0">
                  <small>• Cancellations must be made at least 24 hours in advance</small>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      
      <style jsx>{`
        /* Book Appointment - #bd7880 palette */
        .btn-primary {
          background: linear-gradient(135deg, #c98a90 0%, #bd7880 100%);
          border: none;
          color: white;
          font-weight: 600;
          transition: all 0.3s ease;
        }
        
        .btn-primary:hover:not(:disabled) {
          background: linear-gradient(135deg, #bd7880 0%, #a86b71 100%);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(189, 120, 128, 0.45);
          color: white;
        }
        
        .btn-primary:active:not(:disabled) {
          background: linear-gradient(135deg, #bd7880 0%, #a86b71 100%);
          transform: translateY(0);
        }
        
        .btn-primary:focus {
          box-shadow: 0 0 0 0.2rem rgba(189, 120, 128, 0.35);
        }
        
        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .btn-outline-primary {
          border-color: #bd7880;
          color: #bd7880;
        }
        
        .btn-outline-primary:hover {
          background: linear-gradient(135deg, #c98a90 0%, #bd7880 100%);
          border-color: #bd7880;
          color: white;
        }
        
        .text-primary {
          color: #bd7880 !important;
        }
        
        .spinner-border.text-primary {
          color: #bd7880 !important;
        }
        
        /* Card header styling - #bd7880 */
        .card-header {
          background: linear-gradient(135deg, #d49a9f 0%, #bd7880 100%);
          color: white;
          border-bottom: none;
        }
        
        .card-header h4,
        .card-header h5,
        .card-header h6 {
          color: white;
        }
        
        /* Alert info styling - #bd7880 */
        .alert-info {
          background: linear-gradient(135deg, #f5e8e9 0%, #f0e2e4 100%);
          border-color: #bd7880;
          color: #5c3d42;
        }
        
        .alert-info h6 {
          color: #5c3d42;
        }
        
        /* Appointment item styling - #bd7880 */
        .appointment-item {
          border-color: rgba(189, 120, 128, 0.35) !important;
          transition: all 0.3s ease;
        }
        
        .appointment-item:hover {
          border-color: #bd7880 !important;
          box-shadow: 0 2px 8px rgba(189, 120, 128, 0.25);
        }
        
        /* Form control focus - #bd7880 */
        .form-control:focus,
        .form-select:focus {
          border-color: #bd7880;
          box-shadow: 0 0 0 0.2rem rgba(189, 120, 128, 0.25);
        }
      `}</style>
    </div>
  );
};

export default AppointmentBooking;