import React, { useState } from 'react';
import './App.css';
import AdminQuizForm from './AdminQuizFormShowcase';
import QuizInterface from './QuizInterfaceShowcase';
import StudentProfile from './StudentProfileShowcase';
import StudentDashboard from './StudentDashboardShowcase';
import AdminManageContent from './AdminManageContentShowcaseV2';
import StudentSubjectHome from './StudentSubjectHomeShowcase';
import { getSubjectsForYear } from './academicData';

const studentTabs = [
  { id: 'home', label: 'Home' },
  { id: 'quiz', label: 'Active' },
  { id: 'dashboard', label: 'Modules' },
  { id: 'progress', label: 'Grades' },
];

const adminTabs = [
  { id: 'dashboard', label: 'Home' },
  { id: 'create', label: 'Create' },
  { id: 'manage', label: 'Content' },
];

const currentStudent = {
  name: 'Student Name',
  studyYear: 4,
  program: 'Computer Science',
};
const enrolledSubjects = getSubjectsForYear(currentStudent.studyYear);

function App() {
  const [role, setRole] = useState('student');
  const [view, setView] = useState('home');
  const [activeWeek, setActiveWeek] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(enrolledSubjects[0]);

  const tabs = role === 'student' ? studentTabs : adminTabs;

  const handleRoleChange = (event) => {
    const nextRole = event.target.value;
    setRole(nextRole);
    setView(nextRole === 'student' ? 'home' : 'dashboard');
    setActiveWeek(null);
  };

  const handleOpenQuiz = (weekNumber) => {
    setActiveWeek(weekNumber);
    setView('quiz');
  };

  const handleSelectSubject = (subject) => {
    setSelectedSubject(subject);
    setView('dashboard');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">SB</div>
          <div>
            <div className="brand-name">SKILLBRIDGE</div>
          </div>
        </div>

        <div className="topbar-actions">
          <label className="role-switcher">
            <span>Mode</span>
            <select value={role} onChange={handleRoleChange}>
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <div className="welcome-copy">
            {role === 'student'
              ? `Welcome, ${currentStudent.name} | Year ${currentStudent.studyYear}`
              : 'Welcome, Instructor'}
          </div>
        </div>
      </header>

      <nav className="tabbar">
        {tabs.map((tab, index) => (
          <button
            key={`${tab.label}-${index}`}
            type="button"
            className={`tabbar-button ${view === tab.id ? 'is-active' : ''}`}
            onClick={() => setView(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="page-shell">
        {role === 'admin' && (
          <>
            {view === 'dashboard' && (
              <section className="hero-panel admin-hero">
                <p className="eyebrow">Instructor workspace</p>
                <h1>Manage HCI content with the same calm visual language.</h1>
                <p className="hero-text">
                  Create weekly lectures and quizzes, then keep content organized in a clean, soft-blue dashboard.
                </p>
              </section>
            )}
            {view === 'create' && <AdminQuizForm />}
            {view === 'manage' && <AdminManageContent />}
          </>
        )}

        {role === 'student' && (
          <>
            {view === 'home' && (
              <StudentSubjectHome
                currentStudent={currentStudent}
                subjects={enrolledSubjects}
                onSelectSubject={handleSelectSubject}
              />
            )}
            {view === 'dashboard' && (
              <StudentDashboard
                onOpenQuiz={handleOpenQuiz}
                currentStudent={currentStudent}
                onNavigate={setView}
                selectedSubject={selectedSubject}
              />
            )}
            {view === 'progress' && <StudentProfile />}
            {view === 'quiz' && <QuizInterface activeWeek={activeWeek} selectedSubject={selectedSubject} currentStudent={currentStudent} />}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
