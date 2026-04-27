import React from 'react';

const StudentSubjectHomeShowcase = ({ currentStudent, subjects, onSelectSubject }) => {
  return (
    <section>
      <div className="hero-panel">
        <p className="eyebrow">Student Home</p>
        <h1>Enrolled Subjects</h1>
        <h2>
          Year {currentStudent?.studyYear || 4} - {currentStudent?.program || 'Computer Science'}
        </h2>
      </div>

      <div className="subjects-grid">
        {subjects.map((subject) => (
          <article key={subject.id} className="subject-card">
            <div className="subject-card-top">
              <span className="subject-code">{subject.code}</span>
              <span className={`subject-status ${subject.isActive ? 'is-active' : ''}`}>
                {subject.isActive ? 'Active' : 'Enrolled'}
              </span>
            </div>

            <h3>{subject.title}</h3>
            <p>{subject.description}</p>

            <div className="subject-meta">
              <span>{subject.credits} Credits</span>
              <span>{subject.lessonsLabel}</span>
            </div>

            <button
              type="button"
              className="primary-action full-width"
              onClick={() => onSelectSubject(subject)}
            >
              Open Subject
            </button>
          </article>
        ))}
      </div>
    </section>
  );
};

export default StudentSubjectHomeShowcase;
