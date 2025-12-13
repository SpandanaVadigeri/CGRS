import React, { useState, useEffect } from 'react';
import { grievanceService } from '../services/grievanceService';
import { toast } from 'react-toastify';

export default function SubmitGrievanceForm() {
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

  useEffect(() => {
    setCategories([
      { categoryId: 1, categoryName: 'Pothole' },
      { categoryId: 2, categoryName: 'Streetlight' },
      { categoryId: 3, categoryName: 'Garbage Collection' },
      { categoryId: 4, categoryName: 'Water Supply' },
    ]);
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

      toast.success(
        `Grievance submitted! Tracking ID: ${response?.data?.data?.trackingId}`
        );


      setFormData({
        categoryId: '',
        description: '',
        latitude: '',
        longitude: '',
        priority: 'MEDIUM',
      });
      setFiles([]);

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
            accept="image/,video/,audio/*"
            onChange={(e) => setFiles(Array.from(e.target.files))}
            className="w-full"
          />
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
    </div>
  );
}