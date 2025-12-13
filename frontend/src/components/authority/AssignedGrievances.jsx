import React, { useEffect, useState } from 'react';
import { authorityService } from '../../services/authorityService';
import UpdateStatusForm from './UpdateStatusForm';

export default function AssignedGrievances() {
  const email = JSON.parse(localStorage.getItem('user')).email;

  const [list, setList] = useState([]);
  const [selected, setSelected] = useState(null);

  const load = () => {
    authorityService.getAssigned(email).then(res => setList(res.data)).catch(console.error);
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="col-span-2 bg-white rounded shadow p-4">
        <h2 className="text-xl font-semibold mb-4">Assigned Grievances</h2>

        <table className="w-full table-auto">
          <thead>
            <tr className="text-left">
              <th className="px-2 py-2">Tracking ID</th>
              <th className="px-2 py-2">Citizen</th>
              <th className="px-2 py-2">Category</th>
              <th className="px-2 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {list.map((g) => (
              <tr key={g.grievanceId}
                className="border-t cursor-pointer hover:bg-gray-100"
                onClick={() => setSelected(g)}
              >
                <td className="px-2 py-2">{g.trackingId}</td>
                <td className="px-2 py-2">{g.citizenName}</td>
                <td className="px-2 py-2">{g.category}</td>
                <td className="px-2 py-2">{g.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        {selected ? (
          <UpdateStatusForm grievance={selected} onUpdated={() => { setSelected(null); load(); }} />
        ) : (
          <div className="p-4 bg-white rounded shadow text-gray-600">
            Select a grievance to update status
          </div>
        )}
      </div>
    </div>
  );
}