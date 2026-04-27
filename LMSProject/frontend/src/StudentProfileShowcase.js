import React, { useEffect, useState } from 'react';
import axios from 'axios';

const StudentProfileShowcase = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/quizzes/user-results/Guest_Student');
        setHistory(response.data);
        setLoadError('');
      } catch (error) {
        console.error('Error fetching progress', error);
        setHistory([]);
        setLoadError('We could not load grades right now. Please make sure the backend server is available.');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const totalQuizzes = history.length;
  const averageScore = totalQuizzes > 0
    ? Math.round(history.reduce((accumulator, item) => accumulator + item.percentage, 0) / totalQuizzes)
    : 0;

  if (loading) {
    return <div className="hero-panel">Loading your progress...</div>;
  }

  return (
    <section>
      <div className="hero-panel">
        <p className="eyebrow">Grades overview</p>
        <h1>Assessment Performance</h1>
        <h2>Track results across all published HCI quizzes</h2>
        {loadError && <p className="quiz-warning">{loadError}</p>}
      </div>

      <div className="stats-grid">
        <article className="stat-card stat-card-primary">
          <span>Assessments Completed</span>
          <strong>{totalQuizzes}</strong>
        </article>
        <article className="stat-card">
          <span>Average Score</span>
          <strong>{averageScore}%</strong>
        </article>
      </div>

      <div className="history-panel">
        <div className="history-header">
          <h3>Quiz History</h3>
          <span>{totalQuizzes} records</span>
        </div>

        {history.length > 0 ? (
          <div className="history-list">
            {history.map((item, index) => (
              <article key={`${item.quizTitle}-${index}`} className="history-item">
                <div>
                  <h4>{item.quizTitle}</h4>
                  <p>Completed on {new Date(item.completedAt).toLocaleDateString()}</p>
                </div>
                <div className="history-metrics">
                  <span>{item.score} / {item.totalQuestions}</span>
                  <strong>{item.percentage}%</strong>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="history-empty">No quizzes completed yet. Take your first assessment to see results here.</div>
        )}
      </div>
    </section>
  );
};

export default StudentProfileShowcase;
