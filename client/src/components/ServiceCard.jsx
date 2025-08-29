import React, { useState, useEffect } from 'react';
import { FaCheckCircle, FaExclamationCircle, FaTimesCircle, FaMinusCircle, FaInfoCircle } from 'react-icons/fa';

const ServiceCard = ({ service, onStatusChange, onEditService, onDeleteService, publicView = false }) => {
  const [currentStatus, setCurrentStatus] = useState(service.status);
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(service.name);
  const [editedDescription, setEditedDescription] = useState(service.description);

  useEffect(() => {
    setCurrentStatus(service.status);
    setEditedName(service.name);
    setEditedDescription(service.description);
  }, [service]);

  const getStatusInfo = (status) => {
    switch (status) {
      case 'Operational':
        return { color: 'bg-green-500', icon: <FaCheckCircle className="text-green-500" />, text: 'Operational' };
      case 'Degraded Performance':
        return {
          color: 'bg-yellow-500',
          icon: <FaExclamationCircle className="text-yellow-500" />,
          text: 'Degraded Performance',
        };
      case 'Partial Outage':
        return { color: 'bg-orange-500', icon: <FaMinusCircle className="text-orange-500" />, text: 'Partial Outage' };
      case 'Major Outage':
        return { color: 'bg-red-500', icon: <FaTimesCircle className="text-red-500" />, text: 'Major Outage' };
      default:
        return { color: 'bg-gray-500', icon: <FaInfoCircle className="text-gray-500" />, text: 'Unknown' };
    }
  };

  const statusInfo = getStatusInfo(currentStatus);

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    setCurrentStatus(newStatus);
    if (onStatusChange) {
      onStatusChange(service._id, newStatus);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    if (onEditService) {
      onEditService(service._id, { name: editedName, description: editedDescription });
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      if (onDeleteService) {
        onDeleteService(service._id);
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-6 flex flex-col space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {statusInfo.icon}
          {isEditing ? (
            <input
              type="text"
              value={editedName}
              onChange={(e) => setEditedName(e.target.value)}
              className="text-xl font-semibold text-gray-800 border-b border-gray-300 focus:outline-none focus:border-blue-500"
            />
          ) : (
            <h3 className="text-xl font-semibold text-gray-800">{service.name}</h3>
          )}
        </div>
        {!publicView && (
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color} text-white`}
          >
            {statusInfo.text}
          </span>
        )}
      </div>
      {isEditing ? (
        <textarea
          value={editedDescription}
          onChange={(e) => setEditedDescription(e.target.value)}
          className="text-gray-600 text-sm flex-grow border-b border-gray-300 focus:outline-none focus:border-blue-500"
          rows="3"
        ></textarea>
      ) : (
        <p className="text-gray-600 text-sm flex-grow">{service.description || 'No description provided.'}</p>
      )}
      <div className="flex items-center justify-between border-t border-gray-200 pt-4 mt-auto">
        {publicView ? (
          <div className="flex items-center space-x-2">
            {statusInfo.icon}
            <span className={`text-sm font-medium px-3 py-1 rounded-full ${statusInfo.color} text-white`}>
              {statusInfo.text}
            </span>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <select
              value={currentStatus}
              onChange={handleStatusChange}
              className={`block w-auto py-2 px-4 pr-8 text-sm leading-tight border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer transition duration-300 ${statusInfo.color} text-white`}
            >
              <option value="Operational" className="bg-white text-gray-900">Operational</option>
              <option value="Degraded Performance" className="bg-white text-gray-900">Degraded Performance</option>
              <option value="Partial Outage" className="bg-white text-gray-900">Partial Outage</option>
              <option value="Major Outage" className="bg-white text-gray-900">Major Outage</option>
            </select>
            {isEditing ? (
              <button
                onClick={handleSave}
                className="px-3 py-2 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600 transition duration-300"
              >
                Save
              </button>
            ) : (
              <button
                onClick={handleEdit}
                className="px-3 py-2 bg-gray-200 text-gray-800 rounded-md text-sm hover:bg-gray-300 transition duration-300"
              >
                Edit
              </button>
            )}
            <button
              onClick={handleDelete}
              className="px-3 py-2 bg-red-500 text-white rounded-md text-sm hover:bg-red-600 transition duration-300"
            >
              Delete
            </button>
          </div>
        )}
        <span className="text-xs text-gray-500">Last updated: {new Date(service.updatedAt).toLocaleString()}</span>
      </div>
    </div>
  );
};

export default ServiceCard;
