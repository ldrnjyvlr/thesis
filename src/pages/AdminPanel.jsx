// pages/AdminPanel.jsx - Redesigned Admin Dashboard with #bd7880 color scheme
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';
import { 
  FaUserMd, 
  FaChartLine, 
  FaCalendarAlt, 
  FaShieldAlt,
  FaUsers,
  FaArrowRight,
  FaCog,
  FaClipboardList,
  FaDatabase,
  FaChartBar,
  FaChartPie,
  FaCalendarCheck
} from 'react-icons/fa';
import { useAuditLogger } from '../utils/auditLogger';
import { Doughnut, Bar } from 'react-chartjs-2';
import { Chart, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import '../styles/AdminPanel.css';

Chart.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const AdminPanel = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalPsychometricians: 0,
    totalPsychologists: 0,
    recentTests: [],
    recentPatients: []
  });

  const { logPageView } = useAuditLogger();

  useEffect(() => {
    logPageView('Admin Panel', {
      user_role: 'admin',
      accessed_sections: ['dashboard', 'stats', 'recent_data']
    });

    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      const [patientsCount, psychometriciansCount, psychologistsCount] = await Promise.all([
        supabase.from('personal_info').select('id', { count: 'exact', head: true }),
        supabase.from('user_roles').select('id', { count: 'exact', head: true }).eq('role', 'psychometrician'),
        supabase.from('user_roles').select('id', { count: 'exact', head: true }).eq('role', 'psychologist')
      ]);
      
      const { data: recentPatientsData } = await supabase
        .from('personal_info')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
      
      const { data: recentTestsData } = await supabase
        .from('psychological_tests')
        .select(`
          id, created_at,
          patient:patient_id (name),
          psychometrician:psychometrician_id (full_name)
        `)
        .order('created_at', { ascending: false })
        .limit(5);
      
      setStats({
        totalPatients: patientsCount.count || 0,
        totalPsychometricians: psychometriciansCount.count || 0,
        totalPsychologists: psychologistsCount.count || 0,
        recentPatients: recentPatientsData || [],
        recentTests: recentTestsData || []
      });
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-loader-wrapper">
        <div className="admin-loader">
          <div className="loader-spinner"></div>
          <p>Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  // Chart data with #bd7880 color scheme
  const primaryColor = '#bd7880';
  const secondaryColor = '#a86b73';
  const tertiaryColor = '#d48a94';
  const lightColor = '#e8c4c9';
  const darkColor = '#8d5a62';

  const doughnutData = {
    labels: ['Patients', 'Psychometricians', 'Psychologists'],
    datasets: [{
      data: [
        stats.totalPatients,
        stats.totalPsychometricians,
        stats.totalPsychologists
      ],
      backgroundColor: [
        primaryColor,
        secondaryColor,
        tertiaryColor
      ],
      borderColor: '#ffffff',
      borderWidth: 4,
      hoverOffset: 10
    }]
  };

  const barData = {
    labels: ['Patients', 'Psychometricians', 'Psychologists'],
    datasets: [{
      label: 'Count',
      data: [
        stats.totalPatients,
        stats.totalPsychometricians,
        stats.totalPsychologists
      ],
      backgroundColor: [
        primaryColor,
        secondaryColor,
        tertiaryColor
      ],
      borderRadius: 8,
      borderSkipped: false
    }]
  };

  return (
    <div className="admin-dashboard-wrapper">
      {/* Top Banner Section */}
      <div className="admin-banner">
        <div className="banner-content">
          <div className="banner-text">
            <h1 className="banner-title">Administration Center</h1>
            <p className="banner-subtitle">Comprehensive system management and oversight</p>
          </div>
          <div className="banner-actions">
            <Link to="/audit-logs" className="banner-action-btn">
              <FaShieldAlt />
              <span>Audit Logs</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Dashboard Content */}
      <div className="admin-dashboard-content">
        {/* Left Column - Quick Stats */}
        <div className="dashboard-left-column">
          {/* Key Metrics Cards */}
          <div className="metrics-section">
            <h2 className="section-title">Key Metrics</h2>
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-icon-wrapper">
                  <FaUsers className="metric-icon" />
                </div>
                <div className="metric-info">
                  <div className="metric-value">{stats.totalPatients}</div>
                  <div className="metric-label">Total Patients</div>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-icon-wrapper">
                  <FaUserMd className="metric-icon" />
                </div>
                <div className="metric-info">
                  <div className="metric-value">{stats.totalPsychometricians}</div>
                  <div className="metric-label">Psychometricians</div>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-icon-wrapper">
                  <FaUserMd className="metric-icon" />
                </div>
                <div className="metric-info">
                  <div className="metric-value">{stats.totalPsychologists}</div>
                  <div className="metric-label">Psychologists</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="quick-actions-section">
            <h2 className="section-title">Quick Actions</h2>
            <div className="actions-list">
              <Link to="/psychometricians" className="action-item">
                <div className="action-icon">
                  <FaUsers />
                </div>
                <div className="action-content">
                  <span className="action-title">Manage Psychometricians</span>
                  <span className="action-desc">View and manage staff</span>
                </div>
                <FaArrowRight className="action-arrow" />
              </Link>

              <Link to="/psychologists" className="action-item">
                <div className="action-icon">
                  <FaUserMd />
                </div>
                <div className="action-content">
                  <span className="action-title">Manage Psychologists</span>
                  <span className="action-desc">View and manage staff</span>
                </div>
                <FaArrowRight className="action-arrow" />
              </Link>

              <Link to="/appointment-management" className="action-item">
                <div className="action-icon">
                  <FaCalendarAlt />
                </div>
                <div className="action-content">
                  <span className="action-title">Appointment Management</span>
                  <span className="action-desc">Schedule and manage appointments</span>
                </div>
                <FaArrowRight className="action-arrow" />
              </Link>

              <Link to="/audit-logs" className="action-item">
                <div className="action-icon">
                  <FaShieldAlt />
                </div>
                <div className="action-content">
                  <span className="action-title">Audit Logs</span>
                  <span className="action-desc">Monitor system activities</span>
                </div>
                <FaArrowRight className="action-arrow" />
              </Link>

              <Link to="/holiday-management" className="action-item">
                <div className="action-icon">
                  <FaCalendarCheck />
                </div>
                <div className="action-content">
                  <span className="action-title">Date Management</span>
                  <span className="action-desc">Manage holidays and disabled dates</span>
                </div>
                <FaArrowRight className="action-arrow" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column - Charts and Analytics */}
        <div className="dashboard-right-column">
          {/* Distribution Chart */}
          <div className="chart-card">
            <div className="chart-header">
              <div className="chart-header-left">
                <FaChartPie className="chart-header-icon" />
                <div>
                  <h3 className="chart-title">User Distribution</h3>
                  <p className="chart-subtitle">System overview</p>
                </div>
              </div>
            </div>
            <div className="chart-body">
              <div className="doughnut-chart-container">
                <Doughnut
                  data={doughnutData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                      legend: { 
                        display: false 
                      },
                      tooltip: { 
                        enabled: true,
                        backgroundColor: 'rgba(0, 0, 0, 0.85)',
                        padding: 12,
                        cornerRadius: 8,
                        titleFont: { size: 14, weight: '600' },
                        bodyFont: { size: 13 }
                      }
                    },
                    cutout: '65%'
                  }}
                />
              </div>
              <div className="chart-legend-container">
                <div className="legend-row">
                  <div className="legend-dot" style={{ backgroundColor: primaryColor }}></div>
                  <span className="legend-text">Patients: {stats.totalPatients}</span>
                </div>
                <div className="legend-row">
                  <div className="legend-dot" style={{ backgroundColor: secondaryColor }}></div>
                  <span className="legend-text">Psychometricians: {stats.totalPsychometricians}</span>
                </div>
                <div className="legend-row">
                  <div className="legend-dot" style={{ backgroundColor: tertiaryColor }}></div>
                  <span className="legend-text">Psychologists: {stats.totalPsychologists}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="chart-card">
            <div className="chart-header">
              <div className="chart-header-left">
                <FaChartBar className="chart-header-icon" />
                <div>
                  <h3 className="chart-title">Statistics Overview</h3>
                  <p className="chart-subtitle">Comparative analysis</p>
                </div>
              </div>
            </div>
            <div className="chart-body">
              <div className="bar-chart-container">
                <Bar
                  data={barData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                      legend: { 
                        display: false 
                      },
                      tooltip: { 
                        enabled: true,
                        backgroundColor: 'rgba(0, 0, 0, 0.85)',
                        padding: 12,
                        cornerRadius: 8
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        grid: {
                          color: 'rgba(0, 0, 0, 0.05)'
                        },
                        ticks: {
                          stepSize: 1
                        }
                      },
                      x: {
                        grid: {
                          display: false
                        }
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
