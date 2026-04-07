import React from 'react';
import { FaExclamationTriangle, FaTimes } from 'react-icons/fa';

const ConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = "Confirm Action", 
  message = "Are you sure you want to proceed?", 
  confirmText = "Confirm", 
  cancelText = "Cancel",
  type = "warning", // warning, danger, info
  isLoading = false,
  userInfo = null
}) => {
  if (!isOpen) return null;

  const getTypeStyles = () => {
    switch (type) {
      case 'danger':
        return {
          headerBg: '#ffc4a3',
          iconColor: '#ffc4a3',
          confirmBg: '#ffc4a3',
          confirmHover: '#ffb894'
        };
      case 'warning':
        return {
          headerBg: 'linear-gradient(135deg, #ffa726 0%, #ff9800 100%)',
          iconColor: '#ffa726',
          confirmBg: 'linear-gradient(135deg, #ffa726 0%, #ff9800 100%)',
          confirmHover: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)'
        };
      case 'info':
        return {
          headerBg: 'linear-gradient(135deg, #42a5f5 0%, #2196f3 100%)',
          iconColor: '#42a5f5',
          confirmBg: 'linear-gradient(135deg, #42a5f5 0%, #2196f3 100%)',
          confirmHover: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)'
        };
      default:
        return {
          headerBg: 'linear-gradient(135deg, #ffa726 0%, #ff9800 100%)',
          iconColor: '#ffa726',
          confirmBg: 'linear-gradient(135deg, #ffa726 0%, #ff9800 100%)',
          confirmHover: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)'
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <>
      {/* Backdrop */}
      <div 
        className="modal show d-block" 
        tabIndex="-1" 
        style={{ 
          backgroundColor: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)',
          zIndex: 1050
        }}
        onClick={onClose}
      >
        <div 
          className="modal-dialog modal-dialog-centered" 
          style={{ 
            maxWidth: '500px',
            animation: 'modalSlideIn 0.3s ease-out'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div 
            className="modal-content border-0 shadow-lg" 
            style={{
              borderRadius: '20px',
              overflow: 'hidden',
              background: 'white'
            }}
          >
            {/* Header */}
            <div 
              className="modal-header border-0 p-4" 
              style={{
                background: styles.headerBg,
                color: 'white'
              }}
            >
              <div className="d-flex align-items-center w-100">
                <div 
                  className="me-3 p-3 rounded-circle d-flex align-items-center justify-content-center"
                  style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <FaExclamationTriangle size={24} />
                </div>
                <div className="flex-grow-1">
                  <h5 className="modal-title mb-1 fw-bold">{title}</h5>
                  <small className="opacity-75">This action cannot be undone</small>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={onClose}
                  disabled={isLoading}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.5rem',
                    opacity: 0.8
                  }}
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="modal-body p-4" style={{ background: '#f8f9fa' }}>
              {/* User Info Card */}
              {userInfo && (
                <div 
                  className="mb-4 p-3 rounded-3" 
                  style={{
                    background: 'linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%)',
                    border: '1px solid rgba(66, 165, 245, 0.2)'
                  }}
                >
                  <div className="d-flex align-items-center">
                    <div 
                      className="me-3 p-2 rounded-circle d-flex align-items-center justify-content-center"
                      style={{
                        background: 'linear-gradient(135deg, #42a5f5 0%, #2196f3 100%)',
                        color: 'white',
                        minWidth: '40px',
                        height: '40px'
                      }}
                    >
                      <FaExclamationTriangle size={16} />
                    </div>
                    <div>
                      <h6 className="mb-1 fw-bold text-dark">{userInfo.name}</h6>
                      <small className="text-muted">{userInfo.email}</small>
                    </div>
                  </div>
                </div>
              )}

              {/* Message */}
              <div className="text-center">
                <p className="mb-0 text-dark" style={{ fontSize: '1.1rem', lineHeight: '1.6' }}>
                  {message}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div 
              className="modal-footer border-0 p-4" 
              style={{
                background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)'
              }}
            >
              <div className="d-flex gap-3 w-100">
                <button
                  type="button"
                  className="btn flex-grow-1"
                  onClick={onClose}
                  disabled={isLoading}
                  style={{
                    background: 'white',
                    border: '2px solid #dee2e6',
                    color: '#6c757d',
                    borderRadius: '12px',
                    padding: '12px 24px',
                    fontWeight: '600',
                    transition: 'all 0.3s ease',
                    fontSize: '1rem'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = '#adb5bd';
                    e.target.style.color = '#495057';
                    e.target.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = '#dee2e6';
                    e.target.style.color = '#6c757d';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  {cancelText}
                </button>
                <button
                  type="button"
                  className="btn flex-grow-1 text-white"
                  onClick={onConfirm}
                  disabled={isLoading}
                  style={{
                    background: styles.confirmBg,
                    border: 'none',
                    borderRadius: '12px',
                    padding: '12px 24px',
                    fontWeight: '600',
                    transition: 'all 0.3s ease',
                    fontSize: '1rem',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                  onMouseEnter={(e) => {
                    if (!isLoading) {
                      e.target.style.background = styles.confirmHover;
                      e.target.style.transform = 'translateY(-1px)';
                      e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.2)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isLoading) {
                      e.target.style.background = styles.confirmBg;
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = 'none';
                    }
                  }}
                >
                  {isLoading ? (
                    <div className="d-flex align-items-center justify-content-center">
                      <div 
                        className="spinner-border spinner-border-sm me-2" 
                        role="status"
                        style={{ width: '16px', height: '16px' }}
                      >
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      Deleting...
                    </div>
                  ) : (
                    confirmText
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Styles */}
      <style jsx>{`
        @keyframes modalSlideIn {
          from { 
            opacity: 0; 
            transform: translateY(-50px) scale(0.9); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0) scale(1); 
          }
        }
        
        .modal-dialog {
          animation: modalSlideIn 0.3s ease-out;
        }
        
        @media (max-width: 576px) {
          .modal-dialog {
            margin: 1rem !important;
            max-width: calc(100% - 2rem) !important;
          }
          
          .modal-body {
            padding: 1.5rem !important;
          }
          
          .modal-footer {
            padding: 1.5rem !important;
          }
          
          .btn {
            font-size: 0.9rem !important;
            padding: 10px 20px !important;
          }
        }
      `}</style>
    </>
  );
};

export default ConfirmationModal;
