import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icons';
import { authAPI } from '../utils/api';
import { useAuth } from '../utils/AuthContext';
import '../styles/Dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout, updateUser, isFreshRegistration } = useAuth();
  const [activeMenu, setActiveMenu] = useState('overview');
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    dateOfBirth: '',
    gender: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [settingsErrors, setSettingsErrors] = useState({});
  const [settingsStatus, setSettingsStatus] = useState({
    type: '',
    message: ''
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isDeletingProfile, setIsDeletingProfile] = useState(false);
  const [isProfilePanelOpen, setIsProfilePanelOpen] = useState(false);
  const [isProfilePanelLoading, setIsProfilePanelLoading] = useState(false);
  const profilePanelRef = useRef(null);

  const menuItems = [
    { key: 'overview', label: 'Overview', icon: 'dashboard' },
    { key: 'courses', label: 'My Courses', icon: 'library' },
    { key: 'progress', label: 'Progress', icon: 'progress' },
    { key: 'certificates', label: 'Certificates', icon: 'certificate' },
    { key: 'settings', label: 'Settings', icon: 'settings' }
  ];

  const overviewCards = isFreshRegistration
    ? [
        {
          title: 'Courses Enrolled',
          value: '0',
          description: 'No courses added yet',
          icon: 'library'
        },
        {
          title: 'Learning Hours',
          value: '0h',
          description: 'Start a course to build momentum',
          icon: 'clock'
        },
        {
          title: 'Completion Rate',
          value: '0%',
          description: 'Progress will appear once learning begins',
          icon: 'target'
        },
        {
          title: 'Certificates',
          value: '0',
          description: 'Certificates will unlock after completion',
          icon: 'award'
        }
      ]
    : [
    {
      title: 'Courses Enrolled',
      value: '8',
      description: 'Active courses in progress',
      icon: 'library'
    },
    {
      title: 'Learning Hours',
      value: '156',
      description: 'Total hours completed',
      icon: 'clock'
    },
    {
      title: 'Completion Rate',
      value: '72%',
      description: 'Average across all courses',
      icon: 'target'
    },
    {
      title: 'Certificates',
      value: '5',
      description: 'Earned certifications',
      icon: 'award'
    }
      ];

  const activityItems = isFreshRegistration
    ? []
    : [
    {
      title: 'Completed Module: React Basics',
      time: '2 hours ago',
      icon: 'check'
    },
    {
      title: 'Quiz Submitted: JavaScript Fundamentals',
      time: '4 hours ago',
      icon: 'note'
    },
    {
      title: 'Certificate Earned: Web Development Basics',
      time: '1 day ago',
      icon: 'award'
    },
    {
      title: 'Instructor replied to your question',
      time: '2 days ago',
      icon: 'message'
    }
      ];

  const courseItems = isFreshRegistration
    ? []
    : [
    {
      title: 'Modern React Foundations',
      category: 'Frontend Engineering',
      lessons: '12 lessons',
      duration: '18 hours',
      status: 'In Progress'
    },
    {
      title: 'Node.js API Architecture',
      category: 'Backend Engineering',
      lessons: '9 lessons',
      duration: '14 hours',
      status: 'Starts Tomorrow'
    },
    {
      title: 'Database Design Essentials',
      category: 'Data Systems',
      lessons: '7 lessons',
      duration: '10 hours',
      status: 'Completed'
    }
      ];

  const progressItems = isFreshRegistration
    ? []
    : [
    {
      skill: 'JavaScript Mastery',
      percent: 78,
      detail: 'Advanced concepts and async patterns'
    },
    {
      skill: 'MongoDB Fundamentals',
      percent: 64,
      detail: 'Schema planning, indexes, and aggregation'
    },
    {
      skill: 'System Design Basics',
      percent: 51,
      detail: 'Scalability, APIs, and service boundaries'
    }
      ];

  const certificateItems = isFreshRegistration
    ? []
    : [
    {
      title: 'Responsive Web Design',
      issuer: 'SkillBridge Academy',
      issuedOn: 'Issued Feb 12, 2026'
    },
    {
      title: 'Backend Development Basics',
      issuer: 'SkillBridge Academy',
      issuedOn: 'Issued Jan 28, 2026'
    },
    {
      title: 'Git Collaboration Essentials',
      issuer: 'SkillBridge Academy',
      issuedOn: 'Issued Dec 14, 2025'
    }
      ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    setProfileForm({
      name: user?.name || user?.fullName || '',
      email: user?.email || '',
      dateOfBirth: user?.dateOfBirth || '',
      gender: user?.gender || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  }, [user]);

  useEffect(() => {
    syncProfileFromServer();
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profilePanelRef.current && !profilePanelRef.current.contains(event.target)) {
        setIsProfilePanelOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const handleProfileFieldChange = (event) => {
    const { name, value } = event.target;

    setSettingsErrors((current) => ({
      ...current,
      [name]: ''
    }));

    setProfileForm((current) => ({
      ...current,
      [name]: value
    }));
  };

  const syncProfileFromServer = async () => {
    try {
      const response = await authAPI.getProfile();
      updateUser(response.data.user);
      return response.data.user;
    } catch (error) {
      return null;
    }
  };

  const validateSettingsForm = () => {
    const errors = {};
    const trimmedName = profileForm.name.trim();
    const trimmedEmail = profileForm.email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const wantsPasswordChange = Boolean(
      profileForm.currentPassword || profileForm.newPassword || profileForm.confirmPassword
    );

    if (!trimmedName) {
      errors.name = 'Name is required';
    }

    if (!trimmedEmail) {
      errors.email = 'Email is required';
    } else if (!emailPattern.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address';
    }

    if (wantsPasswordChange) {
      if (!profileForm.currentPassword) {
        errors.currentPassword = 'Current password is required';
      }

      if (!profileForm.newPassword) {
        errors.newPassword = 'New password is required';
      } else if (profileForm.newPassword.length < 6) {
        errors.newPassword = 'New password must be at least 6 characters';
      }

      if (!profileForm.confirmPassword) {
        errors.confirmPassword = 'Please confirm the new password';
      } else if (profileForm.newPassword !== profileForm.confirmPassword) {
        errors.confirmPassword = 'New passwords do not match';
      }
    }

    return errors;
  };

  const handleProfileUpdate = async (event) => {
    event.preventDefault();
    setSettingsStatus({ type: '', message: '' });
    const validationErrors = validateSettingsForm();
    setSettingsErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSavingProfile(true);

    try {
      const payload = {
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        dateOfBirth: profileForm.dateOfBirth,
        gender: profileForm.gender,
        ...(profileForm.currentPassword || profileForm.newPassword || profileForm.confirmPassword
          ? {
              currentPassword: profileForm.currentPassword,
              newPassword: profileForm.newPassword,
              confirmPassword: profileForm.confirmPassword
            }
          : {})
      };

      const response = await authAPI.updateProfile(payload);
      const latestUser = (await syncProfileFromServer()) || response.data.user;
      updateUser(latestUser);
      setProfileForm((current) => ({
        ...current,
        name: latestUser.name || latestUser.fullName || '',
        email: latestUser.email || '',
        dateOfBirth: latestUser.dateOfBirth || '',
        gender: latestUser.gender || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
      setSettingsStatus({
        type: 'success',
        message: response.data.message
      });
    } catch (error) {
      setSettingsStatus({
        type: 'error',
        message: error.response?.data?.message || 'Failed to update profile.'
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleDeleteProfile = async () => {
    const confirmed = window.confirm(
      'This will permanently delete your profile. Do you want to continue?'
    );

    if (!confirmed) {
      return;
    }

    setSettingsStatus({ type: '', message: '' });
    setIsDeletingProfile(true);

    try {
      const response = await authAPI.deleteProfile();
      logout();
      navigate('/register');
      window.alert(response.data.message);
    } catch (error) {
      setSettingsStatus({
        type: 'error',
        message: error.response?.data?.message || 'Failed to delete profile.'
      });
    } finally {
      setIsDeletingProfile(false);
    }
  };

  const getUserInitial = () => {
    return (user?.name || user?.fullName || 'U').charAt(0).toUpperCase();
  };

  const formatProfileValue = (value, fallback = 'Not added yet') => value || fallback;

  const profileDetailItems = [
    {
      label: 'Name',
      value: formatProfileValue(user?.name || user?.fullName),
      icon: 'user'
    },
    {
      label: 'Email',
      value: formatProfileValue(user?.email),
      icon: 'mail'
    },
    {
      label: 'Specialization',
      value: formatProfileValue(user?.specialization),
      icon: 'target'
    },
    {
      label: 'Date of Birth',
      value: formatProfileValue(user?.dateOfBirth),
      icon: 'clock'
    },
    {
      label: 'Gender',
      value: user?.gender ? user.gender.replaceAll('_', ' ') : 'Not added yet',
      icon: 'users'
    }
  ];

  const renderUserAvatar = (className) => <div className={className}>{getUserInitial()}</div>;

  const handleProfilePanelToggle = async () => {
    const nextOpenState = !isProfilePanelOpen;
    setIsProfilePanelOpen(nextOpenState);

    if (!nextOpenState) {
      return;
    }

    setIsProfilePanelLoading(true);
    await syncProfileFromServer();
    setIsProfilePanelLoading(false);
  };

  const renderEmptyState = (title, description, buttonLabel, destination) => (
    <div className="card empty-state-card">
      <div className="card-icon">
        <Icon name="sparkles" size={20} />
      </div>
      <h3 className="panel-title">{title}</h3>
      <p className="panel-copy">{description}</p>
      <button
        type="button"
        className="empty-state-button"
        onClick={() => navigate(destination)}
      >
        {buttonLabel}
      </button>
    </div>
  );

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <Icon name="book" size={20} />
          </div>
          <h1>SkillBridge</h1>
        </div>
        <ul className="sidebar-menu">
          {menuItems.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                className={activeMenu === item.key ? 'active' : ''}
                onClick={() => setActiveMenu(item.key)}
              >
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="main-content">
        <div className="top-bar">
          <div>
            <p className="eyebrow">Learning Dashboard</p>
            <h2>Welcome, {user?.name || user?.fullName || 'Learner'}!</h2>
          </div>
          <div className="user-menu" ref={profilePanelRef}>
            <button
              type="button"
              className="profile-trigger"
              onClick={handleProfilePanelToggle}
              aria-expanded={isProfilePanelOpen}
              aria-label="Open student profile details"
            >
              {renderUserAvatar('user-avatar')}
              <span className="profile-trigger-name">{user?.name || user?.fullName || 'Learner'}</span>
            </button>
            <button className="logout-button" onClick={handleLogout}>
              <Icon name="logout" size={16} />
              <span>Logout</span>
            </button>

            {isProfilePanelOpen && (
              <div className="profile-panel">
                <div className="profile-panel-header">
                  {renderUserAvatar('profile-panel-avatar')}
                  <div>
                    <p className="profile-panel-eyebrow">Student Profile</p>
                    <h3>{user?.name || user?.fullName || 'Learner'}</h3>
                  </div>
                </div>

                <div className="profile-panel-grid">
                  {isProfilePanelLoading ? (
                    <div className="profile-panel-loading">Refreshing profile details...</div>
                  ) : (
                    profileDetailItems.map((item) => (
                      <div className="profile-panel-item" key={item.label}>
                        <div className="profile-panel-item-icon">
                          <Icon name={item.icon} size={16} />
                        </div>
                        <div>
                          <p>{item.label}</p>
                          <h4>{item.value}</h4>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="profile-panel-actions">
                  <button
                    type="button"
                    className="profile-panel-button"
                    onClick={() => {
                      setActiveMenu('settings');
                      setIsProfilePanelOpen(false);
                    }}
                  >
                    Edit Profile
                  </button>
                  <button
                    type="button"
                    className="profile-panel-button profile-panel-button-secondary"
                    onClick={() => {
                      navigate('/student-profile');
                      setIsProfilePanelOpen(false);
                    }}
                  >
                    View Profile
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {activeMenu === 'overview' && (
          <>
            <div className="dashboard-grid">
              {overviewCards.map((card) => (
                <div className="card" key={card.title}>
                  <div className="card-icon">
                    <Icon name={card.icon} size={20} />
                  </div>
                  <div className="card-title">{card.title}</div>
                  <div className="card-value">{card.value}</div>
                  <div className="card-description">{card.description}</div>
                </div>
              ))}
            </div>

            <div className="recent-activity">
              <h3>Recent Activity</h3>
              {activityItems.length > 0 ? (
                activityItems.map((item) => (
                  <div className="activity-item" key={item.title}>
                    <div className="activity-icon">
                      <Icon name={item.icon} size={18} />
                    </div>
                    <div className="activity-content">
                      <h4>{item.title}</h4>
                      <p>{item.time}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-inline-state">
                  <p>No activity yet. Your learning history will appear here after you start exploring.</p>
                  <button
                    type="button"
                    className="empty-state-button empty-state-button-secondary"
                    onClick={() => navigate('/home#courses')}
                  >
                    Explore Courses
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {activeMenu === 'courses' && (
          <div className="stack-section">
            <div className="card">
              <h3 className="panel-title">My Courses</h3>
              <p className="panel-copy">
                A quick snapshot of your active learning schedule and recently completed work.
              </p>
            </div>

            {courseItems.length > 0 ? (
              <div className="dashboard-grid content-grid">
                {courseItems.map((course) => (
                  <div className="card content-card" key={course.title}>
                    <div className="card-icon">
                      <Icon name="library" size={20} />
                    </div>
                    <div className="content-meta">{course.category}</div>
                    <h3 className="content-title">{course.title}</h3>
                    <div className="content-row">
                      <span>{course.lessons}</span>
                      <span>{course.duration}</span>
                    </div>
                    <div className="content-badge">{course.status}</div>
                  </div>
                ))}
              </div>
            ) : (
              renderEmptyState(
                'No Courses Yet',
                'You have not enrolled in any courses yet. Explore the platform and add your first learning path.',
                'Explore Courses',
                '/home#courses'
              )
            )}
          </div>
        )}

        {activeMenu === 'progress' && (
          <div className="stack-section">
            <div className="card">
              <h3 className="panel-title">Progress Tracking</h3>
              <p className="panel-copy">
                Track how far you have moved through your current learning goals.
              </p>
            </div>

            {progressItems.length > 0 ? (
              <div className="card progress-card">
                {progressItems.map((item) => (
                  <div className="progress-item" key={item.skill}>
                    <div className="progress-header">
                      <div>
                        <h3 className="content-title">{item.skill}</h3>
                        <p className="progress-copy">{item.detail}</p>
                      </div>
                      <span className="progress-value">{item.percent}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${item.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              renderEmptyState(
                'No Progress Yet',
                'Your progress will appear here after you begin a course and complete lessons.',
                'Start Exploring',
                '/home#courses'
              )
            )}
          </div>
        )}

        {activeMenu === 'certificates' && (
          <div className="stack-section">
            <div className="card">
              <h3 className="panel-title">Certificates</h3>
              <p className="panel-copy">
                Your recent certifications and verified achievements are listed here.
              </p>
            </div>

            {certificateItems.length > 0 ? (
              <div className="dashboard-grid content-grid">
                {certificateItems.map((certificate) => (
                  <div className="card content-card" key={certificate.title}>
                    <div className="card-icon">
                      <Icon name="certificate" size={20} />
                    </div>
                    <div className="content-meta">{certificate.issuer}</div>
                    <h3 className="content-title">{certificate.title}</h3>
                    <p className="progress-copy">{certificate.issuedOn}</p>
                    <div className="content-badge">Verified</div>
                  </div>
                ))}
              </div>
            ) : (
              renderEmptyState(
                'No Certificates Yet',
                'Certificates will appear here after you complete eligible courses and assessments.',
                'Browse Courses',
                '/home#courses'
              )
            )}
          </div>
        )}

        {activeMenu === 'settings' && (
          <div className="settings-layout">
            <div className="card settings-card">
              <div className="settings-section-header">
                <div className="card-icon">
                  <Icon name="user" size={20} />
                </div>
                <div>
                  <h3 className="panel-title">Update Profile</h3>
                  <p className="panel-copy">
                    Keep your account information up to date. Leave the password field empty if
                    you do not want to change it.
                  </p>
                </div>
              </div>

              {settingsStatus.message && (
                <div className={`settings-message ${settingsStatus.type}`}>
                  {settingsStatus.message}
                </div>
              )}

              <form className="settings-form" onSubmit={handleProfileUpdate}>
                <label className="settings-label" htmlFor="settings-name">
                  Name
                </label>
                <input
                  className="settings-input"
                  id="settings-name"
                  name="name"
                  type="text"
                  value={profileForm.name}
                  onChange={handleProfileFieldChange}
                  placeholder="Enter your name"
                  required
                />
                {settingsErrors.name && <p className="settings-field-error">{settingsErrors.name}</p>}

                <label className="settings-label" htmlFor="settings-email">
                  Email
                </label>
                <input
                  className="settings-input"
                  id="settings-email"
                  name="email"
                  type="email"
                  value={profileForm.email}
                  onChange={handleProfileFieldChange}
                  placeholder="Enter your email"
                  required
                />
                {settingsErrors.email && <p className="settings-field-error">{settingsErrors.email}</p>}

                <label className="settings-label" htmlFor="settings-dob">
                  Date of Birth
                </label>
                <input
                  className="settings-input"
                  id="settings-dob"
                  name="dateOfBirth"
                  type="date"
                  value={profileForm.dateOfBirth}
                  onChange={handleProfileFieldChange}
                />

                <label className="settings-label" htmlFor="settings-gender">
                  Gender
                </label>
                <select
                  className="settings-input settings-select"
                  id="settings-gender"
                  name="gender"
                  value={profileForm.gender}
                  onChange={handleProfileFieldChange}
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>

                <label className="settings-label" htmlFor="settings-current-password">
                  Current Password
                </label>
                <input
                  className="settings-input"
                  id="settings-current-password"
                  name="currentPassword"
                  type="password"
                  value={profileForm.currentPassword}
                  onChange={handleProfileFieldChange}
                  placeholder="Enter your current password"
                />
                {settingsErrors.currentPassword && (
                  <p className="settings-field-error">{settingsErrors.currentPassword}</p>
                )}

                <label className="settings-label" htmlFor="settings-new-password">
                  New Password
                </label>
                <input
                  className="settings-input"
                  id="settings-new-password"
                  name="newPassword"
                  type="password"
                  value={profileForm.newPassword}
                  onChange={handleProfileFieldChange}
                  placeholder="Enter your new password"
                />
                {settingsErrors.newPassword && (
                  <p className="settings-field-error">{settingsErrors.newPassword}</p>
                )}

                <label className="settings-label" htmlFor="settings-confirm-password">
                  Confirm Password
                </label>
                <input
                  className="settings-input"
                  id="settings-confirm-password"
                  name="confirmPassword"
                  type="password"
                  value={profileForm.confirmPassword}
                  onChange={handleProfileFieldChange}
                  placeholder="Confirm your new password"
                />
                {settingsErrors.confirmPassword && (
                  <p className="settings-field-error">{settingsErrors.confirmPassword}</p>
                )}

                <button className="settings-primary-button" type="submit" disabled={isSavingProfile}>
                  {isSavingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>

            <div className="card settings-card danger-card">
              <div className="settings-section-header">
                <div className="card-icon danger-icon">
                  <Icon name="close" size={20} />
                </div>
                <div>
                  <h3 className="panel-title">Delete Profile</h3>
                  <p className="panel-copy">
                    This action permanently removes your account and cannot be undone.
                  </p>
                </div>
              </div>

              <button
                className="settings-danger-button"
                type="button"
                onClick={handleDeleteProfile}
                disabled={isDeletingProfile}
              >
                {isDeletingProfile ? 'Deleting...' : 'Delete Profile'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
