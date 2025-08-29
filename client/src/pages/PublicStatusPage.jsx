import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import socket from '../services/socket';
import ServiceCard from '../components/ServiceCard';
import IncidentCard from '../components/IncidentCard';

const PublicStatusPage = () => {
  const { orgSlug } = useParams();
  const [organizationName, setOrganizationName] = useState('');
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [error, setError] = useState(null);
  const [organizationId, setOrganizationId] = useState(null); // To join socket room
  const [overallStatus, setOverallStatus] = useState('operational'); // New state for overall status

  useEffect(() => {
    const fetchPublicStatus = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/public/status/${orgSlug}`);
        setOrganizationName(res.data.organizationName);
        setServices(res.data.services);
        setIncidents(res.data.incidents);
        setOrganizationId(res.data.organizationId);
      } catch (err) {
        setError(err.message || 'Failed to fetch public status');
      }
    };

    fetchPublicStatus();
  }, [orgSlug]);

  useEffect(() => {
    // Function to determine overall status
    const determineOverallStatus = () => {
      const activeIncidents = incidents.filter(incident => incident.active);
      if (activeIncidents.length > 0) {
        // If there are active incidents, the overall status is affected
        // For simplicity, let's say any active incident means "degraded_performance"
        // You might want more sophisticated logic here based on incident severity
        setOverallStatus('degraded_performance');
      } else if (services.some(service => service.status !== 'operational')) {
        // If no active incidents, but some services are not operational
        setOverallStatus('degraded_performance');
      } else {
        setOverallStatus('operational');
      }
    };

    determineOverallStatus();
  }, [services, incidents]); // Re-run when services or incidents change

  useEffect(() => {
    if (organizationId) {
      socket.emit('join_organization', organizationId);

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
  }, [organizationId]);

  const getStatusBannerClasses = () => {
    switch (overallStatus) {
      case 'operational':
        return 'bg-green-500';
      case 'degraded_performance':
        return 'bg-yellow-500';
      // Add more cases for other statuses like outage, maintenance etc.
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusMessage = () => {
    switch (overallStatus) {
      case 'operational':
        return 'All Systems Operational';
      case 'degraded_performance':
        return 'Degraded Performance';
      default:
        return 'Unknown Status';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto py-8">
        <header className="mb-10 text-center">
          <h1 className="text-5xl font-extrabold text-gray-900 leading-tight">Status Page - {organizationName}</h1>
          <p className="text-lg text-gray-600 mt-2">Real-time updates on our services.</p>
        </header>

        {/* Overall Status Banner */}
        <div className={`py-4 px-6 rounded-lg shadow-md text-white text-center text-2xl font-bold mb-10 ${getStatusBannerClasses()}`}>
          {getStatusMessage()}
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-6"
            role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <h2 className="text-3xl font-bold text-gray-800 mb-6">Current Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {services.map((service) => (
            <ServiceCard key={service._id} service={service} publicView={true} />
          ))}
        </div>

        <h2 className="text-3xl font-bold text-gray-800 mb-6">Active Incidents</h2>
        <div className="space-y-6">
          {incidents.filter(incident => incident.active).map((incident) => (
            <IncidentCard key={incident._id} incident={incident} publicView={true} services={services} />
          ))}
        </div>

        <h2 className="text-3xl font-bold text-gray-800 mt-12 mb-6">Past Incidents</h2>
        <div className="space-y-6">
          {incidents.filter(incident => !incident.active).map((incident) => (
            <IncidentCard key={incident._id} incident={incident} publicView={true} services={services} />
          ))}
        </div>

        {/* Subscribe to Updates Section */}
        <div className="bg-blue-600 rounded-lg shadow-md p-8 mt-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Stay Informed</h2>
          <p className="text-blue-100 mb-6">Subscribe to receive email notifications on incidents and maintenance.</p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <input
              type="email"
              placeholder="Your email address"
              className="w-full sm:w-80 p-3 rounded-md border border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-300 transition duration-300 text-gray-900"
            />
            <button
              className="w-full sm:w-auto px-6 py-3 bg-white text-blue-800 font-semibold rounded-md hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white transition duration-300"
            >
              Subscribe
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicStatusPage;
