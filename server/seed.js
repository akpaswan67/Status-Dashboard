require('dotenv').config({ path: './.env.example' }); // Load from .env.example
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
const Organization = require('./models/Organization');
const Service = require('./models/Service');
const Incident = require('./models/Incident');

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Organization.deleteMany();
    await Service.deleteMany();
    await Incident.deleteMany();
    console.log('Existing data cleared.');

    // Create Organization
    const org = await Organization.create({
      name: 'Demo Organization',
      slug: 'demo-org',
    });
    console.log('Demo Organization created.');

    // Create Admin User
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword,
      organization: org._id,
      role: 'admin',
    });
    console.log('Admin User created.');

    // Create Services
    const service1 = await Service.create({
      organization: org._id,
      name: 'Website Hosting',
      description: 'Handles all website hosting and deployment.',
      status: 'Operational',
    });

    const service2 = await Service.create({
      organization: org._id,
      name: 'API Gateway',
      description: 'Manages all API requests and routing.',
      status: 'Degraded Performance',
    });

    const service3 = await Service.create({
      organization: org._id,
      name: 'Database Service',
      description: 'Backend database operations.',
      status: 'Operational',
    });
    console.log('Demo Services created.');

    // Create Incidents
    await Incident.create({
      organization: org._id,
      title: 'High Latency on API Gateway',
      description: 'Users are experiencing slow response times when accessing the API.',
      servicesAffected: [service2._id],
      status: 'Investigating',
      active: true,
      timeline: [
        { status: 'Investigating', description: 'Initial report of high API latency.' },
        { status: 'Identified', description: 'Identified a bottleneck in the load balancer.' },
      ],
    });

    await Incident.create({
      organization: org._id,
      title: 'Website Downtime',
      description: 'The main website was unreachable for a short period.',
      servicesAffected: [service1._id],
      status: 'Resolved',
      active: false,
      timeline: [
        { status: 'Investigating', description: 'Initial report of website being down.' },
        { status: 'Identified', description: 'Issue traced to a misconfigured firewall rule.' },
        { status: 'Resolved', description: 'Firewall rule corrected, service restored.' },
      ],
    });
    console.log('Demo Incidents created.');

    console.log('Database seeded successfully!');
    mongoose.disconnect();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
