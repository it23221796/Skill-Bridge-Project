import React, { useState } from 'react';
import axios from 'axios';
import { academicCatalog, getSubjectsForYear } from './academicData';

const emptyQuestion = { questionText: '', options: ['', '', '', ''], correctAnswerIndex: 0 };

const AdminQuizFormShowcase = () => {
  const [studyYear, setStudyYear] = useState(academicCatalog[0]?.year || 1);
  const [subjectId, setSubjectId] = useState(getSubjectsForYear(academicCatalog[0]?.year || 1)[0]?.id || '');
  const [contentType, setContentType] = useState('Lecture');
  const [weekNumber, setWeekNumber] = useState(1);
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(10);
  const [questions, setQuestions] = useState([emptyQuestion]);
  const [selectedPdf, setSelectedPdf] = useState(null);
  const availableSubjects = getSubjectsForYear(studyYear);
  const selectedSubject = availableSubjects.find((subject) => subject.id === subjectId) || availableSubjects[0];

  const handleQuestionChange = (questionIndex, key, value) => {
    setQuestions((current) =>
      current.map((question, index) =>
        index === questionIndex ? { ...question, [key]: value } : question
      )
    );
  };

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    setQuestions((current) =>
      current.map((question, index) => {
        if (index !== questionIndex) {
          return question;
        }

        const nextOptions = [...question.options];
        nextOptions[optionIndex] = value;
        return { ...question, options: nextOptions };
      })
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (contentType === 'Lecture' && !selectedPdf) {
      alert('Please choose a PDF file for the lecture.');
      return;
    }

    let filePayload = {};
    if (contentType === 'Lecture' && selectedPdf) {
      if (selectedPdf.type !== 'application/pdf' && !selectedPdf.name.toLowerCase().endsWith('.pdf')) {
        alert('Only PDF files are allowed for lectures.');
        return;
      }

      filePayload = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          resolve({
            fileName: selectedPdf.name,
            fileData: reader.result,
          });
        };
        reader.onerror = reject;
        reader.readAsDataURL(selectedPdf);
      });
    }

    const payload = {
      title,
      studyYear,
      subjectId: selectedSubject?.id,
      subjectCode: selectedSubject?.code,
      subjectTitle: selectedSubject?.title,
      courseId: selectedSubject?.id,
      weekNumber,
      contentType,
      ...filePayload,
      ...(contentType === 'Quiz' && {
        durationMinutes: Number(duration),
        questions,
      }),
    };

    try {
      await axios.post('http://localhost:5000/api/content/add', payload);
      setTitle('');
      setDuration(10);
      setQuestions([emptyQuestion]);
      setSelectedPdf(null);
      setSubjectId(getSubjectsForYear(studyYear)[0]?.id || '');
      event.target.reset();
      alert(`${contentType} saved successfully.`);
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Error saving content');
    }
  };

  return (
    <section className="admin-panel">
      <div className="hero-panel compact">
        <p className="eyebrow">Create content</p>
        <h1>Build a weekly lecture or quiz</h1>
      </div>

      <form className="admin-form-card" onSubmit={handleSubmit}>
        <div className="admin-form-grid">
          <label className="field">
            <span>Year</span>
            <select
              value={studyYear}
              onChange={(event) => {
                const nextYear = Number(event.target.value);
                setStudyYear(nextYear);
                setSubjectId(getSubjectsForYear(nextYear)[0]?.id || '');
              }}
            >
              {academicCatalog.map((entry) => (
                <option key={entry.year} value={entry.year}>
                  Year {entry.year}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Subject</span>
            <select value={subjectId} onChange={(event) => setSubjectId(event.target.value)}>
              {availableSubjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.title}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Content Type</span>
            <select value={contentType} onChange={(event) => setContentType(event.target.value)}>
              <option value="Lecture">Lecture</option>
              <option value="Quiz">Quiz</option>
            </select>
          </label>

          <label className="field">
            <span>Week</span>
            <select value={weekNumber} onChange={(event) => setWeekNumber(Number(event.target.value))}>
              {[1, 2, 3, 4].map((week) => (
                <option key={week} value={week}>
                  Week {week}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span>Title</span>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Enter content title"
            required
          />
        </label>

        {contentType === 'Lecture' && (
          <label className="field">
            <span>Upload PDF</span>
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(event) => setSelectedPdf(event.target.files?.[0] || null)}
            />
          </label>
        )}

        {contentType === 'Quiz' && (
          <>
            <label className="field">
              <span>Duration in Minutes</span>
              <input
                type="number"
                value={duration}
                min="1"
                onChange={(event) => setDuration(event.target.value)}
              />
            </label>

            <div className="question-builder">
              <div className="history-header">
                <h3>Questions</h3>
                <button
                  type="button"
                  className="secondary-action"
                  onClick={() => setQuestions((current) => [...current, emptyQuestion])}
                >
                  Add Question
                </button>
              </div>

              {questions.map((question, questionIndex) => (
                <div key={questionIndex} className="question-card">
                  <label className="field">
                    <span>Question Text</span>
                    <input
                      type="text"
                      value={question.questionText}
                      onChange={(event) => handleQuestionChange(questionIndex, 'questionText', event.target.value)}
                    />
                  </label>

                  <div className="admin-form-grid">
                    {question.options.map((option, optionIndex) => (
                      <label key={optionIndex} className="field">
                        <span>Option {optionIndex + 1}</span>
                        <input
                          type="text"
                          value={option}
                          onChange={(event) => handleOptionChange(questionIndex, optionIndex, event.target.value)}
                        />
                      </label>
                    ))}
                  </div>

                  <label className="field">
                    <span>Correct Answer Index</span>
                    <select
                      value={question.correctAnswerIndex}
                      onChange={(event) =>
                        handleQuestionChange(questionIndex, 'correctAnswerIndex', Number(event.target.value))
                      }
                    >
                      {[0, 1, 2, 3].map((index) => (
                        <option key={index} value={index}>
                          Option {index + 1}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              ))}
            </div>
          </>
        )}

        <button type="submit" className="primary-action full-width">
          Save Content
        </button>
      </form>
    </section>
  );
};

export default AdminQuizFormShowcase;
