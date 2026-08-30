/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/lib/authContext';
import Cookies from 'js-cookie';
import Link from 'next/link';

export default function EmployerJobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      const token = Cookies.get('token');
      const res = await fetch('http://localhost:5001/api/jobs/employer', {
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
    if (user) fetchJobs();
  }, [user]);

  const handleDeleteDraft = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this draft?')) return;
    try {
      const token = Cookies.get('token');
      const res = await fetch(`http://localhost:5001/api/jobs/employer/${jobId}/draft`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchJobs();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['EMPLOYER']}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800">My Jobs</h1>
            <div className="space-x-4">
              <Link href="/employer/dashboard" className="text-gray-600 hover:underline">Dashboard</Link>
              <Link href="/employer/jobs/create" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                Post New Job
              </Link>
            </div>
          </div>

          {loading ? (
            <p>Loading jobs...</p>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              {jobs.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <p>You haven&apos;t posted any jobs yet.</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-100 border-b">
                      <th className="p-4 text-gray-600">Job Title</th>
                      <th className="p-4 text-gray-600">Status</th>
                      <th className="p-4 text-gray-600">Applications</th>
                      <th className="p-4 text-gray-600">Posted</th>
                      <th className="p-4 text-gray-600 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map(job => (
                      <tr key={job.id} className="border-b hover:bg-gray-50">
                        <td className="p-4">
                          <p className="font-bold text-gray-800">{job.title}</p>
                          <p className="text-sm text-gray-500">{job.location} • {job.employmentType}</p>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            job.status === 'OPEN' ? 'bg-green-100 text-green-800' :
                            job.status === 'CLOSED' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {job.status}
                          </span>
                        </td>
                        <td className="p-4 font-semibold text-gray-700">
                          {job._count?.applications || 0}
                        </td>
                        <td className="p-4 text-sm text-gray-600">
                          {new Date(job.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-4 text-right space-x-2">
                          {job.status === 'DRAFT' && (
                            <button onClick={() => handleDeleteDraft(job.id)} className="text-red-500 hover:underline text-sm">Delete</button>
                          )}
                          <Link href={`/employer/jobs/${job.id}`} className="text-blue-600 hover:underline text-sm font-medium">
                            Manage
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
