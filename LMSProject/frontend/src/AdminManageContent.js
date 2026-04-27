import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminManageContent = () => {
    const [items, setItems] = useState([]);

    // 1. Fetch everything (Lectures and Quizzes)
    const fetchData = async () => {
        const res = await axios.get('http://localhost:5000/api/content/all');
        setItems(res.data);
    };

    useEffect(() => { fetchData(); }, []);

    // 2. Delete Logic
    const handleDelete = async (id) => {
        if(window.confirm("Are you sure you want to delete this?")) {
            await axios.delete(`http://localhost:5000/api/content/${id}`);
            fetchData(); // Refresh list after deleting
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-[#0A1D56]">Manage Course Content</h2>
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="border-b-2 border-gray-100 text-gray-400 uppercase text-xs">
                        <th className="py-3">Week</th>
                        <th className="py-3">Type</th>
                        <th className="py-3">Title</th>
                        <th className="py-3 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map((item) => (
                        <tr key={item._id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                            <td className="py-4 font-bold">Week {item.weekNumber}</td>
                            <td className="py-4">
                                <span className={`px-2 py-1 rounded text-xs font-bold ${item.contentType === 'Quiz' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                                    {item.contentType}
                                </span>
                            </td>
                            <td className="py-4 font-medium">{item.title}</td>
                            <td className="py-4 text-right space-x-2">
                                <button className="text-blue-500 hover:underline">Edit</button>
                                <button onClick={() => handleDelete(item._id)} className="text-red-500 hover:underline">Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AdminManageContent;