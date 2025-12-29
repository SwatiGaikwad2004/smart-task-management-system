import { useState, useEffect } from "react";
import { createTask, updateTask, getTasks } from "../services/api";
import { useNavigate, useParams } from "react-router-dom";

export default function TaskForm() {
  const [form, setForm] = useState({ title: '', description: '', priority: 'Low', status: 'Pending' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    if (id) {
      const fetchTask = async () => {
        try {
          const res = await getTasks();
          const task = res.data.find(t => t._id === id);
          if (task) setForm({ title: task.title, description: task.description, priority: task.priority, status: task.status });
        } catch (err) {
          alert(err.response?.data?.message || err.message);
        }
      }
      fetchTask();
    }
  }, [id]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.title.length < 5) return alert("Title min 5 chars");
    if (form.status === 'Pending' && form.status === 'Completed') return alert("Cannot move Completed → Pending");

    try {
      setLoading(true);
      if (id) await updateTask(id, form);
      else await createTask(form);
      navigate("/tasks");
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h2 style={styles.title}>{id ? 'Edit Task' : 'Add Task'}</h2>
        <input
          name="title"
          placeholder="Title"
          value={form.title}
          onChange={handleChange}
          required
          style={styles.input}
        />
        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          style={{ ...styles.input, height: '80px' }}
        ></textarea>
        <select name="priority" value={form.priority} onChange={handleChange} style={styles.input}>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
        <select name="status" value={form.status} onChange={handleChange} style={styles.input}>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? 'Loading...' : 'Submit'}
        </button>
      </form>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '80vh',
    backgroundColor: '#f0f4f8',
    padding: '20px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    padding: '25px',
    borderRadius: '10px',
    backgroundColor: '#ffffff',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    width: '350px',
  },
  title: {
    textAlign: 'center',
    marginBottom: '20px',
    color: '#333',
  },
  input: {
    padding: '10px',
    margin: '10px 0',
    borderRadius: '5px',
    border: '1px solid #ccc',
    fontSize: '16px',
  },
  button: {
    padding: '10px',
    marginTop: '15px',
    borderRadius: '5px',
    border: 'none',
    backgroundColor: '#4f46e5',
    color: '#fff',
    fontSize: '16px',
    cursor: 'pointer',
  },
};
