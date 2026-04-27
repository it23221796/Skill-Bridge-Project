import React, { useState, useEffect } from 'react';
import axios from 'axios';

const StudentProfile = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                // Using 'Guest_Student' as a placeholder until login is implemented
                const res = await axios.get('http://localhost:5000/api/quizzes/user-results/Guest_Student');
                setHistory(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching progress", err);
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    // Logic for the stats dashboard
    const totalQuizzes = history.length;
    const averageScore = totalQuizzes > 0 
        ? Math.round(history.reduce((acc, curr) => acc + curr.percentage, 0) / totalQuizzes) 
        : 0;

    if (loading) return <div className="p-10 text-center font-bold text-blue-800">Loading your progress...</div>;

    return (
        <div className="max-w-5xl mx-auto p-6 bg-gray-50 min-h-screen rounded-xl">
            {/* 1. Dashboard Header */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
                <h1 className="text-3xl font-bold text-blue-900">Student Dashboard</h1>
                <p className="text-gray-500 font-medium">SkillBridge Assessment & Progress Tracker</p>
            </div>

            {/* 2. Visual Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white p-6 rounded-2xl shadow-lg">
                    <p className="text-blue-100 text-sm uppercase font-bold tracking-wider">Assessments Completed</p>
                    <h2 className="text-5xl font-black mt-2">{totalQuizzes}</h2>
                </div>
                <div className="bg-white border-2 border-blue-100 p-6 rounded-2xl shadow-sm">
                    <p className="text-gray-400 text-sm uppercase font-bold tracking-wider">Overall Proficiency</p>
                    <h2 className="text-5xl font-black mt-2 text-blue-600">{averageScore}%</h2>
                    <div className="w-full bg-gray-100 h-2 rounded-full mt-4">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${averageScore}%` }}></div>
                    </div>
                </div>
            </div>

            {/* 3. Detailed History List */}
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <span className="bg-blue-100 p-2 rounded-lg mr-3">📜</span> Quiz History
            </h3>
            
            <div className="space-y-4">
                {history.length > 0 ? (
                    history.map((item, index) => (
                        <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-center hover:shadow-md transition-shadow">
                            <div className="mb-4 md:mb-0 text-center md:text-left">
                                <h4 className="font-bold text-xl text-blue-950">{item.quizTitle}</h4>
                                <p className="text-sm text-gray-400 font-medium mt-1">
                                    📅 {new Date(item.completedAt).toLocaleDateString(undefined, { dateStyle: 'long' })}
                                </p>
                            </div>
                            
                            <div className="flex items-center space-x-10">
                                <div className="text-center">
                                    <p className="text-xs uppercase font-bold text-gray-400 mb-1">Score</p>
                                    <p className="text-lg font-bold text-gray-700">{item.score} / {item.totalQuestions}</p>
                                </div>
                                <div className="text-right">
                                    <div className={`text-3xl font-black px-4 py-2 rounded-xl ${item.percentage >= 50 ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                                        {item.percentage}%
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center p-16 bg-white rounded-3xl border-2 border-dashed border-gray-200">
                        <p className="text-gray-400 text-lg">No quizzes completed yet. Go take an assessment!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentProfile;