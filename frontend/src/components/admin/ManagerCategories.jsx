import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ categoryName: '', description: '' });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => fetchCategories(), []);

  function fetchCategories() {
    adminService.listCategories().then(res => setCategories(res.data)).catch(console.error);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (editingId) {
      adminService.updateCategory(editingId, form).then(() => {
        setForm({ categoryName: '', description: '' });
        setEditingId(null);
        fetchCategories();
      }).catch(console.error);
    } else {
      adminService.createCategory(form).then(() => {
        setForm({ categoryName: '', description: '' });
        fetchCategories();
      }).catch(console.error);
    }
  }

  function handleEdit(c) {
    setEditingId(c.categoryId);
    setForm({ categoryName: c.categoryName, description: c.description });
  }

  function handleDelete(id) {
    if (!confirm('Delete category?')) return;
    adminService.deleteCategory(id).then(fetchCategories).catch(console.error);
  }

  return (
    <div className="bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Categories</h2>

      <form onSubmit={handleSubmit} className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-2">
        <input required value={form.categoryName} onChange={e => setForm({...form, categoryName: e.target.value})} placeholder="Category name" className="p-2 border rounded" />
        <input value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Description" className="p-2 border rounded" />
        <div>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">{editingId ? 'Update' : 'Create'}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({categoryName:'',description:''}); }} className="ml-2 px-3 py-2 bg-gray-200 rounded">Cancel</button>}
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="text-left">
              <th className="px-2 py-2">Name</th>
              <th className="px-2 py-2">Description</th>
              <th className="px-2 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(c => (
              <tr key={c.categoryId} className="border-t">
                <td className="px-2 py-2">{c.categoryName}</td>
                <td className="px-2 py-2">{c.description}</td>
                <td className="px-2 py-2">
                  <button onClick={() => handleEdit(c)} className="mr-2 px-3 py-1 bg-yellow-400 rounded">Edit</button>
                  <button onClick={() => handleDelete(c.categoryId)} className="px-3 py-1 bg-red-500 text-white rounded">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}