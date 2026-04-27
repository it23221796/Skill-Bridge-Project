import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icons';
import { authAPI } from '../utils/api';
import { useAuth } from '../utils/AuthContext';
import '../styles/StudentProfile.css';

export default function StudentProfile() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();
  const displayName = user?.name || user?.fullName || 'Not available';

  useEffect(() => {
    const syncProfile = async () => {
      try {
        const response = await authAPI.getProfile();
        updateUser(response.data.user);
      } catch (error) {
        // Keep the currently stored user if the refresh fails.
      }
    };

    syncProfile();
  }, []);

  const profileItems = [
    {
      label: 'Full Name',
      value: displayName,
      icon: 'user'
    },
    {
      label: 'Email Address',
      value: user?.email || 'Not available',
      icon: 'mail'
    },
    {
      label: 'Specialization',
      value: user?.specialization || 'To be updated',
      icon: 'target'
    },
    {
      label: 'Date of Birth',
      value: user?.dateOfBirth || 'Not added yet',
      icon: 'clock'
    },
    {
      label: 'Gender',
      value: user?.gender ? user.gender.replaceAll('_', ' ') : 'Not added yet',
      icon: 'users'
    },
    {
      label: 'Account Type',
      value: 'Student',
      icon: 'award'
    }
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="student-profile-page">
      <div className="student-profile-shell">
        <section className="student-hero">
          <div className="student-brand">
            <div className="student-brand-icon">
              <Icon name="book" size={20} />
            </div>
            <span>SkillBridge</span>
          </div>

          <p className="student-eyebrow">Student Profile</p>
          <h1>Your account is ready.</h1>
          <p className="student-copy">
            Registration was successful. Review your student profile and continue to your
            learning dashboard whenever you are ready.
          </p>

          <div className="student-actions">
            <button type="button" className="student-primary" onClick={() => navigate('/dashboard')}>
              Go to dashboard
            </button>
            <button type="button" className="student-secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </section>

        <section className="student-card">
          <div className="student-card-header">
            <div>
              <p className="student-card-eyebrow">Profile Summary</p>
              <h2>{displayName !== 'Not available' ? displayName : 'Student profile'}</h2>
            </div>
            <div className="student-avatar">
              {(displayName !== 'Not available' ? displayName : 'S').charAt(0).toUpperCase()}
            </div>
          </div>

          <div className="student-grid">
            {profileItems.map((item) => (
              <div className="student-detail" key={item.label}>
                <div className="student-detail-icon">
                  <Icon name={item.icon} size={18} />
                </div>
                <div>
                  <p className="student-detail-label">{item.label}</p>
                  <h3>{item.value}</h3>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
