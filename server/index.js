require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

const authRoutes = require('./routes/auth');
const serviceRoutes = require('./routes/services');
const incidentRoutes = require('./routes/incidents');
const publicRoutes = require('./routes/public');

// Middleware
app.use(cors());
app.use(express.json());

// Socket.IO middleware to attach io to req (for emitting events in routes)
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/public', publicRoutes);

io.on('connection', (socket) => {
  console.log('A user connected');

  socket.on('join_organization', (organizationId) => {
    socket.join(`org:${organizationId}`);
    console.log(`User joined room: org:${organizationId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

// Basic route
app.get('/', (req, res) => {
  res.send('API is running...');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Export io for use in other modules
module.exports = { app, io, server };
