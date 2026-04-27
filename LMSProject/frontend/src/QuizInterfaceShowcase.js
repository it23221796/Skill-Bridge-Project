import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const QuizInterfaceShowcase = ({ activeWeek, selectedSubject, currentStudent }) => {
  const [quizData, setQuizData] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [saveError, setSaveError] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/quizzes/all`);
        const availableQuizzes = response.data.filter(
          (quiz) =>
            quiz.subjectId === selectedSubject?.id &&
            quiz.studyYear === currentStudent?.studyYear
        );
        const selectedQuiz =
          availableQuizzes.find((quiz) => quiz.weekNumber === activeWeek) || availableQuizzes[0] || null;

        setQuizData(selectedQuiz);
        setTimeLeft(((selectedQuiz && selectedQuiz.durationMinutes) || 0) * 60);
        setCurrentIdx(0);
        setSelectedAnswers({});
        setIsFinished(false);
        setFinalScore(0);
        setSaveError('');
        setLoadError('');
      } catch (error) {
        console.error('Error fetching quiz', error);
        setQuizData(null);
        setLoadError('We could not load quiz data right now. Please check the backend connection.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [activeWeek, selectedSubject, currentStudent]);

  useEffect(() => {
    if (loading || isFinished || !quizData || timeLeft <= 0) {
      return undefined;
    }

    const timer = setInterval(() => {
      setTimeLeft((previous) => previous - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, loading, isFinished, quizData]);

  const handleFinish = useCallback(async () => {
    if (!quizData || isFinished) {
      return;
    }

    let score = 0;
    quizData.questions.forEach((question, index) => {
      if (selectedAnswers[index] === question.correctAnswerIndex) {
        score += 1;
      }
    });

    const percentage = Math.round((score / quizData.questions.length) * 100);
    setFinalScore(score);
    setIsFinished(true);

    try {
      await axios.post(`${API_BASE_URL}/quizzes/save-result`, {
        userId: 'Guest_Student',
        quizId: quizData._id,
        quizTitle: quizData.title,
        score,
        totalQuestions: quizData.questions.length,
        percentage,
      });
    } catch (error) {
      console.error('Error saving result', error);
      setSaveError('Quiz finished, but we could not save the score history.');
    }
  }, [isFinished, quizData, selectedAnswers]);

  useEffect(() => {
    if (!loading && quizData && timeLeft === 0 && !isFinished) {
      handleFinish();
    }
  }, [timeLeft, loading, quizData, isFinished, handleFinish]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (loading) {
    return <div className="hero-panel">Loading quiz...</div>;
  }

  if (!quizData) {
    return (
      <div className="hero-panel">
        {loadError || 'No quiz available yet. Please add one from the admin panel.'}
      </div>
    );
  }

  if (isFinished) {
    const percentage = Math.round((finalScore / quizData.questions.length) * 100);

    return (
      <section className="quiz-shell">
        <div className="quiz-result-card">
          <p className="eyebrow">Assessment complete</p>
          <h2>{quizData.title}</h2>
          <div className="quiz-result-score">{percentage}%</div>
          <p className="quiz-result-copy">
            You scored {finalScore} out of {quizData.questions.length}.
          </p>
          {saveError && <p className="quiz-warning">{saveError}</p>}
          <button type="button" className="primary-action" onClick={() => window.location.reload()}>
            Back to Start
          </button>
        </div>
      </section>
    );
  }

  const progress = ((currentIdx + 1) / quizData.questions.length) * 100;
  const currentQuestion = quizData.questions[currentIdx];

  return (
    <section className="quiz-shell">
      <div className="quiz-topbar">
        <div>
          <p className="eyebrow">Active Assessment</p>
          <h2>{quizData.title}</h2>
          <span className="quiz-subcopy">
            Question {currentIdx + 1} of {quizData.questions.length}
          </span>
        </div>
        <div className="quiz-timer">Time left: {formatTime(timeLeft)}</div>
      </div>

      <div className="module-progress-track quiz-progress">
        <div className="module-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="quiz-card">
        <h3>{currentQuestion.questionText}</h3>

        <div className="quiz-options">
          {currentQuestion.options.map((option, index) => (
            <button
              key={index}
              type="button"
              className={`quiz-option ${selectedAnswers[currentIdx] === index ? 'is-selected' : ''}`}
              onClick={() => setSelectedAnswers({ ...selectedAnswers, [currentIdx]: index })}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="quiz-actions">
          <button
            type="button"
            className="secondary-action"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((previous) => previous - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="primary-action"
            disabled={selectedAnswers[currentIdx] === undefined}
            onClick={() => {
              if (currentIdx < quizData.questions.length - 1) {
                setCurrentIdx((previous) => previous + 1);
              } else {
                handleFinish();
              }
            }}
          >
            {currentIdx === quizData.questions.length - 1 ? 'Finish Quiz' : 'Save and Next'}
          </button>
        </div>
      </div>
    </section>
  );
};

export default QuizInterfaceShowcase;
