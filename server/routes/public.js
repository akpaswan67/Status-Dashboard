const express = require('express');
const router = express.Router();
const { getStatusPageData } = require('../controllers/publicController');

// @desc    Get public status page data for an organization
// @route   GET /api/public/status/:orgSlug
// @access  Public
router.get('/status/:orgSlug', getStatusPageData);

module.exports = router;
