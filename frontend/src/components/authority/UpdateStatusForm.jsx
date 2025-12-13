import React, { useState } from 'react';
import { authorityService } from '../../services/authorityService';

export default function UpdateStatusForm({ grievance, onUpdated }) {
  const email = JSON.parse(localStorage.getItem('user')).email;

  const [status, setStatus] = useState(grievance.status);
  const [comments, setComments] = useState("");

  const update = () => {
    authorityService.updateStatus(grievance.grievanceId, { status, comments }, email)
      .then(() => onUpdated())
      .catch(console.error);
  };

  const options = ["IN_PROGRESS", "RESOLVED"];

  return (
    <div className="p-4 bg-white rounded shadow">
      <h3 className="text-lg font-semibold mb-3">Update Status</h3>

      <p className="mb-2"><strong>Tracking ID:</strong> {grievance.trackingId}</p>

      <label>Status</label>
      <select value={status} onChange={e => setStatus(e.target.value)} className="w-full border p-2 rounded mb-3">
        {options.map(s => <option key={s}>{s}</option>)}
      </select>

      <label>Comments</label>
      <textarea value={comments} onChange={e => setComments(e.target.value)} className="w-full border p-2 rounded mb-3" />

      <button onClick={update} className="bg-green-700 text-white px-4 py-2 rounded w-full">
        Update
      </button>
    </div>
  );
}