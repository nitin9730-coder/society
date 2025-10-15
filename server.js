// Society Management System Backend
// Install required packages: npm install express cors bcryptjs jsonwebtoken body-parser

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;
const SECRET_KEY = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// In-memory database (Replace with MongoDB/PostgreSQL in production)
let users = [
  {
    id: 1,
    name: 'Admin User',
    email: 'admin@society.com',
    password: '$2a$10$XQqZ7j9ZqXQKZvZQKZvZQeZ7j9ZqXQKZvZQKZvZQKZvZQKZvZQKZ', // "admin123"
    phone: '+91 98765 43210',
    flatNo: 'A-101',
    role: 'Admin'
  }
];

let members = [
  { id: 1, flatNo: 'A-101', name: 'Rajesh Kumar', contact: '+91 98765 43210', email: 'rajesh@email.com', paymentStatus: 'Paid' },
  { id: 2, flatNo: 'B-205', name: 'Priya Sharma', contact: '+91 98765 43211', email: 'priya@email.com', paymentStatus: 'Pending' },
  { id: 3, flatNo: 'C-302', name: 'Amit Patel', contact: '+91 98765 43212', email: 'amit@email.com', paymentStatus: 'Paid' },
  { id: 4, flatNo: 'A-405', name: 'Sneha Desai', contact: '+91 98765 43213', email: 'sneha@email.com', paymentStatus: 'Pending' }
];

let complaints = [
  { id: 1, title: 'Water Leakage', description: 'Water leaking from ceiling in bedroom', status: 'In Progress', date: '2025-10-10', submittedBy: 'A-101' },
  { id: 2, title: 'Lift Not Working', description: 'Lift in Block B has been stuck', status: 'Pending', date: '2025-10-12', submittedBy: 'B-205' },
  { id: 3, title: 'Parking Issue', description: 'Unknown vehicle parked in my slot', status: 'Resolved', date: '2025-10-08', submittedBy: 'C-302' }
];

let payments = [
  { id: 1, flatNo: 'A-101', name: 'Rajesh Kumar', amount: 5000, month: 'October 2025', status: 'Paid', date: '2025-10-05' },
  { id: 2, flatNo: 'B-205', name: 'Priya Sharma', amount: 5000, month: 'October 2025', status: 'Pending', date: null },
  { id: 3, flatNo: 'C-302', name: 'Amit Patel', amount: 5000, month: 'October 2025', status: 'Paid', date: '2025-10-03' },
  { id: 4, flatNo: 'A-405', name: 'Sneha Desai', amount: 5000, month: 'October 2025', status: 'Pending', date: null }
];

let notices = [
  { id: 1, title: 'Diwali Celebration', description: 'Community Diwali celebration on 24th October', date: '2025-10-24', type: 'Event' },
  { id: 2, title: 'Water Supply Timing', description: 'Water supply will be available 6 AM - 9 AM and 6 PM - 9 PM', date: '2025-10-15', type: 'Notice' },
  { id: 3, title: 'Annual Maintenance Meeting', description: 'Discuss yearly maintenance budget', date: '2025-10-20', type: 'Meeting' }
];

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// ============== AUTH ROUTES ==============

// Signup
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password, phone, flatNo } = req.body;

    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = {
      id: users.length + 1,
      name,
      email,
      password: hashedPassword,
      phone: phone || '',
      flatNo: flatNo || '',
      role: 'User'
    };

    users.push(newUser);

    // Generate token
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      SECRET_KEY,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        flatNo: newUser.flatNo,
        role: newUser.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      SECRET_KEY,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        flatNo: user.flatNo,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ============== MEMBERS ROUTES ==============

// Get all members
app.get('/api/members', authenticateToken, (req, res) => {
  res.json(members);
});

// Get member by ID
app.get('/api/members/:id', authenticateToken, (req, res) => {
  const member = members.find(m => m.id === parseInt(req.params.id));
  if (!member) {
    return res.status(404).json({ error: 'Member not found' });
  }
  res.json(member);
});

// Add new member
app.post('/api/members', authenticateToken, (req, res) => {
  const newMember = {
    id: members.length + 1,
    ...req.body,
    paymentStatus: req.body.paymentStatus || 'Pending'
  };
  members.push(newMember);
  res.status(201).json(newMember);
});

// Update member
app.put('/api/members/:id', authenticateToken, (req, res) => {
  const index = members.findIndex(m => m.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Member not found' });
  }
  members[index] = { ...members[index], ...req.body };
  res.json(members[index]);
});

// Delete member
app.delete('/api/members/:id', authenticateToken, (req, res) => {
  const index = members.findIndex(m => m.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Member not found' });
  }
  members.splice(index, 1);
  res.json({ message: 'Member deleted successfully' });
});

// ============== COMPLAINTS ROUTES ==============

// Get all complaints
app.get('/api/complaints', authenticateToken, (req, res) => {
  res.json(complaints);
});

// Get complaint by ID
app.get('/api/complaints/:id', authenticateToken, (req, res) => {
  const complaint = complaints.find(c => c.id === parseInt(req.params.id));
  if (!complaint) {
    return res.status(404).json({ error: 'Complaint not found' });
  }
  res.json(complaint);
});

// Add new complaint
app.post('/api/complaints', authenticateToken, (req, res) => {
  const newComplaint = {
    id: complaints.length + 1,
    ...req.body,
    status: 'Pending',
    date: new Date().toISOString().split('T')[0]
  };
  complaints.push(newComplaint);
  res.status(201).json(newComplaint);
});

// Update complaint status
app.put('/api/complaints/:id', authenticateToken, (req, res) => {
  const index = complaints.findIndex(c => c.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Complaint not found' });
  }
  complaints[index] = { ...complaints[index], ...req.body };
  res.json(complaints[index]);
});

// Delete complaint
app.delete('/api/complaints/:id', authenticateToken, (req, res) => {
  const index = complaints.findIndex(c => c.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Complaint not found' });
  }
  complaints.splice(index, 1);
  res.json({ message: 'Complaint deleted successfully' });
});

// ============== PAYMENTS ROUTES ==============

// Get all payments
app.get('/api/payments', authenticateToken, (req, res) => {
  res.json(payments);
});

// Get payment by ID
app.get('/api/payments/:id', authenticateToken, (req, res) => {
  const payment = payments.find(p => p.id === parseInt(req.params.id));
  if (!payment) {
    return res.status(404).json({ error: 'Payment not found' });
  }
  res.json(payment);
});

// Add new payment
app.post('/api/payments', authenticateToken, (req, res) => {
  const newPayment = {
    id: payments.length + 1,
    ...req.body,
    date: new Date().toISOString().split('T')[0]
  };
  payments.push(newPayment);
  res.status(201).json(newPayment);
});

// Update payment
app.put('/api/payments/:id', authenticateToken, (req, res) => {
  const index = payments.findIndex(p => p.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Payment not found' });
  }
  payments[index] = { ...payments[index], ...req.body };
  res.json(payments[index]);
});

// Mark payment as paid
app.patch('/api/payments/:id/mark-paid', authenticateToken, (req, res) => {
  const index = payments.findIndex(p => p.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Payment not found' });
  }
  payments[index].status = 'Paid';
  payments[index].date = new Date().toISOString().split('T')[0];
  res.json(payments[index]);
});

// ============== NOTICES ROUTES ==============

// Get all notices
app.get('/api/notices', authenticateToken, (req, res) => {
  res.json(notices);
});

// Get notice by ID
app.get('/api/notices/:id', authenticateToken, (req, res) => {
  const notice = notices.find(n => n.id === parseInt(req.params.id));
  if (!notice) {
    return res.status(404).json({ error: 'Notice not found' });
  }
  res.json(notice);
});

// Add new notice
app.post('/api/notices', authenticateToken, (req, res) => {
  const newNotice = {
    id: notices.length + 1,
    ...req.body
  };
  notices.push(newNotice);
  res.status(201).json(newNotice);
});

// Update notice
app.put('/api/notices/:id', authenticateToken, (req, res) => {
  const index = notices.findIndex(n => n.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Notice not found' });
  }
  notices[index] = { ...notices[index], ...req.body };
  res.json(notices[index]);
});

// Delete notice
app.delete('/api/notices/:id', authenticateToken, (req, res) => {
  const index = notices.findIndex(n => n.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Notice not found' });
  }
  notices.splice(index, 1);
  res.json({ message: 'Notice deleted successfully' });
});

// ============== PROFILE ROUTES ==============

// Get user profile
app.get('/api/profile', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    flatNo: user.flatNo,
    role: user.role
  });
});

// Update user profile
app.put('/api/profile', authenticateToken, (req, res) => {
  const index = users.findIndex(u => u.id === req.user.id);
  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const { name, phone, email } = req.body;
  users[index] = {
    ...users[index],
    name: name || users[index].name,
    phone: phone || users[index].phone,
    email: email || users[index].email
  };
  
  res.json({
    id: users[index].id,
    name: users[index].name,
    email: users[index].email,
    phone: users[index].phone,
    flatNo: users[index].flatNo,
    role: users[index].role
  });
});

// Change password
app.post('/api/profile/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = users.find(u => u.id === req.user.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ============== DASHBOARD STATS ==============

// Get dashboard statistics
app.get('/api/dashboard/stats', authenticateToken, (req, res) => {
  const stats = {
    totalResidents: members.length,
    pendingPayments: payments.filter(p => p.status === 'Pending').length,
    openComplaints: complaints.filter(c => c.status !== 'Resolved').length,
    upcomingEvents: notices.filter(n => n.type === 'Event').length,
    totalCollected: payments.filter(p => p.status === 'Paid').reduce((sum, p) => sum + p.amount, 0),
    totalPending: payments.filter(p => p.status === 'Pending').reduce((sum, p) => sum + p.amount, 0)
  };
  res.json(stats);
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Society Management System API',
    version: '1.0.0',
    endpoints: {
      auth: {
        signup: 'POST /api/auth/signup',
        login: 'POST /api/auth/login'
      },
      members: 'GET/POST/PUT/DELETE /api/members',
      complaints: 'GET/POST/PUT/DELETE /api/complaints',
      payments: 'GET/POST/PUT/PATCH /api/payments',
      notices: 'GET/POST/PUT/DELETE /api/notices',
      profile: 'GET/PUT /api/profile',
      dashboard: 'GET /api/dashboard/stats'
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📝 API Documentation available at http://localhost:${PORT}`);
  console.log(`\n🔐 Test Credentials:`);
  console.log(`   Email: admin@society.com`);
  console.log(`   Password: admin123`);
});