const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Organization = require('../models/Organization');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });
};

// @desc    Register a new organization and admin user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { organizationName, name, email, password } = req.body;

  try {
    const organizationExists = await Organization.findOne({ name: organizationName });
    if (organizationExists) {
      return res.status(400).json({ message: 'Organization already exists' });
    }

    const organization = await Organization.create({
      name: organizationName,
      slug: organizationName.toLowerCase().replace(/[^a-z0-9]/g, '') // Simple slug generation
    });

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      organization: organization._id,
      role: 'admin',
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        organization: organization.name,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      const organization = await Organization.findById(user.organization);
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        organization: organization.name,
        organizationId: organization._id,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const inviteUser = async (req, res) => {
  const { email, name, role } = req.body;
  // Organization ID comes from the authenticated user's token
  const organizationId = req.user.organization;

  try {
    const userExists = await User.findOne({ email, organization: organizationId });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists in this organization' });
    }

    // For simplicity, generate a random password for invited users.
    // In a real app, this would involve a proper invitation flow (e.g., email with a token to set password).
    const randomPassword = Math.random().toString(36).slice(-8);

    const user = await User.create({
      name,
      email,
      password: randomPassword, // This password will be hashed by the pre-save hook
      organization: organizationId,
      role: role || 'member', // Default to 'member' if no role is specified
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: user.organization,
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, inviteUser };
