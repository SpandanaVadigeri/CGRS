import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import GrievanceTracker from '../GrievanceTracker'; // reuse your existing component for single view

export default function AdminGrievanceList() {
  const [grievances, setGrievances] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    adminService.listGrievances()
      .then(res => setGrievances(res.data))
      .catch(err => console.error(err));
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
                <tr key={g.grievanceId} className="border-t hover:bg-gray-50 cursor-pointer" onClick={() => setSelected(g)}>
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
          {selected ? (
            <div className="bg-gray-50 p-4 rounded shadow-inner">
              <h3 className="font-bold text-lg mb-2">Details for {selected.trackingId}</h3>
              <GrievanceTracker grievance={selected} />

              <div className="mt-6 border-t pt-4">
                <h4 className="font-semibold mb-2">Assign Authority</h4>
                <ManualAssignment grievanceId={selected.grievanceId} onAssigned={() => setSelected(null)} />
              </div>
            </div>
          ) : (
            <div className="text-gray-600">Select a grievance to view details</div>
          )}
        </div>
      </div>
    </div>
  );
}

function ManualAssignment({ grievanceId, onAssigned }) {
  const [authorities, setAuthorities] = React.useState([]);
  const [selectedAuth, setSelectedAuth] = React.useState('');

  React.useEffect(() => {
    adminService.listAuthorities().then(res => setAuthorities(res.data));
  }, []);

  const handleAssign = () => {
    if (!selectedAuth) return alert("Select an authority first");
    adminService.assignGrievance(grievanceId, selectedAuth)
      .then(() => {
        alert("Assigned successfully");
        onAssigned();
        window.location.reload(); // simple reload to update list
      })
      .catch(err => alert("Failed to assign: " + err.message));
  };

  return (
    <div className="flex gap-2">
      <select className="border p-2 rounded" value={selectedAuth} onChange={e => setSelectedAuth(e.target.value)}>
        <option value="">-- Select Authority --</option>
        {authorities.map(a => (
          <option key={a.authorityId} value={a.authorityId}>
            {a.fullName} ({a.department} - {a.designation})
          </option>
        ))}
      </select>
      <button onClick={handleAssign} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
        Assign
      </button>
    </div>
  );
}