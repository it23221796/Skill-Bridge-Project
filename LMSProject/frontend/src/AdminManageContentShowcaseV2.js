import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AdminManageContentShowcaseV2 = () => {
  const [items, setItems] = useState([]);
  const [loadError, setLoadError] = useState('');

  const fetchData = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/content/all');
      setItems(response.data);
      setLoadError('');
    } catch (error) {
      console.error('Error fetching content library:', error);
      setItems([]);
      setLoadError('We could not load the content library right now.');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Delete this content item?')) {
      try {
        await axios.delete(`http://localhost:5000/api/content/${id}`);
        fetchData();
      } catch (error) {
        console.error('Error deleting content item:', error);
        setLoadError('Delete failed. Please try again after the backend is running.');
      }
    }
  };

  return (
    <section className="admin-panel">
      <div className="hero-panel compact">
        <p className="eyebrow">Content library</p>
        <h1>Manage weekly course content</h1>
        {loadError && <p className="quiz-warning">{loadError}</p>}
      </div>

      <div className="history-panel">
        <div className="history-header">
          <h3>Published Items</h3>
          <span>{items.length} total</span>
        </div>

        <div className="history-list">
          {items.map((item) => (
            <article key={item._id} className="history-item">
              <div>
                <h4>{item.title}</h4>
                <p>
                  Year {item.studyYear} | {item.subjectTitle} | Week {item.weekNumber} | {item.contentType}
                </p>
              </div>
              <div className="history-actions">
                <button type="button" className="secondary-action">
                  Edit
                </button>
                <button type="button" className="danger-action" onClick={() => handleDelete(item._id)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AdminManageContentShowcaseV2;
