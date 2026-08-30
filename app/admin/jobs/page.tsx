/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Cookies from 'js-cookie';
import Link from 'next/link';

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const token = Cookies.get('token');
      const params = new URLSearchParams();
      if (search) params.append('search', search);

      const res = await fetch(`http://localhost:5001/api/admin/jobs?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setJobs(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchJobs();
  };

  const toggleModeration = async (id: string, currentStatus: boolean) => {
    const reason = !currentStatus ? prompt('Enter reason for removing this job from public discovery:') : null;
    if (!currentStatus && reason === null) return; // cancelled

    try {
      const token = Cookies.get('token');
      const res = await fetch(`http://localhost:5001/api/admin/jobs/${id}/moderate`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ isModerated: !currentStatus, moderationReason: reason })
      });
      if (res.ok) {
        fetchJobs();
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
              <h1 className="text-2xl font-bold text-gray-800">Job Moderation</h1>
            </div>
          </div>

          <div className="flex space-x-2 bg-white p-2 rounded-lg shadow">
            <Link href="/admin/dashboard" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded">Dashboard</Link>
            <Link href="/admin/users" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded">Manage Users</Link>
            <Link href="/admin/jobs" className="px-4 py-2 bg-gray-100 text-gray-800 rounded font-medium">Moderate Jobs</Link>
            <Link href="/admin/applications" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded">View Applications</Link>
          </div>

          <form onSubmit={handleSearch} className="bg-white p-4 rounded-lg shadow flex gap-4">
            <input 
              type="text" 
              placeholder="Search by title or company..." 
              value={search} onChange={e => setSearch(e.target.value)}
              className="flex-grow px-3 py-2 border rounded-md text-black"
            />
            <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 font-bold">
              Search
            </button>
          </form>

          {loading ? (
            <p className="text-center py-8">Loading jobs...</p>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100 border-b">
                    <th className="p-4 text-gray-600">Job Title & Company</th>
                    <th className="p-4 text-gray-600">Employer Status</th>
                    <th className="p-4 text-gray-600">Moderation Status</th>
                    <th className="p-4 text-gray-600">Apps</th>
                    <th className="p-4 text-gray-600 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map(job => (
                    <tr key={job.id} className="border-b hover:bg-gray-50">
                      <td className="p-4">
                        <p className="font-bold text-gray-800">{job.title}</p>
                        <p className="text-sm text-gray-600">{job.employer.companyName}</p>
                        <p className="text-xs text-gray-400 mt-1">{new Date(job.createdAt).toLocaleDateString()}</p>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 text-xs rounded-full font-bold ${
                          job.status === 'OPEN' ? 'bg-green-100 text-green-800' :
                          job.status === 'CLOSED' ? 'bg-red-100 text-red-800' : 'bg-gray-200 text-gray-800'
                        }`}>
                          {job.status}
                        </span>
                      </td>
                      <td className="p-4">
                        {job.isModerated ? (
                          <div>
                            <span className="text-red-600 font-bold text-sm flex items-center gap-1">
                              ⚠️ REMOVED
                            </span>
                            <p className="text-xs text-gray-500 max-w-xs mt-1" title={job.moderationReason}>
                              {job.moderationReason || 'No reason'}
                            </p>
                          </div>
                        ) : (
                          <span className="text-gray-500 text-sm">Clear</span>
                        )}
                      </td>
                      <td className="p-4 font-semibold text-gray-700">
                        {job._count?.applications || 0}
                      </td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => toggleModeration(job.id, job.isModerated)}
                          className={`px-3 py-1 text-sm rounded ${
                            job.isModerated ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' : 'border border-red-500 text-red-600 hover:bg-red-50'
                          }`}
                        >
                          {job.isModerated ? 'Restore' : 'Remove Publicly'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {jobs.length === 0 && (
                <div className="p-8 text-center text-gray-500">No jobs found.</div>
              )}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
