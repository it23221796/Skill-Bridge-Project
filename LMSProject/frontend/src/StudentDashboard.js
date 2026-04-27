import React, { useEffect, useState } from 'react';
import axios from 'axios';

const StudentDashboard = () => {
    const [lectures, setLectures] = useState([]);
    const [quizzes, setQuizzes] = useState([]);

    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [resLectures, resQuizzes] = await Promise.all([
                    axios.get('http://localhost:5000/api/content/all'),
                    axios.get('http://localhost:5000/api/quizzes/all'),
                ]);
                setLectures(resLectures.data);
                setQuizzes(resQuizzes.data);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        fetchAll();
    }, []);

    const renderWeek = (weekNum) => {
        const weeklyLectures = lectures.filter(
            (item) => item.weekNumber === weekNum && item.contentType === 'Lecture'
        );
        const weeklyQuiz = quizzes.find((q) => q.weekNumber === weekNum);

        return (
            <div key={weekNum} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-col h-full">
                <h2 className="text-2xl font-black mb-4">Week {weekNum}</h2>
                
                <div className="space-y-2 flex-grow">
                    <p className="text-xs font-bold text-gray-400 uppercase">Learning Material</p>
                    {weeklyLectures.map((lec, i) => (
                        <div key={i} className="p-3 bg-gray-50 rounded-lg border border-gray-100 text-sm font-medium">
                           📖 {lec.title} <span className="text-[10px] text-blue-500">({lec.contentType})</span>
                        </div>
                    ))}
                    {weeklyLectures.length === 0 && <p className="text-gray-300 italic text-sm">No lectures yet.</p>}
                </div>

                {/* Separate Quiz Button */}
                <div className="mt-6">
                    {weeklyQuiz ? (
                        <button className="w-full bg-[#0A1D56] text-white py-3 rounded-xl font-bold text-sm hover:bg-blue-900 transition">
                            Take Week {weekNum} Quiz
                        </button>
                    ) : (
                        <button className="w-full bg-gray-100 text-gray-400 py-3 rounded-xl font-bold text-sm cursor-not-allowed">
                            Quiz Locked
                        </button>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-7xl mx-auto p-6">
            <h1 className="text-4xl font-black text-[#0A1D56] mb-8">Course Modules</h1>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((num) => renderWeek(num))}
            </div>
        </div>
    );
};
export default StudentDashboard;
