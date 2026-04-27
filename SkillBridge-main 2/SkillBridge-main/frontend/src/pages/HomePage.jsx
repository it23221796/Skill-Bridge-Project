import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icons';
import '../styles/HomePage.css';

const advantages = [
  {
    icon: 'target',
    title: 'Structured Learning Paths',
    description:
      'Clear step-by-step roadmaps help students move from fundamentals to real-world work without guessing what comes next.',
    tag: 'Curriculum Design'
  },
  {
    icon: 'award',
    title: 'Verified Digital Certificates',
    description:
      'Certificates are designed to feel credible, shareable, and useful when learners present their progress to employers.',
    tag: 'Industry Ready'
  },
  {
    icon: 'users',
    title: 'Expert-Led Mentorship',
    description:
      'Learners stay connected to instructors and peers through guided support, accountability, and collaborative learning.',
    tag: 'Mentor Support'
  }
];

const featuredCourses = [
  {
    icon: 'book',
    category: 'Development',
    title: 'Full Stack Engineering Fundamentals',
    meta: '36 lessons · 14 weeks',
    price: 'LKR 24,000'
  },
  {
    icon: 'shield',
    category: 'Security',
    title: 'Cyber Security Analyst Pathway',
    meta: '28 lessons · 10 weeks',
    price: 'LKR 27,500'
  },
  {
    icon: 'progress',
    category: 'Data',
    title: 'Data Science for Real Projects',
    meta: '32 lessons · 12 weeks',
    price: 'LKR 29,000'
  },
  {
    icon: 'network',
    category: 'Systems',
    title: 'Systems Engineering in Practice',
    meta: '24 lessons · 9 weeks',
    price: 'LKR 22,500'
  }
];

const additionalCourses = [
  {
    icon: 'note',
    title: 'Information Technology Essentials',
    description: 'Build confidence with networking, operating systems, productivity, and support workflows.'
  },
  {
    icon: 'library',
    title: 'Software Testing and Quality',
    description: 'Learn manual testing, automation basics, and clean quality practices for modern product teams.'
  },
  {
    icon: 'sparkles',
    title: 'Career Launch Workshop',
    description: 'Polish your CV, LinkedIn profile, portfolio, and interview readiness with guided support.'
  }
];

const testimonials = [
  {
    name: 'N. Fernando',
    role: 'Software Engineering Student',
    quote:
      'The learning path felt organized from day one. I always knew what to do next, and the platform made progress feel real.'
  },
  {
    name: 'S. Peris',
    role: 'Cyber Security Learner',
    quote:
      'The structure, assignments, and certificates gave me something credible to show when applying for internships.'
  },
  {
    name: 'K. Jayasinghe',
    role: 'IT Career Switcher',
    quote:
      'SkillBridge made the whole journey feel approachable. It looks polished, but more importantly it feels easy to keep using.'
  }
];

const footerColumns = [
  {
    title: 'Platform',
    links: ['Learning Paths', 'Certificates', 'Student Dashboard']
  },
  {
    title: 'Courses',
    links: ['Software Engineering', 'Cyber Security', 'Data Science']
  },
  {
    title: 'Support',
    links: ['Help Center', 'Privacy Policy', 'Terms of Use']
  }
];

export default function HomePage() {
  return (
    <div className="homepage-shell">
      <header className="home-nav">
        <a href="#hero" className="home-nav-logo">
          <span className="home-nav-logo-icon">
            <Icon name="book" size={18} />
          </span>
          <span className="home-nav-logo-text">SkillBridge</span>
        </a>

        <nav className="home-nav-links" aria-label="Primary navigation">
          <a href="#hero">Home</a>
          <a href="#about">About Us</a>
          <a href="#courses">Courses</a>
          <a href="#additional">Additional Courses</a>
        </nav>

        <div className="home-nav-actions">
          <Link to="/login" className="home-btn home-btn-ghost">
            Sign In
          </Link>
          <Link to="/register" className="home-btn home-btn-primary">
            Get Started
            <Icon name="arrowRight" size={16} />
          </Link>
        </div>
      </header>

      <main>
        <section className="hero-section" id="hero">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="hero-badge">
                <span className="hero-badge-dot" />
                Trusted by 12,000+ students across Sri Lanka
              </div>

              <h1>
                <span className="hero-highlight">Bridge</span> Your Skills,
                <br />
                <em>Shape Your Future</em>
              </h1>

              <p className="hero-description">
                SkillBridge brings expert-led courses, guided learning paths, and modern student tools
                into one focused platform built for consistent growth.
              </p>

              <div className="hero-actions">
                <Link to="/register" className="home-btn home-btn-primary home-btn-large">
                  Start Learning
                  <Icon name="arrowRight" size={18} />
                </Link>
                <a href="#about" className="home-btn home-btn-outline home-btn-large">
                  <Icon name="play" size={18} />
                  About SkillBridge
                </a>
              </div>

              <div className="hero-stats">
                <div>
                  <strong>12K+</strong>
                  <span>Active Students</span>
                </div>
                <div>
                  <strong>180+</strong>
                  <span>Expert Courses</span>
                </div>
                <div>
                  <strong>96%</strong>
                  <span>Satisfaction Rate</span>
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-visual-dots" />
              <div className="hero-ring" />

              <div className="floating-panel learning-panel">
                <p className="panel-label">Your Learning Path</p>
                <div className="learning-item">
                  <span className="learning-icon">
                    <Icon name="progress" size={18} />
                  </span>
                  <div>
                    <h3>Machine Learning</h3>
                    <p>48 hrs · Guided by mentors</p>
                  </div>
                  <strong>LKR 29k</strong>
                </div>
                <div className="learning-item">
                  <span className="learning-icon learning-icon-sky">
                    <Icon name="book" size={18} />
                  </span>
                  <div>
                    <h3>Full Stack Development</h3>
                    <p>36 hrs · Live projects</p>
                  </div>
                  <strong>LKR 24k</strong>
                </div>
                <div className="learning-item">
                  <span className="learning-icon learning-icon-soft">
                    <Icon name="note" size={18} />
                  </span>
                  <div>
                    <h3>Data Analytics</h3>
                    <p>28 hrs · Case-based lessons</p>
                  </div>
                  <strong>LKR 21k</strong>
                </div>
              </div>

              <div className="floating-panel progress-panel">
                <p className="panel-label">Currently Learning</p>
                <h3>Advanced Machine Learning</h3>
                <div className="progress-track">
                  <span className="progress-fill" />
                </div>
                <strong>68% Complete</strong>
              </div>

              <div className="floating-panel badge-panel">
                <span className="badge-icon">
                  <Icon name="award" size={20} />
                </span>
                <div>
                  <h3>Certificate Earned</h3>
                  <p>Web Development Pro</p>
                </div>
              </div>

              <div className="floating-panel users-panel">
                <div className="avatar-stack" aria-hidden="true">
                  <span>JA</span>
                  <span>PR</span>
                  <span>KS</span>
                  <span>RS</span>
                </div>
                <p>+2.4k enrolled this week</p>
              </div>
            </div>
          </div>

          <a href="#slogan" className="scroll-indicator">
            <span>Scroll</span>
            <div className="scroll-mouse" />
          </a>
        </section>

        <section className="slogan-section" id="slogan">
          <div className="section-content slogan-grid">
            <div className="slogan-copy">
              <p className="section-kicker">Why SkillBridge</p>
              <h2>
                Everything You Need
                <br />
                to <em>Succeed</em>
              </h2>
              <p>
                From structured roadmaps and project work to verified certificates and mentor support,
                SkillBridge gives students a cleaner path toward real outcomes.
              </p>
              <Link to="/register" className="home-btn home-btn-light">
                Explore the Platform
                <Icon name="arrowRight" size={16} />
              </Link>
            </div>

            <div className="mini-stats-grid">
              <article className="mini-stat-card">
                <Icon name="library" size={22} />
                <strong>180+</strong>
                <span>Curated courses available</span>
              </article>
              <article className="mini-stat-card">
                <Icon name="award" size={22} />
                <strong>8,400+</strong>
                <span>Certificates issued</span>
              </article>
              <article className="mini-stat-card">
                <Icon name="users" size={22} />
                <strong>65+</strong>
                <span>Expert instructors</span>
              </article>
              <article className="mini-stat-card">
                <Icon name="clock" size={22} />
                <strong>24/7</strong>
                <span>Access from any device</span>
              </article>
            </div>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="section-content">
            <div className="section-header section-header-centered">
              <p className="section-badge">
                <Icon name="check" size={14} />
                Platform Advantages
              </p>
              <h2>Why students choose SkillBridge</h2>
              <p>
                The experience is designed to feel focused, professional, and easy to continue every day.
              </p>
            </div>

            <div className="advantage-grid">
              {advantages.map((item) => (
                <article key={item.title} className="advantage-card">
                  <span className="advantage-icon">
                    <Icon name={item.icon} size={22} />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <span className="advantage-tag">{item.tag}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="courses-section" id="courses">
          <div className="section-content">
            <div className="section-header section-header-row">
              <div>
                <p className="section-badge">Featured Courses</p>
                <h2>Programs built for modern careers</h2>
                <p>Explore practical learning tracks designed around outcomes, confidence, and employability.</p>
              </div>
              <Link to="/register" className="home-btn home-btn-outline">
                View All
                <Icon name="arrowRight" size={16} />
              </Link>
            </div>

            <div className="course-grid">
              {featuredCourses.map((course) => (
                <article key={course.title} className="course-card">
                  <div className="course-card-top">
                    <span className="course-card-icon">
                      <Icon name={course.icon} size={28} />
                    </span>
                  </div>
                  <div className="course-card-body">
                    <span className="course-card-tag">{course.category}</span>
                    <h3>{course.title}</h3>
                    <p>{course.meta}</p>
                    <div className="course-card-footer">
                      <strong>{course.price}</strong>
                      <Link to="/register">Enroll</Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="additional-section" id="additional">
          <div className="section-content">
            <div className="section-header">
              <p className="section-badge">Additional Courses</p>
              <h2>More ways to grow your skill set</h2>
              <p>These supporting programs round out the platform and help students keep building momentum.</p>
            </div>

            <div className="additional-grid">
              {additionalCourses.map((course) => (
                <article key={course.title} className="additional-card">
                  <span className="additional-card-icon">
                    <Icon name={course.icon} size={22} />
                  </span>
                  <div>
                    <h3>{course.title}</h3>
                    <p>{course.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="testimonials-section">
          <div className="section-content">
            <div className="section-header">
              <p className="section-badge">Student Stories</p>
              <h2>What learners say about the platform</h2>
            </div>

            <div className="testimonial-grid">
              {testimonials.map((item) => (
                <article key={item.name} className="testimonial-card">
                  <div className="testimonial-stars">5.0</div>
                  <p>{item.quote}</p>
                  <div className="testimonial-author">
                    <span className="testimonial-avatar">{item.name.slice(0, 2)}</span>
                    <div>
                      <h3>{item.name}</h3>
                      <span>{item.role}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-section">
          <div className="section-content cta-content">
            <p className="section-kicker">Start your journey</p>
            <h2>Build a modern learning experience with SkillBridge</h2>
            <p>
              Create your student account, explore the platform, and continue into login any time you already
              have an account.
            </p>
            <div className="cta-actions">
              <Link to="/register" className="home-btn home-btn-light home-btn-large">
                Create Account
                <Icon name="arrowRight" size={18} />
              </Link>
              <Link to="/login" className="home-btn home-btn-dark-outline home-btn-large">
                Already have an account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <div className="section-content footer-grid">
          <div className="footer-brand">
            <div className="home-nav-logo">
              <span className="home-nav-logo-icon">
                <Icon name="book" size={18} />
              </span>
              <span className="home-nav-logo-text">SkillBridge</span>
            </div>
            <p>
              A modern learning platform that connects students to skill-building, mentoring, and certificates
              they can actually use.
            </p>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title} className="footer-column">
              <h3>{column.title}</h3>
              <ul>
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="#hero">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="section-content footer-bottom">
          <p>© 2026 SkillBridge. All rights reserved.</p>
          <div>
            <a href="#hero">Privacy</a>
            <a href="#hero">Terms</a>
            <a href="#hero">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
