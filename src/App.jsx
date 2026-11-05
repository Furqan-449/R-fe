import { useState, useEffect } from 'react';

function App() {
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState('');
  const [dbStatus, setDbStatus] = useState('Checking connection...');
  const [statusColor, setStatusColor] = useState('#e67e22');

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await fetch(`${API_URL}/items`);
      if (!res.ok) throw new Error('Database connection or query failed');
      const data = await res.json();
      setItems(data);
      setDbStatus('Connected to MySQL');
      setStatusColor('#2ecc71');
    } catch (err) {
      setDbStatus(`Connection Error: Ensure MySQL is running & configured`);
      setStatusColor('#e74c3c');
    }
  };

  const handleInitDb = async () => {
    try {
      const res = await fetch(`${API_URL}/db/init`, { method: 'POST' });
      const data = await res.json();
      alert(data.message || data.error);
      fetchItems();
    } catch (err) {
      alert('Failed to trigger database configuration script.');
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItem.trim()) return;

    try {
      const res = await fetch(`${API_URL}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newItem })
      });
      if (res.ok) {
        setNewItem('');
        fetchItems();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (id) => {
    try {
      await fetch(`${API_URL}/items/${id}`, { method: 'DELETE' });
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px', background: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
      <h2 style={{ textAlign: 'center', color: '#2c3e50' }}>React + Node.js + MySQL App</h2>
      
      <div style={{ background: statusColor, color: '#fff', padding: '10px', borderRadius: '4px', marginBottom: '20px', textAlign: 'center', fontWeight: 'bold', transition: 'all 0.3s' }}>
        Status: {dbStatus}
      </div>

      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <button onClick={handleInitDb} style={{ padding: '8px 16px', background: '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          🛠️ Auto-Create MySQL Table
        </button>
      </div>

      <form onSubmit={handleAddItem} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <input 
          type="text" 
          value={newItem} 
          onChange={(e) => setNewItem(e.target.value)} 
          placeholder="Add a dummy item..." 
          style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
        />
        <button type="submit" style={{ padding: '10px 20px', background: '#2ecc71', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Add
        </button>
      </form>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {items.map(item => (
          <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', borderBottom: '1px solid #eee', alignItems: 'center' }}>
            <span>{item.name}</span>
            <button onClick={() => handleDeleteItem(item.id)} style={{ background: '#e74c3c', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>
              Delete
            </button>
          </li>
        ))}
        {items.length === 0 && <p style={{ textAlign: 'center', color: '#95a5a6' }}>No entries found in your database table.</p>}
      </ul>
    </div>
  );
}

export default App;
