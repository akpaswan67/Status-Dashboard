import React, { useState } from 'react';
import { FaBolt, FaHourglassHalf, FaSearch, FaCheckCircle, FaInfoCircle } from 'react-icons/fa';

const IncidentCard = ({ incident, onIncidentUpdate, onDeleteIncident, publicView = false, services = [] }) => {
  const [newUpdateDescription, setNewUpdateDescription] = useState('');
  const [newStatus, setNewStatus] = useState(incident.status);
  const [isActive, setIsActive] = useState(incident.active);

  const getStatusInfo = (status) => {
    switch (status) {
      case 'Investigating':
        return { color: 'bg-red-500', icon: <FaSearch className="text-red-500" />, text: 'Investigating' };
      case 'Identified':
        return { color: 'bg-orange-500', icon: <FaBolt className="text-orange-500" />, text: 'Identified' };
      case 'Monitoring':
        return { color: 'bg-yellow-500', icon: <FaHourglassHalf className="text-yellow-500" />, text: 'Monitoring' };
      case 'Resolved':
        return { color: 'bg-green-500', icon: <FaCheckCircle className="text-green-500" />, text: 'Resolved' };
      default:
        return { color: 'bg-gray-500', icon: <FaInfoCircle className="text-gray-500" />, text: 'Unknown' };
    }
  };

  const statusInfo = getStatusInfo(incident.status);

  const handleUpdate = () => {
    if (onIncidentUpdate) {
      onIncidentUpdate(incident._id, newStatus, newUpdateDescription, isActive);
      setNewUpdateDescription('');
    }
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this incident?')) {
      if (onDeleteIncident) {
        onDeleteIncident(incident._id);
      }
    }
  };

  const getServiceName = (serviceId) => {
    const service = services.find((s) => s._id === serviceId);
    return service ? service.name : 'Unknown Service';
  };

  const formatDate = (timestamp) => {
    return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(timestamp));
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-4 border-l-4"
      style={{ borderColor: statusInfo.color.replace('bg-', '') }}> {/* Dynamic border color */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-2xl font-bold text-gray-800 mb-1 flex items-center space-x-2">
            {statusInfo.icon}
            <span>{incident.title}</span>
          </h3>
          <p className="text-sm text-gray-500 mb-2">Opened: {formatDate(incident.createdAt)}</p>
        </div>
        <span
          className={`px-4 py-2 rounded-full text-sm font-semibold ${statusInfo.color} text-white shadow-sm`}
        >
          {statusInfo.text}
        </span>
      </div>
      <p className="text-gray-700 text-base mb-4">{incident.description}</p>

      {incident.servicesAffected && incident.servicesAffected.length > 0 && (
        <div className="mb-4 p-3 bg-gray-50 rounded-md">
          <span className="font-semibold text-gray-700 text-sm block mb-2">Services Affected: </span>
          <div className="flex flex-wrap gap-2">
            {incident.servicesAffected.map((serviceId) => (
              <span
                key={serviceId}
                className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full border border-blue-200"
              >
                {getServiceName(serviceId)}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-gray-200">
        <h4 className="font-semibold text-gray-800 mb-3">Timeline:</h4>
        <ul className="relative border-l-2 border-gray-200 ml-3 pl-6">
          {incident.timeline.map((update, index) => (
            <li key={index} className="mb-6 relative">
              <div className="absolute w-3 h-3 bg-blue-500 rounded-full -left-[0.4rem] top-1.5 border border-white"></div>
              <p className="text-gray-800 mb-0.5"><strong>{update.status}:</strong> {update.description}</p>
              <span className="text-xs text-gray-500">{formatDate(update.timestamp)}</span>
            </li>
          ))}
        </ul>
      </div>

      {!publicView && onIncidentUpdate && isActive && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="font-semibold text-gray-800 mb-3">Add Update:</h4>
          <textarea
            rows="3"
            className="w-full p-3 border border-gray-300 rounded-md mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-300"
            placeholder="Add an update to this incident..."
            value={newUpdateDescription}
            onChange={(e) => setNewUpdateDescription(e.target.value)}
          ></textarea>
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-md mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-300"
          >
            <option value="Investigating">Investigating</option>
            <option value="Identified">Identified</option>
            <option value="Monitoring">Monitoring</option>
            <option value="Resolved">Resolved</option>
          </select>
          <label className="flex items-center mb-4 text-gray-700 text-base">
            <input
              type="checkbox"
              checked={!isActive}
              onChange={() => setIsActive(!isActive)}
              className="mr-2 h-4 w-4 text-blue-500 rounded focus:ring-blue-500 border-gray-300"
            />
            Mark as Resolved
          </label>
          <button
            onClick={handleUpdate}
            className="w-full py-3 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-300 font-semibold"
          >
            Update Incident
          </button>
          <button
            onClick={handleDelete}
            className="w-full py-3 px-4 mt-3 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition duration-300 font-semibold"
          >
            Delete Incident
          </button>
        </div>
      )}
    </div>
  );
};

export default IncidentCard;
