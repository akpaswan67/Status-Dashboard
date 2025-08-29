const Organization = require('../models/Organization');
const Service = require('../models/Service');
const Incident = require('../models/Incident');

// @desc    Get public status page data for an organization
// @route   GET /api/public/status/:orgSlug
// @access  Public
const getStatusPageData = async (req, res) => {
  try {
    const organization = await Organization.findOne({ slug: req.params.orgSlug });

    if (!organization) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    const services = await Service.find({ organization: organization._id });
    const incidents = await Incident.find({
      organization: organization._id,
    }).populate('servicesAffected').sort({ createdAt: -1 });
    
    res.json({
      organizationName: organization.name,
      services,
      incidents,
      organizationId: organization._id, // Needed for Socket.IO on frontend
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStatusPageData };
