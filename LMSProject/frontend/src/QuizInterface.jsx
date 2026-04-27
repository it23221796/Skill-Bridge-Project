import React, { useState, useEffect } from 'react';

const QuizInterface = ({ quizData }) => {
    const [currentIdx, setCurrentIdx] = useState(0);
    const [timeLeft, setTimeLeft] = useState(quizData.durationMinutes * 60);
    const [answers, setAnswers] = useState({});

    // Calculation for Progress Bar
    const totalQuestions = quizData.questions.length;
    const progress = ((currentIdx + 1) / totalQuestions) * 100;

    // Timer Logic
    useEffect(() => {
        if (timeLeft <= 0) alert("Time is up! Submitting...");
        const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    const handleNext = () => {
        if (currentIdx < totalQuestions - 1) setCurrentIdx(currentIdx + 1);
    };

    const formatTime = (s) => {
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <div className="max-w-4xl mx-auto my-10 p-6 bg-white shadow-xl rounded-lg">
            {/* Header & Timer */}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-blue-900">{quizData.title}</h2>
                <div className="text-xl font-mono bg-red-100 text-red-600 px-4 py-2 rounded">
                    Time: {formatTime(timeLeft)}
                </div>
            </div>

            {/* PROGRESS BAR */}
            <div className="w-full bg-gray-200 h-4 rounded-full mb-8">
                <div 
                    className="bg-blue-600 h-4 rounded-full transition-all duration-500" 
                    style={{ width: `${progress}%` }}
                ></div>
            </div>

            {/* Question Card */}
            <div className="p-6 border rounded-lg bg-gray-50">
                <p className="text-sm text-gray-500 mb-2">Question {currentIdx + 1} of {totalQuestions}</p>
                <h3 className="text-xl mb-6">{quizData.questions[currentIdx].questionText}</h3>
                
                <div className="grid gap-4">
                    {quizData.questions[currentIdx].options.map((opt, i) => (
                        <button 
                            key={i}
                            className="p-4 text-left border rounded hover:bg-blue-50 hover:border-blue-300 transition"
                            onClick={() => setAnswers({...answers, [currentIdx]: i})}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between mt-8">
                <button 
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx(currentIdx - 1)}
                    className="px-6 py-2 bg-gray-300 rounded disabled:opacity-50"
                >
                    Previous
                </button>
                <button 
                    onClick={handleNext}
                    className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                    {currentIdx === totalQuestions - 1 ? "Finish & Submit" : "Save & Next"}
                </button>
            </div>
        </div>
    );
};

export default QuizInterface;