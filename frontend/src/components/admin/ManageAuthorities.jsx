import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';

export default function ManageAuthorities() {
  const [authorities, setAuthorities] = useState([]);
  const [form, setForm] = useState({ userId: '', department: '', designation: '' });

  useEffect(() => fetchAuthorities(), []);

  function fetchAuthorities() {
    adminService.listAuthorities().then(res => setAuthorities(res.data)).catch(console.error);
  }

  function handleSubmit(e) {
    e.preventDefault();
    adminService.createAuthority(form.userId, form.department, form.designation)
      .then(() => {
        setForm({ userId: '', department: '', designation: '' });
        fetchAuthorities();
      }).catch(console.error);
  }

  function handleDelete(id) {
    if (!confirm('Delete authority?')) return;
    adminService.deleteAuthority(id).then(fetchAuthorities).catch(console.error);
  }

  return (
    <div className="bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Authorities</h2>

      <form onSubmit={handleSubmit} className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-2">
        <input required value={form.userId} onChange={e=>setForm({...form,userId:e.target.value})} placeholder="User ID" className="p-2 border rounded" />
        <input required value={form.department} onChange={e=>setForm({...form,department:e.target.value})} placeholder="Department" className="p-2 border rounded" />
        <input required value={form.designation} onChange={e=>setForm({...form,designation:e.target.value})} placeholder="Designation" className="p-2 border rounded" />
        <div>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Create</button>
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="text-left">
              <th className="px-2 py-2">Name</th>
              <th className="px-2 py-2">Email</th>
              <th className="px-2 py-2">Department</th>
              <th className="px-2 py-2">Designation</th>
              <th className="px-2 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {authorities.map(a => (
              <tr key={a.authorityId} className="border-t">
                <td className="px-2 py-2">{a.fullName}</td>
                <td className="px-2 py-2">{a.email}</td>
                <td className="px-2 py-2">{a.department}</td>
                <td className="px-2 py-2">{a.designation}</td>
                <td className="px-2 py-2">
                  <button onClick={() => handleDelete(a.authorityId)} className="px-3 py-1 bg-red-500 text-white rounded">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}