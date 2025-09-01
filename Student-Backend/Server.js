// server.js - The backend for our Student Enrollment System

// Import required packages
const express = require('express');
const mysql = require('mysql2/promise'); // Using the promise-based version of mysql2
const cors = require('cors'); // To allow cross-origin requests from our frontend
require('dotenv').config(); // Load environment variables from .env file

// Create an Express application
const app = express();
const port = 3000;

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Enable parsing of JSON request bodies

// =================================================================
// DATABASE CONNECTION CONFIGURATION (loaded from .env file)
// =================================================================
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'enrollment_system'
};

// Global variable to hold the database connection pool
let pool;

// Function to initialize the database connection pool
async function initDatabase() {
  try {
    pool = mysql.createPool(dbConfig);
    // Test the connection
    await pool.getConnection();
    console.log('Successfully connected to the database.');
  } catch (error) {
    console.error('Failed to connect to the database:', error);
    process.exit(1); // Exit the process if we can't connect to the DB
  }
}

// =================================================================
// API ENDPOINTS (ROUTES)
// =================================================================

// --- STUDENTS API ---

// GET /api/students - Get all students
app.get('/api/students', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Students ORDER BY student_id DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Database query failed', details: error.message });
  }
});

// POST /api/students - Add a new student
app.post('/api/students', async (req, res) => {
  try {
    const { first_name, last_name, email, date_of_birth } = req.body;
    if (!first_name || !last_name || !email || !date_of_birth) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    const sql = 'INSERT INTO Students (first_name, last_name, email, date_of_birth) VALUES (?, ?, ?, ?)';
    const [result] = await pool.query(sql, [first_name, last_name, email, date_of_birth]);
    res.status(201).json({ message: 'Student added successfully', studentId: result.insertId });
  } catch (error) {
    res.status(500).json({ error: 'Database insert failed', details: error.message });
  }
});

// --- COURSES API ---

// GET /api/courses - Get all courses
app.get('/api/courses', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Courses ORDER BY course_id DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Database query failed', details: error.message });
  }
});

// POST /api/courses - Add a new course
app.post('/api/courses', async (req, res) => {
  try {
    const { course_name, course_code, credits } = req.body;
     if (!course_name || !course_code || !credits) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    const sql = 'INSERT INTO Courses (course_name, course_code, credits) VALUES (?, ?, ?)';
    const [result] = await pool.query(sql, [course_name, course_code, credits]);
    res.status(201).json({ message: 'Course added successfully', courseId: result.insertId });
  } catch (error) {
    res.status(500).json({ error: 'Database insert failed', details: error.message });
  }
});

// --- ENROLLMENTS API ---

// GET /api/enrollments - Get all enrollments with student and course names
app.get('/api/enrollments', async (req, res) => {
  try {
    const sql = `
      SELECT 
        e.enrollment_id,
        s.first_name,
        s.last_name,
        c.course_name,
        e.enrollment_date,
        e.grade
      FROM Enrollments e
      JOIN Students s ON e.student_id = s.student_id
      JOIN Courses c ON e.course_id = c.course_id
      ORDER BY e.enrollment_id DESC
    `;
    const [rows] = await pool.query(sql);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Database query failed', details: error.message });
  }
});

// POST /api/enrollments - Create a new enrollment
app.post('/api/enrollments', async (req, res) => {
    try {
        const { student_id, course_id } = req.body;
        if (!student_id || !course_id) {
            return res.status(400).json({ error: 'Student ID and Course ID are required.' });
        }
        const enrollment_date = new Date().toISOString().slice(0, 10); // Get current date in YYYY-MM-DD format
        const sql = 'INSERT INTO Enrollments (student_id, course_id, enrollment_date) VALUES (?, ?, ?)';
        const [result] = await pool.query(sql, [student_id, course_id]);
        res.status(201).json({ message: 'Enrollment successful', enrollmentId: result.insertId });
    } catch (error) {
        // Check for duplicate entry error
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'This student is already enrolled in this course.' });
        }
        res.status(500).json({ error: 'Database insert failed', details: error.message });
    }
});


// Start the server and initialize the database connection
app.listen(port, () => {
  initDatabase();
  console.log(`Server running on http://localhost:${port}`);
});

