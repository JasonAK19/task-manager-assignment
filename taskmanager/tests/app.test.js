const request = require('supertest');
const fs = require('fs').promises;
const path = require('path');

// Create a test version of the app
const express = require('express');
const cors = require('cors');

const app = express();
const TASKS_FILE = path.join(__dirname, 'test-tasks.json');

app.use(cors());
app.use(express.json());

// Helper functions
async function readTasks() {
  try {
    const data = await fs.readFile(TASKS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

async function writeTasks(tasks) {
  await fs.writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2));
}

// Test routes (simplified versions)
app.get('/tasks', async (req, res) => {
  const tasks = await readTasks();
  res.json(tasks);
});

app.post('/tasks', async (req, res) => {
  const { title } = req.body;
  
  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }

  const tasks = await readTasks();
  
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
});

app.patch('/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const tasks = await readTasks();
  
  const taskIndex = tasks.findIndex(task => task.id === id);
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  tasks[taskIndex].status = 'completed';
  await writeTasks(tasks);
  res.json(tasks[taskIndex]);
});

// Test helper functions
function filterTasks(tasks, filter) {
  switch (filter) {
    case 'pending':
      return tasks.filter(task => task.status === 'pending');
    case 'completed':
      return tasks.filter(task => task.status === 'completed');
    default:
      return tasks;
  }
}

describe('Task Manager API', () => {
  beforeEach(async () => {
    // Clean up test file before each test
    try {
      await fs.unlink(TASKS_FILE);
    } catch (error) {
      // File doesn't exist, that's fine
    }
  });

  afterAll(async () => {
    // Clean up test file after all tests
    try {
      await fs.unlink(TASKS_FILE);
    } catch (error) {
      // File doesn't exist, that's fine
    }
  });

  describe('GET /tasks', () => {
    test('should return empty array when no tasks exist', async () => {
      const response = await request(app).get('/tasks');
      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    test('should return all tasks', async () => {
      // Add a task first
      await request(app)
        .post('/tasks')
        .send({ title: 'Test Task' });

      const response = await request(app).get('/tasks');
      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].title).toBe('Test Task');
      expect(response.body[0].status).toBe('pending');
    });
  });

  describe('POST /tasks', () => {
    test('should create a new task successfully', async () => {
      const taskData = { title: 'Complete assignment' };
      const response = await request(app)
        .post('/tasks')
        .send(taskData);

      expect(response.status).toBe(201);
      expect(response.body.title).toBe('Complete assignment');
      expect(response.body.status).toBe('pending');
      expect(response.body.id).toBeDefined();
      expect(response.body.createdAt).toBeDefined();
    });

    test('should reject empty title', async () => {
      const response = await request(app)
        .post('/tasks')
        .send({ title: '' });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Title is required');
    });

    test('should reject whitespace-only title', async () => {
      const response = await request(app)
        .post('/tasks')
        .send({ title: '   ' });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Title is required');
    });

    test('should reject duplicate titles', async () => {
      const taskData = { title: 'Duplicate Task' };
      
      // Create first task
      await request(app).post('/tasks').send(taskData);
      
      // Try to create duplicate
      const response = await request(app).post('/tasks').send(taskData);
      
      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Task with this title already exists');
    });

    test('should trim whitespace from title', async () => {
      const response = await request(app)
        .post('/tasks')
        .send({ title: '  Trimmed Task  ' });

      expect(response.status).toBe(201);
      expect(response.body.title).toBe('Trimmed Task');
    });
  });

  describe('PATCH /tasks/:id', () => {
    test('should mark task as completed', async () => {
      // Create a task first
      const createResponse = await request(app)
        .post('/tasks')
        .send({ title: 'Task to complete' });
      
      const taskId = createResponse.body.id;

      // Mark it as completed
      const response = await request(app)
        .patch(`/tasks/${taskId}`)
        .send();

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('completed');
      expect(response.body.id).toBe(taskId);
    });

    test('should return 404 for non-existent task', async () => {
      const response = await request(app)
        .patch('/tasks/nonexistent')
        .send();

      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Task not found');
    });
  });
});

describe('Task Filter Logic', () => {
  const sampleTasks = [
    { id: '1', title: 'Task 1', status: 'pending', createdAt: '2024-01-01' },
    { id: '2', title: 'Task 2', status: 'completed', createdAt: '2024-01-02' },
    { id: '3', title: 'Task 3', status: 'pending', createdAt: '2024-01-03' },
    { id: '4', title: 'Task 4', status: 'completed', createdAt: '2024-01-04' }
  ];

  test('should return all tasks for "all" filter', () => {
    const result = filterTasks(sampleTasks, 'all');
    expect(result).toHaveLength(4);
  });

  test('should return only pending tasks for "pending" filter', () => {
    const result = filterTasks(sampleTasks, 'pending');
    expect(result).toHaveLength(2);
    expect(result.every(task => task.status === 'pending')).toBe(true);
  });

  test('should return only completed tasks for "completed" filter', () => {
    const result = filterTasks(sampleTasks, 'completed');
    expect(result).toHaveLength(2);
    expect(result.every(task => task.status === 'completed')).toBe(true);
  });

  test('should handle empty task list', () => {
    expect(filterTasks([], 'all')).toHaveLength(0);
    expect(filterTasks([], 'pending')).toHaveLength(0);
    expect(filterTasks([], 'completed')).toHaveLength(0);
  });
});

module.exports = app;
