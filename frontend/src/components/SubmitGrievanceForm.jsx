import React, { useState, useEffect } from 'react';
import { grievanceService } from '../services/grievanceService';
import { toast } from 'react-toastify';

export default function SubmitGrievanceForm({ onSuccess }) {
  // We use a simple window property for persistence across re-renders for this demo, 
  // or better, a local state variable.
  const [lastId, setLastId] = useState(null);

  const [formData, setFormData] = useState({
    categoryId: '',
    description: '',
    latitude: '',
    longitude: '',
    priority: 'MEDIUM',
  });

  const [files, setFiles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [filePreviews, setFilePreviews] = useState([]);

  useEffect(() => {
    setLoading(true);
    grievanceService.getCategories()
      .then((res) => {
        setCategories(res.data);
      })
      .catch(() => {
        toast.error('Failed to load categories');
      })
      .finally(() => setLoading(false));
  }, []);

  const getLocation = () => {
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        }));
        toast.success('Location captured!');
        setLocationLoading(false);
      },
      () => {
        toast.error('Unable to get location');
        setLocationLoading(false);
      }
    );
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        categoryId: parseInt(formData.categoryId),
        description: formData.description,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        priority: formData.priority,
      };

      const payload = new FormData();
      payload.append(
        'data',
        new Blob([JSON.stringify(data)], { type: 'application/json' })
      );

      if (files.length > 0) {
        files.forEach((file) => payload.append('files', file));
      }

      const response = await grievanceService.submitGrievance(payload);

      const tId = response?.data?.data?.trackingId;
      setLastId(tId);
      window.lastTrackingId = tId;

      toast.success(
        `Grievance submitted! Tracking ID: ${tId}`
      );


      setFormData({
        categoryId: '',
        description: '',
        latitude: '',
        longitude: '',
        priority: 'MEDIUM',
      });
      setFiles([]);

      setFiles([]);
      setFilePreviews([]);

      if (onSuccess) {
        onSuccess();
      }

    } catch (error) {
      toast.error('Failed to submit grievance');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-6">Submit New Grievance</h2>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* CATEGORY */}
        <div>
          <label className="block text-sm font-medium mb-2">Category</label>
          <select
            name="categoryId"
            value={formData.categoryId}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg"
            required
          >
            <option value="">Select Category</option>
            {categories.map(cat => (
              <option key={cat.categoryId} value={cat.categoryId}>
                {cat.categoryName}
              </option>
            ))}
          </select>
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="block text-sm font-medium mb-2">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            className="w-full px-4 py-2 border rounded-lg"
            required
            minLength={10}
            placeholder="Please provide details (at least 10 characters)..."
          />
        </div>

        {/* FILE UPLOAD */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Upload Images / Videos / Audio
          </label>
          <input
            type="file"
            multiple
            accept="image/*,video/*,audio/*"
            onChange={(e) => {
              const selectedFiles = Array.from(e.target.files);

              // Filter large files
              const validFiles = selectedFiles.filter(file => {
                if (file.size > 100 * 1024 * 1024) { // 100MB
                  toast.error(`File ${file.name} is too large (Max 100MB)`);
                  return false;
                }
                return true;
              });

              if (validFiles.length > 0) {
                setFiles(prev => [...prev, ...validFiles]);
                const newPreviews = validFiles.map(file => URL.createObjectURL(file));
                setFilePreviews(prev => [...prev, ...newPreviews]);
              }
            }}
            className="w-full"
          />
          {files.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Selected Files ({files.length}):</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {files.map((file, i) => {
                  const fileType = file.type.split('/')[0]; // 'image', 'video', or 'audio'
                  const preview = filePreviews[i];

                  return (
                    <div key={i} className="relative border-2 border-gray-200 rounded-lg p-2 bg-gray-50">
                      {fileType === 'image' && (
                        <img
                          src={preview}
                          alt={`Preview ${i + 1}`}
                          className="w-full h-20 object-cover rounded"
                        />
                      )}
                      {fileType === 'video' && (
                        <div className="w-full h-20 bg-purple-100 rounded flex items-center justify-center">
                          <svg className="w-10 h-10 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                          </svg>
                        </div>
                      )}
                      {fileType === 'audio' && (
                        <div className="w-full h-20 bg-green-100 rounded flex items-center justify-center">
                          <svg className="w-10 h-10 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                          </svg>
                        </div>
                      )}
                      <p className="text-xs text-gray-600 mt-1 truncate" title={file.name}>
                        {file.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFiles(prev => prev.filter((_, idx) => idx !== i));
                          setFilePreviews(prev => prev.filter((_, idx) => idx !== i));
                        }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-md"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                      <p className="text-xs text-gray-400">
                        {(file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* PRIORITY */}
        <div>
          <label className="block text-sm font-medium mb-2">Priority</label>
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg"
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>

        {/* LOCATION */}
        <div className="grid grid-cols-2 gap-4">
          <input
            type="number"
            name="latitude"
            value={formData.latitude}
            onChange={handleChange}
            placeholder="Latitude"
            required
            className="px-4 py-2 border rounded-lg"
          />
          <input
            type="number"
            name="longitude"
            value={formData.longitude}
            onChange={handleChange}
            placeholder="Longitude"
            required
            className="px-4 py-2 border rounded-lg"
          />
        </div>

        <button
          type="button"
          onClick={getLocation}
          disabled={locationLoading}
          className="w-full bg-green-600 text-white py-2 rounded-lg"
        >
          {locationLoading ? 'Getting location...' : 'Use Current Location'}
        </button>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold"
        >
          {loading ? 'Submitting...' : 'Submit Grievance'}
        </button>
      </form>

      {/* SUCCESS MESSAGE */}
      {lastId && (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="text-lg font-bold text-green-800">Grievance Submitted!</h3>
          <p className="text-green-700">
            Your Tracking ID is: <span className="font-mono font-bold bg-white px-2 py-1 rounded border">{lastId}</span>
          </p>
          <p className="text-sm text-green-600 mt-2">
            Please save this ID to track your grievance status.
          </p>
        </div>
      )}
    </div>
  );
}