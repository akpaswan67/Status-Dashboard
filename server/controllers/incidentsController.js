const Incident = require('../models/Incident');
const Service = require('../models/Service');

// @desc    Get all incidents for an organization
// @route   GET /api/incidents
// @access  Private
const getIncidents = async (req, res) => {
  try {
    const incidents = await Incident.find({ organization: req.organization._id }).populate('servicesAffected');
    res.json(incidents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new incident
// @route   POST /api/incidents
// @access  Private/Admin
const createIncident = async (req, res) => {
  const { title, description, servicesAffected } = req.body;

  try {
    const incident = new Incident({
      organization: req.organization._id,
      title,
      description,
      servicesAffected,
      status: 'Investigating',
      timeline: [{
        status: 'Investigating',
        description: description,
      }],
    });

    const createdIncident = await incident.save();
    req.io.to(`org:${req.organization._id}`).emit('incident_update', createdIncident);
    res.status(201).json(createdIncident);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update an incident (status, add updates, resolve)
// @route   PUT /api/incidents/:id
// @access  Private/Admin
const updateIncident = async (req, res) => {
  const { status, updateDescription, active } = req.body;

  try {
    const incident = await Incident.findOne({ _id: req.params.id, organization: req.organization._id });

    if (incident) {
      if (status && status !== incident.status) {
        incident.status = status;
        incident.timeline.push({
          status: status,
          description: updateDescription || `Status changed to ${status}`,
        });
      } else if (updateDescription) {
        incident.timeline.push({
          status: incident.status,
          description: updateDescription,
        });
      }

      if (typeof active === 'boolean') {
        incident.active = active;
      }
      
      const updatedIncident = await incident.save();
      req.io.to(`org:${req.organization._id}`).emit('incident_update', updatedIncident);
      res.json(updatedIncident);
    } else {
      res.status(404).json({ message: 'Incident not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete an incident
// @route   DELETE /api/incidents/:id
// @access  Private/Admin
const deleteIncident = async (req, res) => {
  try {
    const incident = await Incident.findOne({ _id: req.params.id, organization: req.organization._id });

    if (incident) {
      await Incident.deleteOne({ _id: req.params.id });
      res.json({ message: 'Incident removed' });
    } else {
      res.status(404).json({ message: 'Incident not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getIncidents, createIncident, updateIncident, deleteIncident };
