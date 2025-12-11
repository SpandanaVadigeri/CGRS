import { useState } from 'react';
import { grievanceService } from '../services/grievanceService';

export default function CitizenDashboard() {
  const [trackingId, setTrackingId] = useState('');
  const [grievance, setGrievance] = useState(null);

  const track = async () => {
    const res = await grievanceService.track(trackingId);
    setGrievance(res.data);
  };

  return (
    <div className="p-6">
      <input className="border p-2"
        placeholder="Tracking ID"
        onChange={e => setTrackingId(e.target.value)} />
      <button onClick={track}
        className="bg-blue-600 text-white px-4 py-2 ml-2">
        Track
      </button>

      {grievance && (
        <div className="mt-4">
          <p>Status: {grievance.status}</p>
          <p>{grievance.description}</p>
        </div>
      )}
    </div>
  );
}
