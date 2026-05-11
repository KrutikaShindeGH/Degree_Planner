const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { query, withTransaction } = require('../db');
const { generateToken, authenticateToken } = require('../middleware/auth');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { logAudit } = require('../services/auditService');

const router = express.Router();

// ── POST /api/auth/register ───────────────────────────────────
router.post('/register', [
  body('email').isEmail().normalizeEmail().custom(val => {
    if (!val.endsWith('@utdallas.edu')) throw new Error('Must use UTD email address');
    return true;
  }),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('role').isIn(['student', 'admin']).withMessage('Invalid role'),
  body('utdId').optional().trim()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password, firstName, lastName, role, utdId, programId } = req.body;

  const passwordHash = await bcrypt.hash(password, 12);

  const result = await withTransaction(async (client) => {
    const userResult = await client.query(
      `INSERT INTO users (email, password_hash, role, first_name, last_name, utd_id)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, email, role, first_name, last_name`,
      [email, passwordHash, role, firstName, lastName, utdId || null]
    );
    const user = userResult.rows[0];

    // Create student record if role is student
    if (role === 'student') {
      await client.query(
        `INSERT INTO students (user_id, program_id) VALUES ($1, $2)`,
        [user.id, programId || null]
      );
    }

    return user;
  });

  const token = generateToken(result.id, result.role);

  res.status(201).json({
    message: 'Account created successfully',
    token,
    user: {
      id: result.id,
      email: result.email,
      role: result.role,
      firstName: result.first_name,
      lastName: result.last_name
    }
  });
}));

// ── POST /api/auth/login ──────────────────────────────────────
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  const result = await query(
    `SELECT u.id, u.email, u.password_hash, u.role, u.first_name, u.last_name, u.is_active,
            s.id as student_id, s.program_id, s.concentration_id
     FROM users u
     LEFT JOIN students s ON s.user_id = u.id
     WHERE u.email = $1`,
    [email]
  );

  if (!result.rows.length) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const user = result.rows[0];

  if (!user.is_active) {
    return res.status(401).json({ error: 'Account is deactivated. Contact your administrator.' });
  }

  const validPassword = await bcrypt.compare(password, user.password_hash);
  if (!validPassword) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = generateToken(user.id, user.role);

  await logAudit(user.id, 'LOGIN', 'user', user.id, null, null, req.ip);

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.first_name,
      lastName: user.last_name,
      studentId: user.student_id,
      programId: user.program_id,
      concentrationId: user.concentration_id
    }
  });
}));

// ── GET /api/auth/me ──────────────────────────────────────────
router.get('/me', authenticateToken, asyncHandler(async (req, res) => {
  const result = await query(
    `SELECT u.id, u.email, u.role, u.first_name, u.last_name, u.utd_id,
            s.id as student_id, s.program_id, s.concentration_id,
            s.enrollment_year, s.enrollment_semester, s.expected_graduation,
            s.gpa, s.is_full_time,
            p.program_name, p.total_sch, p.program_type, p.is_stem,
            c.name as concentration_name
     FROM users u
     LEFT JOIN students s ON s.user_id = u.id
     LEFT JOIN programs p ON p.id = s.program_id
     LEFT JOIN concentrations c ON c.id = s.concentration_id
     WHERE u.id = $1`,
    [req.user.id]
  );

  if (!result.rows.length) {
    throw AppError('User not found', 404);
  }

  const user = result.rows[0];
  res.json({
    id: user.id,
    email: user.email,
    role: user.role,
    firstName: user.first_name,
    lastName: user.last_name,
    utdId: user.utd_id,
    studentId: user.student_id,
    programId: user.program_id,
    concentrationId: user.concentration_id,
    enrollmentYear: user.enrollment_year,
    enrollmentSemester: user.enrollment_semester,
    expectedGraduation: user.expected_graduation,
    gpa: user.gpa,
    isFullTime: user.is_full_time,
    programName: user.program_name,
    totalSch: user.total_sch,
    programType: user.program_type,
    isStem: user.is_stem,
    concentrationName: user.concentration_name
  });
}));

// ── POST /api/auth/change-password ────────────────────────────
router.post('/change-password', authenticateToken, [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { currentPassword, newPassword } = req.body;

  const result = await query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
  const validPassword = await bcrypt.compare(currentPassword, result.rows[0].password_hash);

  if (!validPassword) {
    throw AppError('Current password is incorrect', 400);
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [newHash, req.user.id]);

  res.json({ message: 'Password updated successfully' });
}));

module.exports = router;

