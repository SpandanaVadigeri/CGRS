import { useEffect, useState } from 'react';
import { authorityService } from '../services/authorityService';
import GrievanceCard from '../components/GrievanceCard';

export default function AuthorityDashboard() {
  const [list, setList] = useState([]);

  useEffect(() => {
    authorityService.getAssigned().then(res => setList(res.data));
  }, []);

  return (
    <div className="p-6 grid gap-4">
      {list.map(g =>
        <GrievanceCard key={g.grievanceId} grievance={g}
          onUpdate={(status) =>
            authorityService.updateStatus(g.grievanceId, { status })} />
      )}
    </div>
  );
}
