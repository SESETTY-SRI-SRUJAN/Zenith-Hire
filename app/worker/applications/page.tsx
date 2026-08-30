/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Cookies from 'js-cookie';
import Link from 'next/link';

export default function WorkerApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      const token = Cookies.get('token');
      const res = await fetch('http://localhost:5001/api/jobs/worker/applications', {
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

  const handleWithdraw = async (appId: string) => {
    if (!confirm('Are you sure you want to withdraw this application?')) return;
    try {
      const token = Cookies.get('token');
      const res = await fetch(`http://localhost:5001/api/jobs/worker/applications/${appId}/withdraw`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchApplications();
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPLIED': return 'bg-blue-100 text-blue-800';
      case 'REVIEWING': 
      case 'UNDER_REVIEW': return 'bg-yellow-100 text-yellow-800';
      case 'SHORTLISTED': 
      case 'INTERVIEW': return 'bg-purple-100 text-purple-800';
      case 'ACCEPTED':
      case 'SELECTED':
      case 'HIRED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'WITHDRAWN': return 'bg-gray-200 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <ProtectedRoute allowedRoles={['WORKER']}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800">My Applications</h1>
            <Link href="/worker/dashboard" className="text-blue-600 hover:underline">Back to Dashboard</Link>
          </div>

          {loading ? (
            <p className="text-center py-8">Loading applications...</p>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              {applications.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <p>You haven&apos;t applied to any jobs yet.</p>
                  <Link href="/worker/jobs" className="text-blue-600 hover:underline mt-2 inline-block">Find Jobs</Link>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-100 border-b">
                      <th className="p-4 text-gray-600">Job Role</th>
                      <th className="p-4 text-gray-600">Company</th>
                      <th className="p-4 text-gray-600">Applied On</th>
                      <th className="p-4 text-gray-600">Status</th>
                      <th className="p-4 text-gray-600 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map(app => (
                      <tr key={app.id} className="border-b hover:bg-gray-50">
                        <td className="p-4">
                          <Link href={`/worker/jobs/${app.job.id}`} className="font-bold text-blue-700 hover:underline">
                            {app.job.title}
                          </Link>
                        </td>
                        <td className="p-4 text-gray-700 font-medium">
                          {app.job.employer.companyName}
                        </td>
                        <td className="p-4 text-sm text-gray-600">
                          {new Date(app.appliedAt).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 text-xs rounded-full font-bold ${getStatusColor(app.status)}`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          {app.status !== 'WITHDRAWN' && app.status !== 'REJECTED' && app.status !== 'HIRED' && (
                            <button 
                              onClick={() => handleWithdraw(app.id)} 
                              className="text-red-500 hover:underline text-sm font-medium"
                            >
                              Withdraw
                            </button>
                          )}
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
