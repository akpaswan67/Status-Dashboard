const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getServices, createService, updateService, deleteService } = require('../controllers/servicesController');

// @desc    Get all services for an organization
// @route   GET /api/services
// @access  Private
router.get('/', protect, getServices);

// @desc    Create a new service
// @route   POST /api/services
// @access  Private/Admin
router.post('/', protect, authorize('admin', 'member'), createService);

// @desc    Update a service
// @route   PUT /api/services/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin', 'member'), updateService);

// @desc    Delete a service
// @route   DELETE /api/services/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin', 'member'), deleteService);

module.exports = router;
