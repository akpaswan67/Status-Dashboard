const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getIncidents, createIncident, updateIncident, deleteIncident } = require('../controllers/incidentsController');

// @desc    Get all incidents for an organization
// @route   GET /api/incidents
// @access  Private
router.get('/', protect, getIncidents);

// @desc    Create a new incident
// @route   POST /api/incidents
// @access  Private/Admin
router.post('/', protect, authorize('admin', 'member'), createIncident);

// @desc    Update an incident (status, add updates, resolve)
// @route   PUT /api/incidents/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin', 'member'), updateIncident);

// @desc    Delete an incident
// @route   DELETE /api/incidents/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin', 'member'), deleteIncident);

module.exports = router;
