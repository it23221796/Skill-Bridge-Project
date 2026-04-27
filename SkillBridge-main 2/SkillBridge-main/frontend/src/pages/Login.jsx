import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Icon from '../components/Icons';
import { useAuth } from '../utils/AuthContext';
import { authAPI } from '../utils/api';
import '../styles/Auth.css';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    setFieldErrors(prev => ({
      ...prev,
      [name]: ''
    }));
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!emailPattern.test(formData.email.trim())) {
      errors.email = 'Enter a valid email address';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validationErrors = validateForm();
    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.login({
        email: formData.email.trim(),
        password: formData.password
      });
      const { token, user } = response.data;
      login(user, token);
      navigate(user?.role === 'admin' ? '/admin-dashboard' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-left">
        <Link to="/home" className="brand-mark">
          <div className="brand-mark-icon">
            <Icon name="book" size={22} />
          </div>
          <span>SkillBridge</span>
        </Link>
        <p className="auth-eyebrow">Student Access</p>
        <h1>Continue your learning journey with a calmer, more focused workspace.</h1>
        <p>Log in to pick up where you left off, review progress, and manage everything from one place.</p>
        <div className="auth-features">
          <div className="feature">
            <div className="feature-icon">
              <Icon name="book" size={22} />
            </div>
            <p>Curated learning paths</p>
          </div>
          <div className="feature">
            <div className="feature-icon">
              <Icon name="users" size={22} />
            </div>
            <p>Expert-led sessions</p>
          </div>
          <div className="feature">
            <div className="feature-icon">
              <Icon name="progress" size={22} />
            </div>
            <p>Progress insights</p>
          </div>
          <div className="feature">
            <div className="feature-icon">
              <Icon name="award" size={22} />
            </div>
            <p>Verified achievements</p>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form">
          <div className="form-header">
            <p className="form-kicker">Welcome back</p>
            <h2>Login to SkillBridge</h2>
            <p>Enter your account details to continue into your dashboard.</p>
          </div>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com"
                required
              />
              {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
                  <span>{showPassword ? 'Hide' : 'Show'}</span>
                </button>
              </div>
              {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
              <p className="field-hint">
                Strong password reminder: use at least 8 characters with uppercase, lowercase,
                and a number when creating your account.
              </p>
            </div>

            <div className="form-checkbox">
              <input type="checkbox" id="remember" />
              <label htmlFor="remember">Remember Me</label>
            </div>

            <button type="submit" className="form-button" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="auth-link">
            Need an account first? <Link to="/register">Create one here</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
