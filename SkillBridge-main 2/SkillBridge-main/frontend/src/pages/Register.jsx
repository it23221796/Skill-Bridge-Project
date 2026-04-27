import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Icon from '../components/Icons';
import { useAuth } from '../utils/AuthContext';
import { authAPI } from '../utils/api';
import '../styles/Auth.css';

const SPECIALIZATIONS = [
  'Software Engineering',
  'Systems Engineering',
  'Information Technology',
  'Cyber Security',
  'Data Science'
];

const gmailPattern = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    specialization: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [popupState, setPopupState] = useState({
    isOpen: false,
    title: '',
    messages: []
  });

  const validateField = (name, value, sourceData = formData) => {
    switch (name) {
      case 'fullName':
        if (!value.trim()) {
          return 'Full name is required';
        }

        if (value.trim().length < 3) {
          return 'Full name must be at least 3 characters';
        }

        return '';

      case 'email':
        if (!value.trim()) {
          return 'Email address is required';
        }

        if (!gmailPattern.test(value.trim())) {
          return 'Use a valid Gmail address like abc@gmail.com';
        }

        return '';

      case 'specialization':
        if (!value) {
          return 'Please select a specialization';
        }

        return '';

      case 'password':
        if (!value) {
          return 'Password is required';
        }

        if (!passwordPattern.test(value)) {
          return 'Use 8+ characters with uppercase, lowercase, and a number';
        }

        return '';

      case 'confirmPassword':
        if (!value) {
          return 'Please confirm your password';
        }

        if (value !== sourceData.password) {
          return 'Passwords do not match';
        }

        return '';

      case 'acceptTerms':
        if (!value) {
          return 'You must accept the terms to continue';
        }

        return '';

      default:
        return '';
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const nextValue = type === 'checkbox' ? checked : value;

    setFormData((prev) => {
      const nextFormData = {
        ...prev,
        [name]: nextValue
      };

      setFieldErrors((currentErrors) => {
        const nextErrors = {
          ...currentErrors
        };

        nextErrors[name] = touchedFields[name]
          ? validateField(name, nextValue, nextFormData)
          : '';

        if (name === 'password' && touchedFields.confirmPassword) {
          nextErrors.confirmPassword = validateField(
            'confirmPassword',
            nextFormData.confirmPassword,
            nextFormData
          );
        }

        return nextErrors;
      });

      return nextFormData;
    });
  };

  const handleBlur = (e) => {
    const { name, value, type, checked } = e.target;
    const nextValue = type === 'checkbox' ? checked : value;

    setTouchedFields((prev) => ({
      ...prev,
      [name]: true
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [name]: validateField(name, nextValue)
    }));
  };

  const openPopup = (title, messages) => {
    setPopupState({
      isOpen: true,
      title,
      messages: Array.isArray(messages) ? messages : [messages]
    });
  };

  const closePopup = () => {
    setPopupState({
      isOpen: false,
      title: '',
      messages: []
    });
  };

  const validateForm = () => {
    const errors = {};

    errors.fullName = validateField('fullName', formData.fullName);
    errors.email = validateField('email', formData.email);
    errors.specialization = validateField('specialization', formData.specialization);
    errors.password = validateField('password', formData.password);
    errors.confirmPassword = validateField('confirmPassword', formData.confirmPassword, formData);
    errors.acceptTerms = validateField('acceptTerms', formData.acceptTerms);

    Object.keys(errors).forEach((key) => {
      if (!errors[key]) {
        delete errors[key];
      }
    });

    return errors;
  };

  const getFailureMessages = (error) => {
    const responseErrors = error.response?.data?.errors;

    if (Array.isArray(responseErrors) && responseErrors.length > 0) {
      return responseErrors.map((item) => item.msg);
    }

    if (error.response?.data?.message) {
      return [error.response.data.message];
    }

    if (error.code === 'ERR_NETWORK') {
      return [
        'Cannot reach the backend server.',
        'Start the backend first, then try registering again.'
      ];
    }

    return ['Registration failed. Please try again.'];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    setTouchedFields({
      fullName: true,
      email: true,
      specialization: true,
      password: true,
      confirmPassword: true,
      acceptTerms: true
    });
    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      openPopup('Please fix these issues', Object.values(validationErrors));
      return;
    }

    setLoading(true);

    try {
      const { fullName, confirmPassword, acceptTerms, ...registerData } = formData;
      registerData.name = fullName.trim();
      const response = await authAPI.register(registerData);
      const { token, user } = response.data;
      login(user, token, { isFreshRegistration: true });
      navigate('/student-profile');
    } catch (err) {
      openPopup('Registration failed', getFailureMessages(err));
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
        <p className="auth-eyebrow">Create Account</p>
        <h1>Start with a student account designed around focused progress.</h1>
        <p>Join SkillBridge to access guided learning paths, verified certificates, and a cleaner student experience.</p>
        <div className="auth-features">
          <div className="feature">
            <div className="feature-icon">
              <Icon name="target" size={22} />
            </div>
            <p>Goal-driven learning</p>
          </div>
          <div className="feature">
            <div className="feature-icon">
              <Icon name="sparkles" size={22} />
            </div>
            <p>Build useful skills</p>
          </div>
          <div className="feature">
            <div className="feature-icon">
              <Icon name="network" size={22} />
            </div>
            <p>Learn with others</p>
          </div>
          <div className="feature">
            <div className="feature-icon">
              <Icon name="rocket" size={22} />
            </div>
            <p>Grow your career</p>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form">
          <div className="form-header">
            <p className="form-kicker">Registration</p>
            <h2>Create Your SkillBridge Account</h2>
            <p>Fill in your details to get started</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Your full name"
                required
              />
              {fieldErrors.fullName && <p className="field-error">{fieldErrors.fullName}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="your@email.com"
                required
              />
              {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="specialization">Specialization</label>
              <select
                className="form-select"
                id="specialization"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
                onBlur={handleBlur}
                required
              >
                <option value="">Select your specialization</option>
                {SPECIALIZATIONS.map((specialization) => (
                  <option key={specialization} value={specialization}>
                    {specialization}
                  </option>
                ))}
              </select>
              {fieldErrors.specialization && (
                <p className="field-error">{fieldErrors.specialization}</p>
              )}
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
                  onBlur={handleBlur}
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
                Strong password reminder: use 8 or more characters with uppercase, lowercase,
                and at least one number.
              </p>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="password-field">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Confirm your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  <Icon name={showConfirmPassword ? 'eyeOff' : 'eye'} size={18} />
                  <span>{showConfirmPassword ? 'Hide' : 'Show'}</span>
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p className="field-error">{fieldErrors.confirmPassword}</p>
              )}
            </div>

            <div className="form-checkbox">
              <input
                type="checkbox"
                id="acceptTerms"
                name="acceptTerms"
                checked={formData.acceptTerms}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              <label htmlFor="acceptTerms">I agree to the Terms & Conditions and Privacy Policy</label>
            </div>
            {fieldErrors.acceptTerms && <p className="field-error checkbox-error">{fieldErrors.acceptTerms}</p>}

            <button type="submit" className="form-button" disabled={loading}>
              {loading ? 'Creating Account...' : 'Register'}
            </button>
          </form>

          <div className="auth-link">
            Already have an account? <Link to="/login">Go to login</Link>
          </div>
        </div>
      </div>

      {popupState.isOpen && (
        <div className="modal-backdrop" role="presentation" onClick={closePopup}>
          <div
            className="modal-card"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="register-popup-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button type="button" className="modal-close" onClick={closePopup} aria-label="Close popup">
              <Icon name="close" size={18} />
            </button>
            <p className="modal-eyebrow">Registration</p>
            <h3 id="register-popup-title">{popupState.title}</h3>
            <div className="modal-message-list">
              {popupState.messages.map((message, index) => (
                <p key={`${message}-${index}`}>{message}</p>
              ))}
            </div>
            <button type="button" className="modal-action" onClick={closePopup}>
              Back to form
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
