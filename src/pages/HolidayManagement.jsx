// pages/HolidayManagement.jsx - Admin page for managing disabled dates/holidays
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { FaCalendarAlt, FaPlus, FaTrash, FaExclamationTriangle, FaCheckCircle, FaTimes } from 'react-icons/fa';
import { logAuditEvent, AUDIT_ACTIONS, RESOURCE_TYPES } from '../utils/auditLogger';

const HolidayManagement = ({ user, userRole }) => {
  const [disabledDates, setDisabledDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newDateName, setNewDateName] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (userRole === 'admin') {
      fetchDisabledDates();
    }
  }, [userRole]);

  // Check if user has admin access
  if (userRole !== 'admin') {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          <FaExclamationTriangle className="me-2" />
          <strong>Access Denied:</strong> Only administrators can manage holidays.
        </div>
      </div>
    );
  }

  const fetchDisabledDates = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('disabled_dates')
        .select('*')
        .order('date', { ascending: true });

      if (fetchError) {
        // If table doesn't exist, create it
        if (fetchError.code === 'PGRST116' || fetchError.message?.includes('does not exist')) {
          console.log('Table does not exist, will be created on first insert');
          setDisabledDates([]);
          return;
        }
        throw fetchError;
      }

      setDisabledDates(data || []);
    } catch (err) {
      console.error('Error fetching disabled dates:', err);
      setError(`Failed to load disabled dates: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDate = async (e) => {
    e.preventDefault();
    
    if (!newDate) {
      setError('Please select a date');
      return;
    }

    // Check if date is in the past
    const selectedDate = new Date(newDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      setError('Cannot disable dates in the past');
      return;
    }

    // Check if date already exists
    const dateExists = disabledDates.some(d => d.date === newDate);
    if (dateExists) {
      setError('This date is already disabled');
      return;
    }

    try {
      setIsAdding(true);
      setError(null);
      setSuccess('');

      const dateToAdd = {
        date: newDate,
        name: newDateName.trim() || 'Holiday',
        created_at: new Date().toISOString(),
        created_by: user?.id || null
      };

      const { data, error: insertError } = await supabase
        .from('disabled_dates')
        .insert([dateToAdd])
        .select()
        .single();

      if (insertError) {
        // If table doesn't exist, try to create it via RPC or handle gracefully
        if (insertError.code === 'PGRST116' || insertError.message?.includes('does not exist')) {
          setError('Database table not found. Please create the "disabled_dates" table in your Supabase database. See the SQL schema in the comments.');
          return;
        }
        throw insertError;
      }

      // Log audit event
      await logAuditEvent({
        actionType: AUDIT_ACTIONS.CREATE,
        resourceType: RESOURCE_TYPES.SETTINGS,
        description: `Added disabled date: ${newDateName || newDate}`,
        details: {
          date: newDate,
          name: newDateName || 'Holiday'
        },
        userOverride: user
      });

      setDisabledDates([...disabledDates, data]);
      setNewDate('');
      setNewDateName('');
      setSuccess(`Successfully disabled date: ${data.name || data.date}`);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error adding disabled date:', err);
      setError(`Failed to add disabled date: ${err.message}`);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteDate = async (id, date, name) => {
    if (!window.confirm(`Are you sure you want to enable this date?\n\nDate: ${name || date}\nThis will allow appointments to be booked on this date.`)) {
      return;
    }

    try {
      setDeletingId(id);
      setError(null);
      setSuccess('');

      const { error: deleteError } = await supabase
        .from('disabled_dates')
        .delete()
        .eq('id', id);

      if (deleteError) {
        throw deleteError;
      }

      // Log audit event
      await logAuditEvent({
        actionType: AUDIT_ACTIONS.DELETE,
        resourceType: RESOURCE_TYPES.SETTINGS,
        description: `Removed disabled date: ${name || date}`,
        details: {
          date: date,
          name: name || 'Holiday'
        },
        userOverride: user
      });

      setDisabledDates(disabledDates.filter(d => d.id !== id));
      setSuccess(`Successfully enabled date: ${name || date}`);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error deleting disabled date:', err);
      setError(`Failed to remove disabled date: ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <div className="container mt-5">
        <div className="d-flex justify-content-center align-items-center" style={{ height: '70vh' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">
            <FaCalendarAlt className="me-2" />
            Holiday & Date Management
          </h2>
          <p className="text-muted mb-0">
            Manage dates that should be disabled for appointment booking (holidays, special events, etc.)
          </p>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          <FaCheckCircle className="me-2" />
          {success}
          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccess('')}
            aria-label="Close"
          ></button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <FaExclamationTriangle className="me-2" />
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError(null)}
            aria-label="Close"
          ></button>
        </div>
      )}

      {/* Add New Disabled Date Form */}
      <div className="card mb-4">
        <div className="card-header text-white" style={{ background: '#bd7880' }}>
          <h5 className="mb-0">
            <FaPlus className="me-2" />
            Add Disabled Date
          </h5>
        </div>
        <div className="card-body">
          <form onSubmit={handleAddDate}>
            <div className="row">
              <div className="col-md-5 mb-3">
                <label htmlFor="newDate" className="form-label">
                  <strong>Date</strong> <span className="text-danger">*</span>
                </label>
                <input
                  type="date"
                  id="newDate"
                  className="form-control"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  min={getMinDate()}
                  required
                />
              </div>
              <div className="col-md-5 mb-3">
                <label htmlFor="newDateName" className="form-label">
                  <strong>Name/Description</strong> <small className="text-muted">(optional)</small>
                </label>
                <input
                  type="text"
                  id="newDateName"
                  className="form-control"
                  value={newDateName}
                  onChange={(e) => setNewDateName(e.target.value)}
                  placeholder="e.g., Christmas, New Year, etc."
                />
              </div>
              <div className="col-md-2 mb-3 d-flex align-items-end">
                <button
                  type="submit"
                  className="btn w-100"
                  style={{ background: '#bd7880', border: 'none', color: 'white' }}
                  disabled={isAdding}
                >
                  {isAdding ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Adding...
                    </>
                  ) : (
                    <>
                      <FaPlus className="me-2" />
                      Add
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Disabled Dates List */}
      <div className="card">
        <div className="card-header text-white" style={{ background: '#bd7880' }}>
          <h5 className="mb-0">
            <FaCalendarAlt className="me-2" />
            Disabled Dates ({disabledDates.length})
          </h5>
        </div>
        <div className="card-body">
          {disabledDates.length === 0 ? (
            <div className="text-center py-5">
              <FaCalendarAlt size={48} className="text-muted mb-3" />
              <p className="text-muted">No disabled dates configured.</p>
              <p className="text-muted small">Add dates above to disable them for appointment booking.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Name/Description</th>
                    <th>Formatted Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {disabledDates.map((disabledDate) => (
                    <tr key={disabledDate.id}>
                      <td>
                        <strong>{disabledDate.date}</strong>
                      </td>
                      <td>{disabledDate.name || 'Holiday'}</td>
                      <td className="text-muted">{formatDate(disabledDate.date)}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteDate(disabledDate.id, disabledDate.date, disabledDate.name)}
                          disabled={deletingId === disabledDate.id}
                          title="Enable this date (allow appointments)"
                        >
                          {deletingId === disabledDate.id ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                              Removing...
                            </>
                          ) : (
                            <>
                              <FaTrash className="me-1" />
                              Enable Date
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HolidayManagement;

