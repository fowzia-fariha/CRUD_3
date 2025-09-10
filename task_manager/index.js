// index.js - Task Manager CRUD app (in-memory)
// Paste this entire file into E:\Web_Tech_Tasks\task_manager\index.js

const express = require('express');
const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

app.use(express.json());

// In-memory storage
let tasks = [];
let nextId = 1;

// Allowed statuses
const validStatuses = ['To Do', 'In Progress', 'Completed'];

// Root
app.get('/', (req, res) => res.send('Task Manager App is running!'));

// Create task
app.post('/tasks', (req, res) => {
  const { title, description, status } = req.body;

  // validation
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required and must be a non-empty string.' });
  }
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Allowed: ${validStatuses.join(', ')}` });
  }

  const task = {
    id: nextId++,
    title: title.trim(),
    description: description ? String(description).trim() : '',
    status: status || 'To Do',
    createdAt: new Date().toISOString()
  };

  tasks.push(task);
  res.status(201).json(task);
});

// Get all tasks with optional filtering, search, sort
// Examples:
//   /tasks?status=Completed
//   /tasks?q=keyword
//   /tasks?sort=-createdAt
app.get('/tasks', (req, res) => {
  let result = [...tasks];

  // filter by status
  if (req.query.status) {
    result = result.filter(t => t.status === req.query.status);
  }

  // search by q
  if (req.query.q) {
    const q = req.query.q.toLowerCase();
    result = result.filter(t =>
      t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
    );
  }

  // sort by field, prefix - for descending (e.g. ?sort=-createdAt)
  if (req.query.sort) {
    let key = req.query.sort;
    let desc = false;
    if (key.startsWith('-')) {
      desc = true;
      key = key.slice(1);
    }
    result.sort((a, b) => {
      if (a[key] < b[key]) return desc ? 1 : -1;
      if (a[key] > b[key]) return desc ? -1 : 1;
      return 0;
    });
  }

  res.json(result);
});

// Get single task
app.get('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find(t => t.id === id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

// Update task (full or partial)
app.put('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find(t => t.id === id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const { title, description, status } = req.body;

  if (status !== undefined && !validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Allowed: ${validStatuses.join(', ')}` });
  }

  if (title !== undefined) {
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title must be a non-empty string.' });
    }
    task.title = title.trim();
  }

  if (description !== undefined) task.description = String(description).trim();
  if (status !== undefined) task.status = status;

  task.updatedAt = new Date().toISOString();
  res.json(task);
});

// Delete task
app.delete('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });
  const removed = tasks.splice(idx, 1)[0];
  res.json(removed);
});

// Mark as completed (convenience)
app.post('/tasks/:id/complete', (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find(t => t.id === id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  task.status = 'Completed';
  task.updatedAt = new Date().toISOString();
  res.json(task);
});

// Health check
app.get('/health', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
