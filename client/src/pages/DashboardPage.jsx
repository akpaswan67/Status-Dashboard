import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import socket from '../services/socket';
import ServiceCard from '../components/ServiceCard';
import IncidentCard from '../components/IncidentCard';
import { FaPlus, FaSignOutAlt, FaServer, FaExclamationTriangle, FaUsers } from 'react-icons/fa';

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [newService, setNewService] = useState({ name: '', description: '', status: 'Operational' });
  const [newIncident, setNewIncident] = useState({ title: '', description: '', servicesAffected: [] });
  const [error, setError] = useState(null);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState('member');

  useEffect(() => {
    if (user && user.organizationId) {
      fetchServices();
      fetchIncidents();
      socket.emit('join_organization', user.organizationId);

      socket.on('status_update', (updatedService) => {
        setServices((prevServices) =>
          prevServices.map((service) =>
            service._id === updatedService.serviceId ? { ...service, status: updatedService.status } : service
          )
        );
      });

      socket.on('incident_update', (updatedIncident) => {
        setIncidents((prevIncidents) =>
          prevIncidents.map((incident) =>
            incident._id === updatedIncident._id ? updatedIncident : incident
          )
        );
      });

      return () => {
        socket.off('status_update');
        socket.off('incident_update');
      };
    }
  }, [user]);

  const fetchServices = async () => {
    try {
      const res = await api.get('/api/services');
      setServices(res.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch services');
    }
  };

  const fetchIncidents = async () => {
    try {
      const res = await api.get('/api/incidents');
      setIncidents(res.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch incidents');
    }
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await api.post('/api/services', newService);
      setServices([...services, res.data]);
      setNewService({ name: '', description: '', status: 'Operational' });
    } catch (err) {
      setError(err.message || 'Failed to create service');
    }
  };

  const handleCreateIncident = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await api.post('/api/incidents', newIncident);
      setIncidents([...incidents, res.data]);
      setNewIncident({ title: '', description: '', servicesAffected: [] });
    } catch (err) {
      setError(err.message || 'Failed to create incident');
    }
  };

  const handleInviteUser = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await api.inviteUser(newUserEmail, newUserName, newUserRole);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserRole('member');
      alert('User invited successfully!');
    } catch (err) {
      setError(err || 'Failed to invite user');
    }
  };

  const handleServiceStatusChange = async (serviceId, status) => {
    try {
      await api.put(`/api/services/${serviceId}`, { status });
      // UI update handled by socket.io
    } catch (err) {
      setError(err.message || 'Failed to update service status');
    }
  };

  const handleEditService = async (serviceId, updatedData) => {
    try {
      const res = await api.updateService(serviceId, updatedData);
      setServices((prevServices) =>
        prevServices.map((service) =>
          service._id === serviceId ? { ...service, ...res.data } : service
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to update service');
    }
  };

  const handleDeleteService = async (serviceId) => {
    try {
      await api.deleteService(serviceId);
      setServices((prevServices) => prevServices.filter((service) => service._id !== serviceId));
    } catch (err) {
      setError(err.message || 'Failed to delete service');
    }
  };

  const handleIncidentUpdate = async (incidentId, status, updateDescription, active) => {
    try {
      await api.put(`/api/incidents/${incidentId}`, { status, updateDescription, active });
      // UI update handled by socket.io
    } catch (err) {
      setError(err.message || 'Failed to update incident');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <header className="bg-white shadow-sm p-4 flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-800">{user?.organization} Status Dashboard</h1>
        <button
          onClick={logout}
          className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition duration-300"
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </header>

      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-6"
              role="alert">
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Services Section */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center space-x-2">
                <FaServer className="text-blue-500" />
                <span>Services</span>
              </h2>
              <form onSubmit={handleCreateService} className="mb-8 space-y-4">
                <input
                  type="text"
                  placeholder="Service Name"
                  value={newService.name}
                  onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-300"
                  required
                />
                <textarea
                  placeholder="Description"
                  value={newService.description}
                  onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-300"
                ></textarea>
                <select
                  value={newService.status}
                  onChange={(e) => setNewService({ ...newService, status: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-300"
                >
                  <option value="Operational">Operational</option>
                  <option value="Degraded Performance">Degraded Performance</option>
                  <option value="Partial Outage">Partial Outage</option>
                  <option value="Major Outage">Major Outage</option>
                </select>
                <button
                  type="submit"
                  className="w-full py-3 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-300 font-semibold flex items-center justify-center space-x-2"
                >
                  <FaPlus />
                  <span>Add Service</span>
                </button>
              </form>
              <div className="space-y-4">
                {services.map((service) => (
                  <ServiceCard
                    key={service._id}
                    service={service}
                    onStatusChange={handleServiceStatusChange}
                    onEditService={handleEditService}
                    onDeleteService={handleDeleteService}
                  />
                ))}
              </div>
            </div>

            {/* Incidents Section */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center space-x-2">
                <FaExclamationTriangle className="text-yellow-500" />
                <span>Incidents</span>
              </h2>
              <form onSubmit={handleCreateIncident} className="mb-8 space-y-4">
                <input
                  type="text"
                  placeholder="Incident Title"
                  value={newIncident.title}
                  onChange={(e) => setNewIncident({ ...newIncident, title: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition duration-300"
                  required
                />
                <textarea
                  placeholder="Incident Description"
                  value={newIncident.description}
                  onChange={(e) => setNewIncident({ ...newIncident, description: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition duration-300"
                  required
                ></textarea>
                <div className="space-y-2">
                  <label className="block text-gray-700 text-sm font-medium mb-1">Services Affected:</label>
                  <div className="grid grid-cols-2 gap-2">
                    {services.map((service) => (
                      <div key={service._id} className="flex items-center">
                        <input
                          type="checkbox"
                          id={`incident-service-${service._id}`}
                          value={service._id}
                          checked={newIncident.servicesAffected.includes(service._id)}
                          onChange={(e) => {
                            setNewIncident((prev) =>
                              e.target.checked
                                ? { ...prev, servicesAffected: [...prev.servicesAffected, service._id] }
                                : { ...prev, servicesAffected: prev.servicesAffected.filter((id) => id !== service._id) }
                            );
                          }}
                          className="mr-2 h-4 w-4 text-yellow-500 rounded focus:ring-yellow-500 border-gray-300"
                        />
                        <label htmlFor={`incident-service-${service._id}`} className="text-gray-700 text-base">{service.name}</label>
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 px-4 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition duration-300 font-semibold flex items-center justify-center space-x-2"
                >
                  <FaPlus />
                  <span>Create Incident</span>
                </button>
              </form>
              <div className="space-y-4">
                {incidents.map((incident) => (
                  <IncidentCard key={incident._id} incident={incident} onIncidentUpdate={handleIncidentUpdate} services={services} />
                ))}
              </div>
            </div>

            {/* Team Management Section */}
            {user?.role === 'admin' && (
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center space-x-2">
                  <FaUsers className="text-purple-500" />
                  <span>Team Management</span>
                </h2>
                <form onSubmit={handleInviteUser} className="mb-8 space-y-4">
                  <input
                    type="text"
                    placeholder="New User Name"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-300"
                    required
                  />
                  <input
                    type="email"
                    placeholder="New User Email"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-300"
                    required
                  />
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-300"
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button
                    type="submit"
                    className="w-full py-3 px-4 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition duration-300 font-semibold flex items-center justify-center space-x-2"
                  >
                    <FaPlus />
                    <span>Invite User</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
