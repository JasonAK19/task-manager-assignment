const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const TASKS_FILE = path.join(__dirname, 'data', 'tasks.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Ensure data directory and file exist
async function ensureDataFile() {
  try {
    await fs.mkdir(path.dirname(TASKS_FILE), { recursive: true });
    try {
      await fs.access(TASKS_FILE);
    } catch {
      await fs.writeFile(TASKS_FILE, JSON.stringify([]));
    }
  } catch (error) {
    console.error('Error creating data file:', error);
  }
}

// Helper functions
async function readTasks() {
  try {
    const data = await fs.readFile(TASKS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading tasks:', error);
    return [];
  }
}

async function writeTasks(tasks) {
  try {
    await fs.writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2));
  } catch (error) {
    console.error('Error writing tasks:', error);
    throw error;
  }
}

// API Routes

// GET /tasks - Get all tasks
app.get('/tasks', async (req, res) => {
  try {
    const tasks = await readTasks();
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// POST /tasks - Add new task
app.post('/tasks', async (req, res) => {
  try {
    const { title } = req.body;
    
    // Validation
    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required' });
    }

    const tasks = await readTasks();
    
    // Check for duplicate titles
    if (tasks.some(task => task.title.toLowerCase() === title.trim().toLowerCase())) {
      return res.status(400).json({ error: 'Task with this title already exists' });
    }

    const newTask = {
      id: Date.now().toString(),
      title: title.trim(),
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    await writeTasks(tasks);
    
    res.status(201).json(newTask);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// PATCH /tasks/:id - Mark task as complete
app.patch('/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const tasks = await readTasks();
    
    const taskIndex = tasks.findIndex(task => task.id === id);
    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }

    tasks[taskIndex].status = 'completed';
    await writeTasks(tasks);
    
    res.json(tasks[taskIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
async function startServer() {
  await ensureDataFile();
  app.listen(PORT, () => {
    console.log(`Task Manager server running on http://localhost:${PORT}`);
  });
}

startServer();

module.exports = app; // For testing
