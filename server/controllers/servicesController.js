const Service = require('../models/Service');

// @desc    Get all services for an organization
// @route   GET /api/services
// @access  Private
const getServices = async (req, res) => {
  try {
    const services = await Service.find({ organization: req.organization._id });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new service
// @route   POST /api/services
// @access  Private/Admin
const createService = async (req, res) => {
  const { name, description, status } = req.body;

  try {
    const service = new Service({
      organization: req.organization._id,
      name,
      description,
      status: status || 'Operational',
    });

    const createdService = await service.save();
    res.status(201).json(createdService);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a service
// @route   PUT /api/services/:id
// @access  Private/Admin
const updateService = async (req, res) => {
  const { name, description, status } = req.body;

  try {
    const service = await Service.findOne({ _id: req.params.id, organization: req.organization._id });

    if (service) {
      service.name = name || service.name;
      service.description = description || service.description;

      const oldStatus = service.status;
      service.status = status || service.status;

      const updatedService = await service.save();

      // Emit status update if status changed
      if (oldStatus !== updatedService.status) {
        req.io.to(`org:${req.organization._id}`).emit('status_update', {
          serviceId: updatedService._id,
          status: updatedService.status,
          organizationId: req.organization._id
        });
      }

      res.json(updatedService);
    } else {
      res.status(404).json({ message: 'Service not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a service
// @route   DELETE /api/services/:id
// @access  Private/Admin
const deleteService = async (req, res) => {
  try {
    const service = await Service.findOne({ _id: req.params.id, organization: req.organization._id });

    if (service) {
      await Service.deleteOne({ _id: req.params.id });
      res.json({ message: 'Service removed' });
    } else {
      res.status(404).json({ message: 'Service not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getServices, createService, updateService, deleteService };
