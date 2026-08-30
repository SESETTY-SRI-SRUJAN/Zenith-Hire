/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Cookies from 'js-cookie';
import Link from 'next/link';

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const token = Cookies.get('token');
      const res = await fetch(`http://localhost:5001/api/admin/applications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setApplications(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex justify-between items-center bg-white rounded-lg shadow p-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Application Oversight</h1>
              <p className="text-gray-500 text-sm">Read-only global view of all applications</p>
            </div>
          </div>

          <div className="flex space-x-2 bg-white p-2 rounded-lg shadow">
            <Link href="/admin/dashboard" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded">Dashboard</Link>
            <Link href="/admin/users" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded">Manage Users</Link>
            <Link href="/admin/jobs" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded">Moderate Jobs</Link>
            <Link href="/admin/applications" className="px-4 py-2 bg-gray-100 text-gray-800 rounded font-medium">View Applications</Link>
          </div>

          {loading ? (
            <p className="text-center py-8">Loading applications...</p>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100 border-b">
                    <th className="p-4 text-gray-600">Applicant</th>
                    <th className="p-4 text-gray-600">Job Target</th>
                    <th className="p-4 text-gray-600">Company</th>
                    <th className="p-4 text-gray-600">Status</th>
                    <th className="p-4 text-gray-600">Applied On</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map(app => (
                    <tr key={app.id} className="border-b hover:bg-gray-50">
                      <td className="p-4">
                        <p className="font-bold text-gray-800">{app.worker.user.name}</p>
                        <p className="text-xs text-gray-500">{app.worker.user.email}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-medium text-blue-700">{app.job.title}</p>
                      </td>
                      <td className="p-4 text-gray-700">
                        {app.job.employer.companyName}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-1 text-xs rounded-full bg-gray-200 text-gray-800 font-bold">
                          {app.status}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-gray-600">
                        {new Date(app.appliedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {applications.length === 0 && (
                <div className="p-8 text-center text-gray-500">No applications found.</div>
              )}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
