import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const QuizInterface = () => {
    const [quizData, setQuizData] = useState(null);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);
    const [loading, setLoading] = useState(true);
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [isFinished, setIsFinished] = useState(false);
    const [finalScore, setFinalScore] = useState(0);
    const [saveError, setSaveError] = useState('');

    // The timer only needs the latest countdown state from this component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/quizzes/all`);
                if (response.data.length > 0) {
                    const firstQuiz = response.data[0];
                    setQuizData(firstQuiz);
                    setTimeLeft((firstQuiz.durationMinutes || 0) * 60);
                }
            } catch (err) {
                console.error('Error fetching quiz', err);
            } finally {
                setLoading(false);
            }
        };
        fetchQuiz();
    }, []);

    useEffect(() => {
        if (loading || isFinished || !quizData || timeLeft <= 0) {
            if (timeLeft === 0 && !isFinished && quizData) {
                calculateResult();
            }
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, loading, isFinished, quizData]);

    const calculateResult = async () => {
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
            setSaveError('');
            await axios.post(`${API_BASE_URL}/quizzes/save-result`, {
                userId: 'Guest_Student',
                quizId: quizData._id,
                quizTitle: quizData.title,
                score,
                totalQuestions: quizData.questions.length,
                percentage,
            });
        } catch (err) {
            console.error('Error saving result', err);
            setSaveError('Quiz finished, but we could not save your score history.');
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    if (loading) return <div className="p-10 text-center font-bold text-blue-800">Loading SkillBridge Quiz...</div>;
    
    if (!quizData) return <div className="p-10 text-center text-red-500">No quizzes available. Please add one in the admin panel.</div>;

    if (isFinished) {
        const percentage = Math.round((finalScore / quizData.questions.length) * 100);
        return (
            <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-2xl text-center mt-10 border border-gray-100">
                <h2 className="text-3xl font-bold text-blue-900 mb-2">Quiz Completed</h2>
                <p className="text-gray-500 mb-6">{quizData.title}</p>
                
                <div className={`text-6xl font-black mb-4 ${percentage >= 50 ? 'text-green-500' : 'text-red-500'}`}>
                    {percentage}%
                </div>
                
                <p className="text-lg text-gray-700 mb-6">
                    You scored <span className="font-bold">{finalScore}</span> out of <span className="font-bold">{quizData.questions.length}</span>
                </p>

                {saveError && (
                    <div className="bg-yellow-100 text-yellow-800 p-4 rounded-xl font-bold mb-6">
                        {saveError}
                    </div>
                )}

                {percentage >= 50 ? (
                    <div className="bg-green-100 text-green-800 p-4 rounded-xl font-bold mb-6">🎉 Congratulations! You Passed!</div>
                ) : (
                    <div className="bg-red-100 text-red-800 p-4 rounded-xl font-bold mb-6">Keep practicing! You can do better.</div>
                )}

                <button 
                    onClick={() => window.location.reload()} 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition duration-200"
                >
                    Try Again / Back
                </button>
            </div>
        );
    }

    // 5. LIVE PROGRESS CALCULATION
    const progress = ((currentIdx + 1) / quizData.questions.length) * 100;

    return (
        <div className="max-w-4xl mx-auto mt-10 p-4 md:p-8">
            {/* Header with Title and Timer */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-blue-900">{quizData.title}</h1>
                    <p className="text-gray-500 text-sm">Question {currentIdx + 1} of {quizData.questions.length}</p>
                </div>
                <div className={`text-xl font-mono font-bold px-4 py-2 rounded-full border-2 ${timeLeft < 60 ? 'text-red-600 border-red-600 animate-pulse' : 'text-blue-600 border-blue-600'}`}>
                    ⏱ {formatTime(timeLeft)}
                </div>
            </div>

            {/* PROGRESS BAR - Updates while user works */}
            <div className="mb-8">
                <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
                    <div 
                        className="bg-gradient-to-r from-blue-600 to-blue-400 h-3 rounded-full transition-all duration-500 ease-out" 
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
                <div className="flex justify-between mt-2">
                    <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">Progress</span>
                    <span className="text-xs font-bold text-blue-700">{Math.round(progress)}%</span>
                </div>
            </div>

            {/* QUESTION CARD */}
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10 border border-gray-50">
                <h2 className="text-xl md:text-2xl font-medium text-gray-800 mb-8 leading-relaxed">
                    {quizData.questions[currentIdx].questionText}
                </h2>

                {/* OPTIONS LIST */}
                <div className="grid gap-4 mb-10">
                    {quizData.questions[currentIdx].options.map((option, i) => (
                        <button 
                            key={i}
                            onClick={() => setSelectedAnswers({ ...selectedAnswers, [currentIdx]: i })}
                            className={`w-full p-5 text-left rounded-xl border-2 transition-all duration-200 ${
                                selectedAnswers[currentIdx] === i 
                                ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-100' 
                                : 'border-gray-100 hover:border-gray-300 hover:bg-gray-50'
                            }`}
                        >
                            <div className="flex items-center">
                                <div className={`w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center ${selectedAnswers[currentIdx] === i ? 'border-blue-600 bg-blue-600' : 'border-gray-300'}`}>
                                    {selectedAnswers[currentIdx] === i && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                </div>
                                <span className={`text-lg ${selectedAnswers[currentIdx] === i ? 'text-blue-900 font-bold' : 'text-gray-700'}`}>
                                    {option}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>

                {/* NAVIGATION BUTTONS */}
                <div className="flex justify-between items-center">
                    <button 
                        disabled={currentIdx === 0}
                        onClick={() => setCurrentIdx(currentIdx - 1)}
                        className="px-6 py-2 text-gray-500 font-bold hover:text-blue-600 disabled:opacity-0 transition"
                    >
                        ← Previous
                    </button>
                    
                    <button 
                        disabled={selectedAnswers[currentIdx] === undefined}
                        onClick={() => {
                            if (currentIdx < quizData.questions.length - 1) {
                                setCurrentIdx(currentIdx + 1);
                            } else {
                                calculateResult();
                            }
                        }}
                        className={`px-10 py-3 rounded-xl font-bold text-white shadow-lg transition duration-200 ${
                            selectedAnswers[currentIdx] === undefined 
                            ? 'bg-gray-300 cursor-not-allowed' 
                            : 'bg-blue-600 hover:bg-blue-700 transform hover:-translate-y-1'
                        }`}
                    >
                        {currentIdx === quizData.questions.length - 1 ? "Finish & See Results" : "Save & Next →"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default QuizInterface;
