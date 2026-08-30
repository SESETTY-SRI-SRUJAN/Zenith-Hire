/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Cookies from 'js-cookie';
import Link from 'next/link';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = Cookies.get('token');
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (roleFilter) params.append('role', roleFilter);

      const res = await fetch(`http://localhost:5001/api/admin/users?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setUsers(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchUsers();
  };

  const toggleUserStatus = async (id: string, currentStatus: boolean) => {
    const reason = !currentStatus ? null : prompt('Enter reason for suspension:');
    if (!currentStatus && reason === null) return; // cancelled

    try {
      const token = Cookies.get('token');
      const res = await fetch(`http://localhost:5001/api/admin/users/${id}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ isActive: !currentStatus, suspensionReason: reason })
      });
      if (res.ok) {
        fetchUsers();
      } else {
        const data = await res.json();
        alert(`Error: ${data.message}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex justify-between items-center bg-white rounded-lg shadow p-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
            </div>
          </div>

          <div className="flex space-x-2 bg-white p-2 rounded-lg shadow">
            <Link href="/admin/dashboard" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded">Dashboard</Link>
            <Link href="/admin/users" className="px-4 py-2 bg-gray-100 text-gray-800 rounded font-medium">Manage Users</Link>
            <Link href="/admin/jobs" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded">Moderate Jobs</Link>
            <Link href="/admin/applications" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded">View Applications</Link>
          </div>

          <form onSubmit={handleSearch} className="bg-white p-4 rounded-lg shadow flex gap-4">
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              value={search} onChange={e => setSearch(e.target.value)}
              className="flex-grow px-3 py-2 border rounded-md text-black"
            />
            <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="px-3 py-2 border rounded-md text-black">
              <option value="">All Roles</option>
              <option value="WORKER">Workers</option>
              <option value="EMPLOYER">Employers</option>
              <option value="ADMIN">Admins</option>
            </select>
            <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 font-bold">
              Search
            </button>
          </form>

          {loading ? (
            <p className="text-center py-8">Loading users...</p>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100 border-b">
                    <th className="p-4 text-gray-600">User Info</th>
                    <th className="p-4 text-gray-600">Role</th>
                    <th className="p-4 text-gray-600">Status</th>
                    <th className="p-4 text-gray-600">Joined</th>
                    <th className="p-4 text-gray-600 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="border-b hover:bg-gray-50">
                      <td className="p-4">
                        <p className="font-bold text-gray-800">{u.name}</p>
                        <p className="text-sm text-gray-500">{u.email}</p>
                        <p className="text-xs text-gray-400">{u.phone}</p>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 text-xs rounded-full font-bold ${
                          u.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                          u.role === 'EMPLOYER' ? 'bg-blue-100 text-blue-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4">
                        {u.isActive ? (
                          <span className="text-green-600 font-medium text-sm">Active</span>
                        ) : (
                          <div>
                            <span className="text-red-600 font-medium text-sm">Suspended</span>
                            <p className="text-xs text-gray-500 max-w-xs truncate" title={u.suspensionReason}>
                              {u.suspensionReason || 'No reason'}
                            </p>
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-sm text-gray-600">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        {u.role !== 'ADMIN' && (
                          <button 
                            onClick={() => toggleUserStatus(u.id, u.isActive)}
                            className={`px-3 py-1 text-sm rounded ${
                              u.isActive ? 'border border-red-500 text-red-600 hover:bg-red-50' : 'bg-green-600 text-white hover:bg-green-700'
                            }`}
                          >
                            {u.isActive ? 'Suspend' : 'Reactivate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {users.length === 0 && (
                <div className="p-8 text-center text-gray-500">No users found.</div>
              )}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
