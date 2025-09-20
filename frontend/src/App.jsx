import React, { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

const API_URL = 'https://ali-ka-backend.vercel.app/api/todos';

function App() {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState([]);
  const [editId, setEditId] = useState(null); // store _id of todo

  // load todos from backend on mount
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const res = await axios.get(API_URL);
      setTasks(res.data);
    } catch (err) {
      console.error('Fetch todos error', err);
    }
  };

  const addTask = async () => {
    if (task.trim() === '') return;

    try {
      if (editId) {
        // update existing todo
        const res = await axios.put(`${API_URL}/${editId}`, { title: task });
        setTasks(tasks.map((t) => (t._id === editId ? res.data : t)));
        setEditId(null);
      } else {
        // add new todo
        const res = await axios.post(API_URL, { title: task });
        setTasks([res.data, ...tasks]);
      }
      setTask('');
    } catch (err) {
      console.error('Add/Update error', err);
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setTasks(tasks.filter((t) => t._id !== id));
    } catch (err) {
      console.error('Delete error', err);
    }
  };

  const editTask = (id, currentTitle) => {
    setTask(currentTitle);
    setEditId(id);
  };

  const markDone = async (todo) => {
    try {
      const res = await axios.put(`${API_URL}/${todo._id}`, {
        completed: !todo.completed,
      });
      setTasks(tasks.map((t) => (t._id === todo._id ? res.data : t)));
    } catch (err) {
      console.error('Toggle error', err);
    }
  };

  return (
    <div className="main-box">
      <h2 className="text-center text-white mb-4">My Todo List</h2>

      <div className="input-group mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Type a task"
          value={task}
          onChange={(e) => setTask(e.target.value)}
        />
        <button className="btn btn-light" onClick={addTask}>
          {editId ? 'Update' : 'Add'}
        </button>
      </div>

      <ul className="list-group">
        {tasks.map((item) => (
          <li
            key={item._id}
            className="list-group-item d-flex justify-content-between align-items-center"
          >
            <span
              style={{
                textDecoration: item.completed ? 'line-through' : 'none',
                cursor: 'pointer',
              }}
              onClick={() => markDone(item)}
            >
              {item.title}
            </span>
            <div>
              <button
                className="btn btn-sm btn-warning me-2"
                onClick={() => editTask(item._id, item.title)}
              >
                Edit
              </button>
              <button
                className="btn btn-sm btn-danger"
                onClick={() => deleteTask(item._id)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
