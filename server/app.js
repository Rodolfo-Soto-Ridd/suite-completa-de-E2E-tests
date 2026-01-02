// ***********************************************
// Servidor Express Simple para Testing
// ***********************************************

const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// In-memory storage
let users = [];
let todos = [];
let currentUserId = 1;
let currentTodoId = 1;

// Helper: Find user by email
const findUserByEmail = (email) => users.find(u => u.email === email);

// Helper: Authenticate
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'No autorizado' });
  }
  
  const user = users.find(u => u.token === token);
  if (!user) {
    return res.status(401).json({ error: 'Token inválido' });
  }
  
  req.user = user;
  next();
};

// ============================================
// AUTH ROUTES
// ============================================

// Register
app.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;
  
  // Validaciones
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Todos los campos son requeridos' });
  }
  
  if (findUserByEmail(email)) {
    return res.status(400).json({ error: 'Este email ya está registrado' });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ 
      error: 'La contraseña debe tener al menos 8 caracteres' 
    });
  }
  
  // Crear usuario
  const newUser = {
    id: currentUserId++,
    username,
    email,
    password, // En producción: hash the password!
    token: `token_${Date.now()}_${Math.random()}`,
    createdAt: new Date().toISOString(),
  };
  
  users.push(newUser);
  
  res.status(201).json({
    user: {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
    },
    token: newUser.token,
  });
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña son requeridos' });
  }
  
  const user = findUserByEmail(email);
  
  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Email o contraseña incorrectos' });
  }
  
  res.json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
    },
    token: user.token,
  });
});

// Logout
app.post('/api/auth/logout', authenticate, (req, res) => {
  res.json({ message: 'Logout exitoso' });
});

// ============================================
// TODO ROUTES
// ============================================

// Get all todos
app.get('/api/todos', authenticate, (req, res) => {
  const userTodos = todos.filter(t => t.userId === req.user.id);
  res.json(userTodos);
});

// Create todo
app.post('/api/todos', authenticate, (req, res) => {
  const { title, completed = false } = req.body;
  
  if (!title || title.trim() === '') {
    return res.status(400).json({ 
      error: 'El título de la tarea no puede estar vacío' 
    });
  }
  
  if (title.length > 200) {
    return res.status(400).json({ 
      error: 'El título no puede exceder 200 caracteres' 
    });
  }
  
  const newTodo = {
    id: currentTodoId++,
    userId: req.user.id,
    title: title.trim(),
    completed,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  todos.push(newTodo);
  
  res.status(201).json(newTodo);
});

// Update todo
app.put('/api/todos/:id', authenticate, (req, res) => {
  const todoId = parseInt(req.params.id);
  const { title, completed } = req.body;
  
  const todo = todos.find(t => t.id === todoId && t.userId === req.user.id);
  
  if (!todo) {
    return res.status(404).json({ error: 'Tarea no encontrada' });
  }
  
  if (title !== undefined) {
    if (title.trim() === '') {
      return res.status(400).json({ 
        error: 'El título no puede estar vacío' 
      });
    }
    todo.title = title.trim();
  }
  
  if (completed !== undefined) {
    todo.completed = completed;
  }
  
  todo.updatedAt = new Date().toISOString();
  
  res.json(todo);
});

// Delete todo
app.delete('/api/todos/:id', authenticate, (req, res) => {
  const todoId = parseInt(req.params.id);
  const todoIndex = todos.findIndex(
    t => t.id === todoId && t.userId === req.user.id
  );
  
  if (todoIndex === -1) {
    return res.status(404).json({ error: 'Tarea no encontrada' });
  }
  
  todos.splice(todoIndex, 1);
  
  res.json({ message: 'Tarea eliminada correctamente' });
});

// ============================================
// TEST HELPERS (Solo para testing)
// ============================================

app.post('/api/test/cleanup', (req, res) => {
  users = [];
  todos = [];
  currentUserId = 1;
  currentTodoId = 1;
  res.json({ message: 'Data cleaned' });
});

app.post('/api/test/seed-user', (req, res) => {
  const { username, email, password } = req.body;
  
  const newUser = {
    id: currentUserId++,
    username: username || 'testuser',
    email: email || 'test@example.com',
    password: password || 'Test123!',
    token: `token_${Date.now()}_${Math.random()}`,
    createdAt: new Date().toISOString(),
  };
  
  users.push(newUser);
  
  res.status(201).json({
    user: {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
    },
    token: newUser.token,
  });
});

app.post('/api/test/seed', authenticate, (req, res) => {
  const { todos: seedTodos } = req.body;
  
  if (!Array.isArray(seedTodos)) {
    return res.status(400).json({ error: 'todos debe ser un array' });
  }
  
  const newTodos = seedTodos.map(todo => ({
    id: currentTodoId++,
    userId: req.user.id,
    title: todo.title,
    completed: todo.completed || false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));
  
  todos.push(...newTodos);
  
  res.status(201).json(newTodos);
});

// ============================================
// HTML PAGES
// ============================================

// Serve HTML files
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Todo App - Testing</title>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 600px;
          margin: 50px auto;
          padding: 20px;
          text-align: center;
        }
        a {
          display: inline-block;
          margin: 10px;
          padding: 10px 20px;
          background: #007bff;
          color: white;
          text-decoration: none;
          border-radius: 5px;
        }
        a:hover {
          background: #0056b3;
        }
      </style>
    </head>
    <body>
      <h1>Todo App - E2E Testing</h1>
      <p>Aplicación de prueba para Cypress E2E Tests</p>
      <div>
        <a href="/login">Login</a>
        <a href="/register">Register</a>
        <a href="/todos">Todos</a>
      </div>
    </body>
    </html>
  `);
});

app.get('/login', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Login</title>
      <style>
        body { font-family: Arial; max-width: 400px; margin: 50px auto; padding: 20px; }
        input, button { width: 100%; padding: 10px; margin: 10px 0; box-sizing: border-box; }
        button { background: #007bff; color: white; border: none; cursor: pointer; }
        .error { color: red; margin: 10px 0; }
        a { color: #007bff; }
      </style>
    </head>
    <body>
      <h1>Login</h1>
      <form data-cy="login-form" onsubmit="handleLogin(event)">
        <input type="email" data-cy="email-input" placeholder="Email" required />
        <input type="password" data-cy="password-input" placeholder="Password" required />
        <button type="submit" data-cy="login-button">Login</button>
      </form>
      <div class="error" data-cy="error-message" style="display:none;"></div>
      <p><a href="/register" data-cy="register-link">Register</a> | <a href="/forgot-password" data-cy="forgot-password-link">Forgot Password?</a></p>
      <script>
        async function handleLogin(e) {
          e.preventDefault();
          const email = document.querySelector('[data-cy=email-input]').value;
          const password = document.querySelector('[data-cy=password-input]').value;
          const errorEl = document.querySelector('[data-cy=error-message]');
          
          try {
            const res = await fetch('/api/auth/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, password })
            });
            
            const data = await res.json();
            
            if (res.ok) {
              localStorage.setItem('token', data.token);
              localStorage.setItem('user', JSON.stringify(data.user));
              window.location.href = '/todos';
            } else {
              errorEl.textContent = data.error;
              errorEl.style.display = 'block';
            }
          } catch (err) {
            errorEl.textContent = 'Error de conexión';
            errorEl.style.display = 'block';
          }
        }
      </script>
    </body>
    </html>
  `);
});

app.get('/register', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Register</title>
      <style>
        body { font-family: Arial; max-width: 400px; margin: 50px auto; padding: 20px; }
        input, button { width: 100%; padding: 10px; margin: 10px 0; box-sizing: border-box; }
        button { background: #28a745; color: white; border: none; cursor: pointer; }
        .error { color: red; margin: 10px 0; }
        a { color: #007bff; }
      </style>
    </head>
    <body>
      <h1>Register</h1>
      <form data-cy="register-form" onsubmit="handleRegister(event)">
        <input type="text" data-cy="username-input" placeholder="Username" required />
        <input type="email" data-cy="email-input" placeholder="Email" required />
        <input type="password" data-cy="password-input" placeholder="Password" required />
        <input type="password" data-cy="confirm-password-input" placeholder="Confirm Password" required />
        <label><input type="checkbox" data-cy="terms-checkbox" required /> Accept Terms</label>
        <button type="submit" data-cy="register-button">Register</button>
      </form>
      <div class="error" data-cy="error-message" style="display:none;"></div>
      <p><a href="/login" data-cy="login-link">Already have an account? Login</a></p>
      <script>
        async function handleRegister(e) {
          e.preventDefault();
          const username = document.querySelector('[data-cy=username-input]').value;
          const email = document.querySelector('[data-cy=email-input]').value;
          const password = document.querySelector('[data-cy=password-input]').value;
          const confirmPassword = document.querySelector('[data-cy=confirm-password-input]').value;
          const errorEl = document.querySelector('[data-cy=error-message]');
          
          if (password !== confirmPassword) {
            errorEl.textContent = 'Las contraseñas no coinciden';
            errorEl.style.display = 'block';
            return;
          }
          
          try {
            const res = await fetch('/api/auth/register', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username, email, password })
            });
            
            const data = await res.json();
            
            if (res.ok) {
              localStorage.setItem('token', data.token);
              localStorage.setItem('user', JSON.stringify(data.user));
              window.location.href = '/todos';
            } else {
              errorEl.textContent = data.error;
              errorEl.style.display = 'block';
            }
          } catch (err) {
            errorEl.textContent = 'Error de conexión';
            errorEl.style.display = 'block';
          }
        }
      </script>
    </body>
    </html>
  `);
});

app.get('/todos', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Todos</title>
      <style>
        body { font-family: Arial; max-width: 600px; margin: 50px auto; padding: 20px; }
        input[type="text"] { width: 70%; padding: 10px; }
        button { padding: 10px 20px; cursor: pointer; }
        .todo-item { 
          display: flex; 
          align-items: center; 
          padding: 10px; 
          border-bottom: 1px solid #ddd; 
        }
        .todo-item.completed { text-decoration: line-through; opacity: 0.6; }
        .todo-item button { margin-left: auto; }
        .filters { margin: 20px 0; }
        .filters a { margin: 0 10px; padding: 5px 10px; cursor: pointer; }
        .filters a.active { font-weight: bold; background: #007bff; color: white; }
        .stats { margin: 20px 0; color: #666; }
      </style>
    </head>
    <body>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h1>My Todos</h1>
        <button data-cy="logout-button" onclick="handleLogout()">Logout</button>
      </div>
      
      <div>
        <input type="text" data-cy="new-todo-input" placeholder="What needs to be done?" onkeypress="handleKeyPress(event)" />
      </div>
      
      <div class="filters">
        <a data-cy="filter-all" class="active" onclick="filterTodos('all')">All</a>
        <a data-cy="filter-active" onclick="filterTodos('active')">Active</a>
        <a data-cy="filter-completed" onclick="filterTodos('completed')">Completed</a>
      </div>
      
      <div class="stats">
        <span data-cy="active-count">0 active</span> | 
        <span data-cy="completed-count">0 completed</span>
      </div>
      
      <div id="todos-container"></div>
      
      <div data-cy="empty-state" style="display:none; text-align: center; margin: 50px 0; color: #999;">
        <p>No todos yet. Add one above!</p>
      </div>
      
      <script>
        let todos = [];
        let currentFilter = 'all';
        const token = localStorage.getItem('token');
        
        if (!token) {
          window.location.href = '/login';
        }
        
        async function loadTodos() {
          try {
            const res = await fetch('/api/todos', {
              headers: { 'Authorization': 'Bearer ' + token }
            });
            todos = await res.json();
            renderTodos();
          } catch (err) {
            console.error('Error loading todos:', err);
          }
        }
        
        function renderTodos() {
          const container = document.getElementById('todos-container');
          const emptyState = document.querySelector('[data-cy=empty-state]');
          
          let filteredTodos = todos;
          if (currentFilter === 'active') {
            filteredTodos = todos.filter(t => !t.completed);
          } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(t => t.completed);
          }
          
          if (filteredTodos.length === 0) {
            container.innerHTML = '';
            emptyState.style.display = 'block';
          } else {
            emptyState.style.display = 'none';
            container.innerHTML = filteredTodos.map(todo => \`
              <div class="todo-item \${todo.completed ? 'completed' : ''}" data-cy="todo-item">
                <input type="checkbox" data-cy="todo-checkbox" 
                  \${todo.completed ? 'checked' : ''} 
                  onchange="toggleTodo(\${todo.id})" />
                <span data-cy="todo-label" style="margin: 0 10px; flex: 1;">\${todo.title}</span>
                <button data-cy="delete-button" onclick="deleteTodo(\${todo.id})">Delete</button>
              </div>
            \`).join('');
          }
          
          updateStats();
        }
        
        function updateStats() {
          const active = todos.filter(t => !t.completed).length;
          const completed = todos.filter(t => t.completed).length;
          
          document.querySelector('[data-cy=active-count]').textContent = active + ' active';
          document.querySelector('[data-cy=completed-count]').textContent = completed + ' completed';
        }
        
        function handleKeyPress(e) {
          if (e.key === 'Enter') {
            addTodo();
          }
        }
        
        async function addTodo() {
          const input = document.querySelector('[data-cy=new-todo-input]');
          const title = input.value.trim();
          
          if (!title) return;
          
          try {
            const res = await fetch('/api/todos', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
              },
              body: JSON.stringify({ title })
            });
            
            const newTodo = await res.json();
            todos.unshift(newTodo);
            input.value = '';
            renderTodos();
          } catch (err) {
            console.error('Error adding todo:', err);
          }
        }
        
        async function toggleTodo(id) {
          const todo = todos.find(t => t.id === id);
          
          try {
            await fetch('/api/todos/' + id, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
              },
              body: JSON.stringify({ completed: !todo.completed })
            });
            
            todo.completed = !todo.completed;
            renderTodos();
          } catch (err) {
            console.error('Error toggling todo:', err);
          }
        }
        
        async function deleteTodo(id) {
          try {
            await fetch('/api/todos/' + id, {
              method: 'DELETE',
              headers: { 'Authorization': 'Bearer ' + token }
            });
            
            todos = todos.filter(t => t.id !== id);
            renderTodos();
          } catch (err) {
            console.error('Error deleting todo:', err);
          }
        }
        
        function filterTodos(filter) {
          currentFilter = filter;
          document.querySelectorAll('.filters a').forEach(a => a.classList.remove('active'));
          document.querySelector(\`[data-cy=filter-\${filter}]\`).classList.add('active');
          renderTodos();
        }
        
        function handleLogout() {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        
        loadTodos();
      </script>
    </body>
    </html>
  `);
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Todo App available at http://localhost:${PORT}/todos`);
  console.log(`🔐 Login at http://localhost:${PORT}/login`);
  console.log(`📋 Register at http://localhost:${PORT}/register`);
});

module.exports = app;