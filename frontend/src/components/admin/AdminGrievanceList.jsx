import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import GrievanceTracker from '../GrievanceTracker'; // reuse your existing component for single view

export default function AdminGrievanceList() {
  const [grievances, setGrievances] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    adminService.listGrievances().then(res => setGrievances(res.data)).catch(console.error);
  }, []);

  return (
    <div className="bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">All Grievances</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="text-left">
                <th className="px-2 py-2">Tracking ID</th>
                <th className="px-2 py-2">Category</th>
                <th className="px-2 py-2">Status</th>
                <th className="px-2 py-2">Priority</th>
                <th className="px-2 py-2">Citizen</th>
              </tr>
            </thead>
            <tbody>
              {grievances.map(g => (
                <tr key={g.grievanceId} className="border-t hover:bg-gray-50 cursor-pointer" onClick={()=>setSelected(g)}>
                  <td className="px-2 py-2">{g.trackingId}</td>
                  <td className="px-2 py-2">{g.category}</td>
                  <td className="px-2 py-2">{g.status}</td>
                  <td className="px-2 py-2">{g.priority}</td>
                  <td className="px-2 py-2">{g.citizenName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          {selected ? <GrievanceTracker grievance={selected} /> : <div className="text-gray-600">Select a grievance to view details</div>}
        </div>
      </div>
    </div>
  );
}