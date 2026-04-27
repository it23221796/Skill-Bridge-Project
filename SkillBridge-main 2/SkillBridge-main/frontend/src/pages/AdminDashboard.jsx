import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icons';
import { useAuth } from '../utils/AuthContext';
import { authAPI } from '../utils/api';
import '../styles/AdminDashboard.css';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState('overview');
  const [adminForm, setAdminForm] = useState({
    name: '',
    email: '',
    password: '',
    notes: ''
  });
  const [adminFormError, setAdminFormError] = useState('');
  const [adminFormSuccess, setAdminFormSuccess] = useState('');
  const [isSubmittingAdmin, setIsSubmittingAdmin] = useState(false);

  const navItems = [
    { key: 'overview', label: 'Overview', icon: 'dashboard' },
    { key: 'create-course', label: 'Create Course', icon: 'sparkles' },
    { key: 'edit-course', label: 'Edit Course', icon: 'note' },
    { key: 'add-admin', label: 'Add Admin', icon: 'users' }
  ];

  const stats = [
    { label: 'Total Learners', value: '1,284', icon: 'users' },
    { label: 'Active Courses', value: '36', icon: 'library' },
    { label: 'Certificates Issued', value: '412', icon: 'certificate' },
    { label: 'Pending Reviews', value: '18', icon: 'note' }
  ];

  const managementItems = [
    {
      title: 'User Management',
      description: 'Review registrations, suspend access, and monitor account health.'
    },
    {
      title: 'Course Oversight',
      description: 'Track course performance, enrollment demand, and quality signals.'
    },
    {
      title: 'Platform Monitoring',
      description: 'Watch current activity, system usage, and support escalations.'
    }
  ];

  const recentAdmins = [
    'Approved 12 new learner accounts',
    'Published a new backend engineering track',
    'Reviewed certificate completion reports'
  ];

  const editableCourses = [
    'Modern React Foundations',
    'Node.js API Architecture',
    'Database Design Essentials'
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleAdminFieldChange = (event) => {
    const { name, value } = event.target;

    setAdminForm((currentValues) => ({
      ...currentValues,
      [name]: value
    }));
  };

  const handleAdminSubmit = async (event) => {
    event.preventDefault();
    setAdminFormError('');
    setAdminFormSuccess('');

    const trimmedName = adminForm.name.trim();
    const trimmedEmail = adminForm.email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@gmail\.com$/i;

    if (!trimmedName || !trimmedEmail || !adminForm.password.trim()) {
      setAdminFormError('Name, email, and password are required.');
      return;
    }

    if (!emailPattern.test(trimmedEmail)) {
      setAdminFormError('Use a valid Gmail address like admin@gmail.com.');
      return;
    }

    if (adminForm.password.length < 6) {
      setAdminFormError('Password must be at least 6 characters long.');
      return;
    }

    try {
      setIsSubmittingAdmin(true);

      const response = await authAPI.createAdmin({
        name: trimmedName,
        email: trimmedEmail,
        password: adminForm.password,
        notes: adminForm.notes.trim()
      });

      setAdminFormSuccess(response.data.message || 'Admin account created successfully.');
      setAdminForm({
        name: '',
        email: '',
        password: '',
        notes: ''
      });
    } catch (error) {
      setAdminFormError(
        error.response?.data?.message || 'Unable to create the admin account right now.'
      );
    } finally {
      setIsSubmittingAdmin(false);
    }
  };

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <Icon name="settings" size={20} />
          </div>
          <div>
            <p className="admin-brand-label">SkillBridge</p>
            <h1>Admin Console</h1>
          </div>
        </div>

        <div className="admin-sidebar-card">
          <p className="admin-sidebar-label">Signed in as</p>
          <h2>{user?.name || 'Administrator'}</h2>
          <p>{user?.email}</p>
        </div>

        <nav className="admin-nav">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={activeSection === item.key ? 'active' : ''}
              onClick={() => setActiveSection(item.key)}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <button className="admin-logout" type="button" onClick={handleLogout}>
          <Icon name="logout" size={16} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="admin-main">
        {activeSection === 'overview' && (
          <>
            <section className="admin-hero">
              <p className="admin-eyebrow">Administrator Workspace</p>
              <h2>Platform oversight at a glance.</h2>
              <p>
                This dashboard gives admins a quick view of learners, content health, certificates,
                and operational work that needs attention.
              </p>
            </section>

            <section className="admin-stats">
              {stats.map((item) => (
                <div className="admin-card" key={item.label}>
                  <div className="admin-card-icon">
                    <Icon name={item.icon} size={20} />
                  </div>
                  <p className="admin-card-label">{item.label}</p>
                  <h3>{item.value}</h3>
                </div>
              ))}
            </section>

            <section className="admin-grid">
              <div className="admin-panel">
                <p className="admin-panel-eyebrow">Management Areas</p>
                {managementItems.map((item) => (
                  <div className="admin-list-item" key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                ))}
              </div>

              <div className="admin-panel">
                <p className="admin-panel-eyebrow">Recent Actions</p>
                {recentAdmins.map((item) => (
                  <div className="admin-activity" key={item}>
                    <div className="admin-activity-icon">
                      <Icon name="check" size={16} />
                    </div>
                    <p>{item}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {activeSection === 'create-course' && (
          <section className="admin-panel admin-form-panel">
            <p className="admin-panel-eyebrow">Course Authoring</p>
            <h2 className="admin-section-title">Create Course</h2>
            <p className="admin-section-copy">
              Set up a new course outline, define the audience, and prepare it for publishing.
            </p>

            <form className="admin-course-form">
              <label htmlFor="course-title">Course Title</label>
              <input id="course-title" type="text" placeholder="Enter course title" />

              <label htmlFor="course-category">Category</label>
              <input id="course-category" type="text" placeholder="Frontend, Backend, Data..." />

              <label htmlFor="course-level">Difficulty Level</label>
              <select id="course-level" defaultValue="Intermediate">
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>

              <label htmlFor="course-description">Description</label>
              <textarea
                id="course-description"
                rows="5"
                placeholder="Write a short summary of the learning outcomes."
              />

              <button type="button" className="admin-action-button">
                Save Draft
              </button>
            </form>
          </section>
        )}

        {activeSection === 'edit-course' && (
          <section className="admin-panel admin-form-panel">
            <p className="admin-panel-eyebrow">Course Maintenance</p>
            <h2 className="admin-section-title">Edit Course</h2>
            <p className="admin-section-copy">
              Review existing courses and update their content, delivery, or publishing state.
            </p>

            <div className="admin-list-stack">
              {editableCourses.map((course) => (
                <div className="admin-edit-card" key={course}>
                  <div>
                    <h3>{course}</h3>
                    <p>Last updated 3 days ago by Curriculum Team</p>
                  </div>
                  <button type="button" className="admin-edit-button">
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeSection === 'add-admin' && (
          <section className="admin-panel admin-form-panel">
            <p className="admin-panel-eyebrow">Administrator Access</p>
            <h2 className="admin-section-title">Add Admin</h2>
            <p className="admin-section-copy">
              Create a new admin profile and assign platform access for management tasks.
            </p>

            <form className="admin-course-form" onSubmit={handleAdminSubmit}>
              <label htmlFor="admin-name">Full Name</label>
              <input
                id="admin-name"
                name="name"
                type="text"
                placeholder="Enter administrator name"
                value={adminForm.name}
                onChange={handleAdminFieldChange}
              />

              <label htmlFor="admin-email">Email Address</label>
              <input
                id="admin-email"
                name="email"
                type="email"
                placeholder="Enter administrator email"
                value={adminForm.email}
                onChange={handleAdminFieldChange}
              />

              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                name="password"
                type="password"
                placeholder="Enter a secure password"
                value={adminForm.password}
                onChange={handleAdminFieldChange}
              />

              <label htmlFor="admin-notes">Access Notes</label>
              <textarea
                id="admin-notes"
                name="notes"
                rows="5"
                placeholder="Add responsibilities, teams, or approval details."
                value={adminForm.notes}
                onChange={handleAdminFieldChange}
              />

              {adminFormError ? <p className="admin-form-message error">{adminFormError}</p> : null}
              {adminFormSuccess ? (
                <p className="admin-form-message success">{adminFormSuccess}</p>
              ) : null}

              <button type="submit" className="admin-action-button" disabled={isSubmittingAdmin}>
                {isSubmittingAdmin ? 'Adding Admin...' : 'Add Admin'}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
