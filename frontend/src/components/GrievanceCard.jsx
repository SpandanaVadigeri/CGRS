export default function GrievanceCard({ grievance, onUpdate }) {
  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-bold">{grievance.category}</h3>
      <p className="text-sm text-gray-600">{grievance.description}</p>

      <div className="flex justify-between mt-3">
        <span>Status: {grievance.status}</span>
        {onUpdate && (
          <select
            value={grievance.status}
            onChange={(e) => onUpdate(e.target.value)}
            className="border px-2 py-1"
          >
            <option>OPEN</option>
            <option>ASSIGNED</option>
            <option>IN_PROGRESS</option>
            <option>RESOLVED</option>
            <option>CLOSED</option>
          </select>
        )}
      </div>
    </div>
  );
}
