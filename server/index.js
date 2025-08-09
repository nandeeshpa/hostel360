import express from 'express';
import sqlite3 from 'sqlite3';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const db = new sqlite3.Database('./server/database.sqlite', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('student', 'warden', 'parent')),
    hostelBlock TEXT,
    roomNumber TEXT,
    childName TEXT,
    registerNumber TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Leave requests table
  db.run(`CREATE TABLE IF NOT EXISTS leave_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    studentId INTEGER NOT NULL,
    studentName TEXT NOT NULL,
    reason TEXT NOT NULL,
    fromDate TEXT NOT NULL,
    toDate TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
    appliedDate TEXT NOT NULL,
    type TEXT NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (studentId) REFERENCES users (id)
  )`);

  // Help requests table
  db.run(`CREATE TABLE IF NOT EXISTS help_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    postedBy TEXT NOT NULL,
    postedDate TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'helping', 'resolved', 'solved')),
    responses INTEGER DEFAULT 0,
    helpfulVotes INTEGER DEFAULT 0,
    isUrgent BOOLEAN DEFAULT 0,
    contactNumber TEXT,
    contactEmail TEXT,
    helpedBy TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Lost and found items table
  db.run(`CREATE TABLE IF NOT EXISTS lost_found_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('lost', 'found')),
    location TEXT NOT NULL,
    dateReported TEXT NOT NULL,
    reportedBy TEXT NOT NULL,
    contactPhone TEXT NOT NULL,
    contactEmail TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'claimed', 'returned', 'completed')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Insert default users if they don't exist
  const defaultUsers = [
    {
      name: 'John Doe',
      email: 'student@hostel.com',
      password: 'password123',
      role: 'student',
      hostelBlock: 'A',
      roomNumber: '101',
      registerNumber: 'STU001'
    },
    {
      name: 'Warden Smith',
      email: 'warden@hostel.com',
      password: 'password123',
      role: 'warden',
      hostelBlock: 'A'
    },
    {
      name: 'Parent Johnson',
      email: 'parent@hostel.com',
      password: 'password123',
      role: 'parent',
      childName: 'Mike Johnson'
    }
  ];

  defaultUsers.forEach(user => {
    bcrypt.hash(user.password, 10, (err, hash) => {
      if (err) {
        console.error('Error hashing password:', err);
        return;
      }
      
      db.run(`INSERT OR IGNORE INTO users (name, email, password, role, hostelBlock, roomNumber, childName, registerNumber) 
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [user.name, user.email, hash, user.role, user.hostelBlock, user.roomNumber, user.childName, user.registerNumber],
        function(err) {
          if (err) {
            console.error('Error inserting user:', err);
          } else if (this.changes > 0) {
            console.log(`Default user created: ${user.email}`);
          }
        }
      );
    });
  });
}

// Authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, JWT_SECRET, (err, payload) => {
    if (err) {
      return res.sendStatus(403);
    }
    req.user = payload;
    next();
  });
}

function signUserToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      hostelBlock: user.hostelBlock,
      roomNumber: user.roomNumber,
      childName: user.childName,
      registerNumber: user.registerNumber
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

// Routes

// Authentication routes
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err || !isMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = signUserToken(user);

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          hostelBlock: user.hostelBlock,
          roomNumber: user.roomNumber,
          childName: user.childName,
          registerNumber: user.registerNumber
        }
      });
    });
  });
});

app.post('/api/auth/signup', (req, res) => {
  const { name, email, password, role, hostelBlock, roomNumber, childName, registerNumber } = req.body;

  bcrypt.hash(password, 10, (err, hash) => {
    if (err) {
      return res.status(500).json({ error: 'Error hashing password' });
    }

    db.run(`INSERT INTO users (name, email, password, role, hostelBlock, roomNumber, childName, registerNumber) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, email, hash, role, hostelBlock, roomNumber, childName, registerNumber],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Email already exists' });
          }
          return res.status(500).json({ error: 'Error creating user' });
        }

        const user = {
          id: this.lastID,
          name,
          email,
          role,
          hostelBlock,
          roomNumber,
          childName,
          registerNumber
        };

        const token = signUserToken(user);

        res.json({ token, user });
      }
    );
  });
});

app.get('/api/auth/verify', authenticateToken, (req, res) => {
  // Return fresh user info from DB by id in token
  db.get('SELECT * FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err || !user) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        hostelBlock: user.hostelBlock,
        roomNumber: user.roomNumber,
        childName: user.childName,
        registerNumber: user.registerNumber
      }
    });
  });
});

// Leave management routes
app.get('/api/leave-requests', authenticateToken, (req, res) => {
  let query = 'SELECT * FROM leave_requests';
  const params = [];

  // Role-based filtering
  if (req.user.role === 'student') {
    query += ' WHERE studentId = ?';
    params.push(req.user.id);
  } else if (req.user.role === 'parent') {
    // Parents see their child's requests by name match
    query += ' WHERE studentName = ?';
    params.push(req.user.childName || req.user.name);
  }
  // Wardens see all requests

  query += ' ORDER BY created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

app.post('/api/leave-requests', authenticateToken, (req, res) => {
  const { reason, fromDate, toDate, type, description } = req.body;

  if (req.user.role !== 'student') {
    return res.status(403).json({ error: 'Only students can apply for leave' });
  }

  db.run(`INSERT INTO leave_requests (studentId, studentName, reason, fromDate, toDate, type, description, appliedDate) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, req.user.name, reason, fromDate, toDate, type, description, new Date().toISOString().split('T')[0]],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error creating leave request' });
      }
      res.json({ id: this.lastID, message: 'Leave request created successfully' });
    }
  );
});

app.put('/api/leave-requests/:id', authenticateToken, (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  if (req.user.role !== 'warden') {
    return res.status(403).json({ error: 'Only wardens can approve/reject leave requests' });
  }

  db.run('UPDATE leave_requests SET status = ? WHERE id = ?', [status, id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error updating leave request' });
    }
    res.json({ message: 'Leave request updated successfully' });
  });
});

// Help requests routes
app.get('/api/help-requests', authenticateToken, (req, res) => {
  db.all('SELECT * FROM help_requests ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

app.post('/api/help-requests', authenticateToken, (req, res) => {
  const { title, description, category, isUrgent, contactNumber, contactEmail } = req.body;

  db.run(`INSERT INTO help_requests (title, description, category, postedBy, postedDate, isUrgent, contactNumber, contactEmail) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, description, category, req.user.name, new Date().toISOString().split('T')[0], isUrgent, contactNumber, contactEmail],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error creating help request' });
      }
      res.json({ id: this.lastID, message: 'Help request created successfully' });
    }
  );
});

app.put('/api/help-requests/:id', authenticateToken, (req, res) => {
  const { status, helpedBy } = req.body;
  const { id } = req.params;

  db.run('UPDATE help_requests SET status = ?, helpedBy = ? WHERE id = ?', [status, helpedBy, id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error updating help request' });
    }
    res.json({ message: 'Help request updated successfully' });
  });
});

// Lost and found routes
app.get('/api/lost-found', authenticateToken, (req, res) => {
  db.all('SELECT * FROM lost_found_items ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

app.post('/api/lost-found', authenticateToken, (req, res) => {
  const { title, description, category, type, location, contactPhone, contactEmail } = req.body;

  db.run(`INSERT INTO lost_found_items (title, description, category, type, location, dateReported, reportedBy, contactPhone, contactEmail) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, description, category, type, location, new Date().toISOString().split('T')[0], req.user.name, contactPhone, contactEmail],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error creating item report' });
      }
      res.json({ id: this.lastID, message: 'Item reported successfully' });
    }
  );
});

app.put('/api/lost-found/:id', authenticateToken, (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  db.run('UPDATE lost_found_items SET status = ? WHERE id = ?', [status, id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error updating item status' });
    }
    res.json({ message: 'Item status updated successfully' });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
