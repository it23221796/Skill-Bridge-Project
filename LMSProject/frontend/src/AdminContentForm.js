const [content, setContent] = useState({ title: '', week: 1, type: 'Lecture' });

const handleAddContent = async () => {
    try {
        await axios.post('http://localhost:5000/api/content/add', content);
        alert(`Added ${content.type} to Week ${content.week}`);
    } catch (err) { console.error(err); }
};

// In your JSX:
<div className="bg-white p-6 rounded-xl shadow-md mb-8">
    <h3 className="text-xl font-bold mb-4">Add Weekly Lecture/Lab</h3>
    <input 
        type="text" placeholder="Title (e.g. Intro to HCI)" 
        className="border p-2 mr-2 rounded"
        onChange={(e) => setContent({...content, title: e.target.value})}
    />
    <select className="border p-2 mr-2 rounded" onChange={(e) => setContent({...content, week: Number(e.target.value)})}>
        <option value="1">Week 1</option>
        <option value="2">Week 2</option>
    </select>
    <button onClick={handleAddContent} className="bg-blue-600 text-white px-4 py-2 rounded">Save Content</button>
</div>