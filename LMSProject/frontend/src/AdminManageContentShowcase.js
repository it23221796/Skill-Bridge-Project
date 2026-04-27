import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AdminManageContentShowcase = () => {
  const [items, setItems] = useState([]);

  const fetchData = async () => {
    const response = await axios.get('http://localhost:5000/api/content/all');
    setItems(response.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Delete this content item?')) {
      await axios.delete(`http://localhost:5000/api/content/${id}`);
      fetchData();
    }
  };

  return (
    <section className="admin-panel">
      <div className="hero-panel compact">
        <p className="eyebrow">Content library</p>
        <h1>Manage weekly course content</h1>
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
                  Week {item.weekNumber} • {item.contentType}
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

export default AdminManageContentShowcase;
