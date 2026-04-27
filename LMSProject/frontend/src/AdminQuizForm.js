import React, { useState } from 'react';
import axios from 'axios';

const AdminQuizForm = () => {
    const [contentType, setContentType] = useState('Lecture'); // 'Lecture' or 'Quiz'
    const [weekNumber, setWeekNumber] = useState(1);
    const [title, setTitle] = useState('');
    const [duration, setDuration] = useState(10);
    const [questions, setQuestions] = useState([{ questionText: '', options: ['', '', '', ''], correctAnswerIndex: 0 }]);

    const handleAddQuestion = () => {
        setQuestions([...questions, { questionText: '', options: ['', '', '', ''], correctAnswerIndex: 0 }]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = {
            title,
            weekNumber,
            contentType,
            // Only send these if it's a Quiz
            ...(contentType === 'Quiz' && { durationMinutes: duration, questions })
        };

        try {
            await axios.post('http://localhost:5000/api/content/add', data);
            alert(`${contentType} added to Week ${weekNumber} successfully!`);
            // Reset form
            setTitle('');
            setQuestions([{ questionText: '', options: ['', '', '', ''], correctAnswerIndex: 0 }]);
        } catch (err) {
            console.error(err);
            alert("Error saving content");
        }
    };

    return (
        <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
            <h2 className="text-3xl font-bold text-[#0A1D56] mb-6">Create Course Content</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* 1. SELECT TYPE & WEEK */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Content Type</label>
                        <select 
                            value={contentType} 
                            onChange={(e) => setContentType(e.target.value)}
                            className="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="Lecture">📖 Lecture / Material</option>
                            <option value="Quiz">📝 Assessment / Quiz</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Assign to Week</label>
                        <select 
                            value={weekNumber} 
                            onChange={(e) => setWeekNumber(Number(e.target.value))}
                            className="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            {[1, 2, 3, 4].map(num => <option key={num} value={num}>Week {num}</option>)}
                        </select>
                    </div>
                </div>

                {/* 2. TITLE */}
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Title</label>
                    <input 
                        type="text" 
                        placeholder={contentType === 'Lecture' ? "e.g. Introduction to HCI" : "e.g. Week 1 Mid-Quiz"}
                        className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />
                </div>

                {/* 3. CONDITIONAL QUIZ FIELDS */}
                {contentType === 'Quiz' && (
                    <div className="animate-fadeIn space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Duration (Minutes)</label>
                            <input 
                                type="number" 
                                className="w-full p-3 border rounded-xl outline-none"
                                value={duration}
                                onChange={(e) => setDuration(e.target.value)}
                            />
                        </div>

                        <h3 className="text-xl font-bold text-gray-800 border-b pb-2">Questions</h3>
                        {questions.map((q, qIdx) => (
                            <div key={qIdx} className="p-4 bg-blue-50 rounded-xl space-y-3">
                                <input 
                                    placeholder="Question Text"
                                    className="w-full p-2 border rounded"
                                    value={q.questionText}
                                    onChange={(e) => {
                                        const newQs = [...questions];
                                        newQs[qIdx].questionText = e.target.value;
                                        setQuestions(newQs);
                                    }}
                                />
                                {/* Options map would go here (same as your old code) */}
                            </div>
                        ))}
                        <button 
                            type="button" 
                            onClick={handleAddQuestion}
                            className="text-blue-600 font-bold hover:underline"
                        >
                            + Add Another Question
                        </button>
                    </div>
                )}

                <button 
                    type="submit" 
                    className="w-full bg-[#0A1D56] text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-900 transition-all shadow-lg"
                >
                    Save to Week {weekNumber}
                </button>
            </form>
        </div>
    );
};

export default AdminQuizForm;