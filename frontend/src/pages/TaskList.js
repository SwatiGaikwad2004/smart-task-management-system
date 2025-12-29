import { useState, useEffect, useContext } from "react";
import { getTasks, deleteTask } from "../services/api";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const { logoutUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await getTasks({ status, search });
      setTasks(res.data);
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTasks(); }, [status, search]);

  const handleDelete = async id => {
    if (!window.confirm('Delete task?')) return;
    try {
      await deleteTask(id);
      fetchTasks();
    } catch (err) { alert(err.response?.data?.message || err.message); }
  };

  const getPriorityColor = priority => {
    switch (priority) {
      case 'High': return '#ef4444';
      case 'Medium': return '#fbbf24';
      case 'Low': return '#22c55e';
      default: return '#ccc';
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={{ ...styles.btn, ...styles.logoutBtn }} onClick={logoutUser}>Logout</button>
        <button style={{ ...styles.btn, ...styles.addBtn }} onClick={() => navigate("/task/new")}>Add Task</button>
      </div>

      <div style={styles.filters}>
        <input
          placeholder="Search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={styles.input}
        />
        <select value={status} onChange={e => setStatus(e.target.value)} style={styles.select}>
          <option value="">All</option>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
      </div>

      {loading ? <p style={{ textAlign: 'center' }}>Loading...</p> :
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={{ width: '40%', textAlign: 'left' }}>Title</th>
              <th style={{ width: '15%', textAlign: 'center' }}>Priority</th>
              <th style={{ width: '15%', textAlign: 'center' }}>Status</th>
              <th style={{ width: '20%', textAlign: 'center' }}>Created</th>
              <th style={{ width: '10%', textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(t => (
              <tr key={t._id} style={styles.row}>
                <td style={{ textAlign: 'left', paddingLeft: '8px' }}>{t.title}</td>
                <td style={{ textAlign: 'center' }}>
                  <span style={{ ...styles.badge, backgroundColor: getPriorityColor(t.priority) }}>
                    {t.priority}
                  </span>
                </td>
                <td style={{ textAlign: 'center' }}>{t.status}</td>
                <td style={{ textAlign: 'center' }}>{new Date(t.createdAt).toLocaleString()}</td>
                <td style={{ textAlign: 'center' }}>
                  <button
                    style={{ ...styles.actionBtn, ...styles.editBtn }}
                    onClick={() => navigate(`/task/${t._id}`)}
                  >
                    Edit
                  </button>
                  <button
                    style={{ ...styles.actionBtn, ...styles.deleteBtn }}
                    onClick={() => handleDelete(t._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '900px',
    margin: '40px auto',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
    fontSize: '18px',
    backgroundColor: '#f9fafb',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  header: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginBottom: '20px',
  },
  btn: {
    padding: '8px 16px',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
  },
  logoutBtn: { backgroundColor: '#ef4444', color: '#fff' },
  addBtn: { backgroundColor: '#4f46e5', color: '#fff' },
  filters: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    flexWrap: 'wrap',
  },
  input: {
    flex: 1,
    padding: '8px 12px',
    borderRadius: '5px',
    border: '1px solid #ccc',
    fontSize: '16px',
  },
  select: {
    padding: '8px 12px',
    borderRadius: '5px',
    border: '1px solid #ccc',
    fontSize: '16px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: '#fff',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
  },
  row: {
    borderBottom: '1px solid #e5e7eb',
    height: '50px',
  },
  badge: {
    color: '#fff',
    padding: '4px 10px',
    borderRadius: '5px',
    fontWeight: 'bold',
    fontSize: '14px',
  },
  actionBtn: {
    padding: '6px 12px',       // same size
    borderRadius: '4px',
    fontSize: '14px',
    cursor: 'pointer',
    minWidth: '70px',          // uniform width
  },
  editBtn: { 
    backgroundColor: '#3b82f6', 
    color: '#fff', 
    border: 'none',
    marginRight: '0.3cm',   // 0.3 cm space between Edit and Delete
},

  deleteBtn: { 
    backgroundColor: '#ef4444', 
    color: '#fff', 
    border: 'none',
  },
};
