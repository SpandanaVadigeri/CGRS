import { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    adminService.analytics().then(res => setData(res.data));
  }, []);

  if (!data) return null;

  return (
    <div className="p-6 grid grid-cols-4 gap-4">
      {Object.entries(data).map(([k,v]) =>
        <div key={k} className="bg-white p-4 shadow rounded">
          <h3>{k}</h3>
          <p className="text-2xl">{v}</p>
        </div>
      )}
    </div>
  );
}
