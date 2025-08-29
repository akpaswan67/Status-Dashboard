const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');
const { inviteUser } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// @desc    Register a new organization and admin user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', registerUser);

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', loginUser);

router.post('/invite', protect, inviteUser);

module.exports = router;
