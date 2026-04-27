import React, { useEffect, useState } from 'react';
import axios from 'axios';

const StudentDashboardShowcase = ({ onOpenQuiz, currentStudent, onNavigate, selectedSubject }) => {
  const [lectures, setLectures] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [results, setResults] = useState([]);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [contentResponse, quizResponse, resultResponse] = await Promise.all([
          axios.get('http://localhost:5000/api/content/all'),
          axios.get('http://localhost:5000/api/quizzes/all'),
          axios.get('http://localhost:5000/api/quizzes/user-results/Guest_Student'),
        ]);

        setLectures(contentResponse.data);
        setQuizzes(quizResponse.data);
        setResults(resultResponse.data);
        setLoadError('');
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setLectures([]);
        setQuizzes([]);
        setResults([]);
        setLoadError('We could not load course content right now. Please make sure the backend server is running.');
      }
    };

    fetchAll();
  }, []);

  const openLecturePdf = (lecture) => {
    if (!lecture.fileUrl || lecture.mimeType !== 'application/pdf') {
      return;
    }

    window.open(`http://localhost:5000${lecture.fileUrl}`, '_blank', 'noopener,noreferrer');
  };

  const renderWeek = (weekNumber) => {
    const weeklyLectures = lectures.filter(
      (item) =>
        item.weekNumber === weekNumber &&
        item.contentType === 'Lecture' &&
        item.studyYear === currentStudent?.studyYear &&
        item.subjectId === selectedSubject?.id
    );
    const weeklyQuiz = quizzes.find(
      (quiz) =>
        quiz.weekNumber === weekNumber &&
        quiz.studyYear === currentStudent?.studyYear &&
        quiz.subjectId === selectedSubject?.id
    );
    const completedQuiz = weeklyQuiz
      ? results.find((result) => result.quizId === weeklyQuiz._id || result.quizTitle === weeklyQuiz.title)
      : null;

    const totalSlots = Math.max(weeklyLectures.length + (weeklyQuiz ? 1 : 0), 1);
    const completedSlots = Math.min(totalSlots, weeklyLectures.length + (completedQuiz ? 1 : 0));
    const progressPercent = Math.round((completedSlots / totalSlots) * 100);

    return (
      <article key={weekNumber} className="module-card">
        <h3 className="module-title">Week {weekNumber}</h3>

        <div className="module-progress-row">
          <span>Progress is {progressPercent}%</span>
          <span>{weeklyQuiz ? `${completedSlots}/${totalSlots}` : `${progressPercent}%`}</span>
        </div>

        <div className="module-progress-track">
          <div className="module-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>

        <div className="module-list-title">Content List</div>
        <div className="module-list">
                    {weeklyLectures.length > 0 ? (
                        weeklyLectures.map((lecture) => (
              <button
                key={lecture._id}
                type="button"
                className={`module-item module-item-button ${lecture.fileUrl && lecture.mimeType === 'application/pdf' ? '' : 'is-disabled'}`}
                disabled={!lecture.fileUrl || lecture.mimeType !== 'application/pdf'}
                onClick={() => openLecturePdf(lecture)}
              >
                <span>{lecture.title}</span>
                <small>
                  {lecture.fileUrl && lecture.mimeType === 'application/pdf' ? 'Open PDF' : 'No PDF uploaded'}
                </small>
              </button>
                        ))
                    ) : (
                        <div className="module-item is-empty">No lecture content yet</div>
          )}
        </div>

        <button
          type="button"
          disabled={!weeklyQuiz}
          className={`module-quiz-button ${!weeklyQuiz ? 'is-locked' : completedQuiz ? 'is-complete' : ''}`}
          onClick={() => weeklyQuiz && onOpenQuiz?.(weekNumber)}
        >
          {!weeklyQuiz
            ? `Quiz ${weekNumber}: Locked`
            : completedQuiz
              ? `Quiz ${weekNumber}: Completed`
              : `Quiz ${weekNumber}: Take Quiz`}
        </button>
      </article>
    );
  };

  return (
    <section>
      <div className="hero-panel">
        <div className="breadcrumb-row">
          <button type="button" className="breadcrumb-button" onClick={() => onNavigate?.('home')}>
            My Courses
          </button>
          <span className="breadcrumb-separator">&gt;</span>
          <button type="button" className="breadcrumb-button" onClick={() => onNavigate?.('home')}>
            Year {currentStudent?.studyYear || 4}
          </button>
          <span className="breadcrumb-separator">&gt;</span>
          <button type="button" className="breadcrumb-button" onClick={() => onNavigate?.('home')}>
            {currentStudent?.program || 'Computer Science'}
          </button>
          <span className="breadcrumb-separator">&gt;</span>
          <button type="button" className="breadcrumb-button is-current" onClick={() => onNavigate?.('dashboard')}>
            {selectedSubject?.shortName || 'HCI'}
          </button>
        </div>
        <h1>
          Year {currentStudent?.studyYear || 4} - {currentStudent?.program || 'Computer Science'}
        </h1>
        <h2>{selectedSubject?.title || 'Human-Computer Interaction (HCI)'}</h2>
        {loadError && <p className="quiz-warning">{loadError}</p>}
      </div>

      <div className="modules-grid">
        {[1, 2, 3, 4].map((weekNumber) => renderWeek(weekNumber))}
      </div>
    </section>
  );
};

export default StudentDashboardShowcase;
