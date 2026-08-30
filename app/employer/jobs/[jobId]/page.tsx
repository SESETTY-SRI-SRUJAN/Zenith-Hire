/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Cookies from 'js-cookie';
import Link from 'next/link';

export default function EmployerJobDetailsPage({ params }: { params: { jobId: string } }) {
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchJob = async () => {
    try {
      const token = Cookies.get('token');
      const res = await fetch(`http://localhost:5001/api/jobs/employer/${params.jobId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setJob(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJob();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.jobId]);

  const updateJobStatus = async (status: string) => {
    try {
      const token = Cookies.get('token');
      const res = await fetch(`http://localhost:5001/api/jobs/employer/${params.jobId}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) fetchJob();
    } catch (err) {
      console.error(err);
    }
  };

  const updateApplicationStatus = async (appId: string, status: string) => {
    try {
      const token = Cookies.get('token');
      const res = await fetch(`http://localhost:5001/api/jobs/employer/applications/${appId}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) fetchJob();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading job...</div>;
  if (!job) return <div className="p-8 text-center text-red-500">Job not found</div>;

  return (
    <ProtectedRoute allowedRoles={['EMPLOYER']}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          
          <div className="flex justify-between items-center mb-6">
            <Link href="/employer/jobs" className="text-gray-600 hover:underline">← Back to Jobs</Link>
          </div>

          {/* Job Details Card */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-start mb-4 border-b pb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{job.title}</h1>
                <p className="text-gray-600">{job.location} • {job.employmentType} • {job.workMode}</p>
              </div>
              <div className="flex gap-2">
                {job.status === 'OPEN' && <button onClick={() => updateJobStatus('CLOSED')} className="px-3 py-1 bg-red-100 text-red-800 rounded hover:bg-red-200">Close Job</button>}
                {job.status === 'CLOSED' && <button onClick={() => updateJobStatus('OPEN')} className="px-3 py-1 bg-green-100 text-green-800 rounded hover:bg-green-200">Reopen Job</button>}
                {job.status === 'DRAFT' && <button onClick={() => updateJobStatus('OPEN')} className="px-3 py-1 bg-blue-100 text-blue-800 rounded hover:bg-blue-200">Publish Job</button>}
                <span className="px-3 py-1 bg-gray-200 text-gray-800 rounded font-bold">{job.status}</span>
              </div>
            </div>

            <div className="text-sm text-gray-700 space-y-4">
              <p><strong>Description:</strong> {job.description}</p>
              <div className="grid grid-cols-2 gap-4">
                <p><strong>Experience Required:</strong> {job.experienceRequired} years</p>
                <p><strong>Openings:</strong> {job.openings}</p>
                <p><strong>Salary:</strong> {job.salaryMin ? `${job.salaryCurrency} ${job.salaryMin} - ${job.salaryMax}` : 'Not specified'}</p>
                <p><strong>Deadline:</strong> {job.applicationDeadline ? new Date(job.applicationDeadline).toLocaleDateString() : 'None'}</p>
              </div>
            </div>
          </div>

          {/* Applications Card */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">Applications ({job.applications?.length || 0})</h2>
            
            {job.applications?.length === 0 ? (
              <p className="text-gray-500 italic">No applications yet.</p>
            ) : (
              <div className="space-y-4">
                {job.applications.map((app: any) => (
                  <div key={app.id} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg text-black">{app.worker.user.name}</h3>
                        <p className="text-sm text-gray-600">{app.worker.profession} • {app.worker.location}</p>
                        <p className="text-sm text-gray-600">Email: {app.worker.user.email} | Phone: {app.worker.user.phone}</p>
                        <p className="text-xs text-gray-500 mt-1">Applied: {new Date(app.appliedAt).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="mb-2 font-bold text-sm text-gray-700">Status: {app.status}</p>
                        <select 
                          value={app.status}
                          onChange={(e) => updateApplicationStatus(app.id, e.target.value)}
                          className="text-sm border rounded p-1"
                        >
                          <option value="APPLIED">Applied</option>
                          <option value="REVIEWING">Reviewing</option>
                          <option value="SHORTLISTED">Shortlisted</option>
                          <option value="INTERVIEW">Interview</option>
                          <option value="ACCEPTED">Accepted</option>
                          <option value="REJECTED">Rejected</option>
                        </select>
                      </div>
                    </div>
                    {app.coverLetter && (
                      <div className="mt-3 bg-white p-3 rounded border text-sm">
                        <p className="font-semibold text-xs text-gray-500 mb-1">Cover Letter</p>
                        <p className="text-gray-800">{app.coverLetter}</p>
                      </div>
                    )}
                    {app.resumeUrl && (
                      <div className="mt-2">
                        <a href={app.resumeUrl} target="_blank" className="text-blue-600 text-sm hover:underline">View Resume</a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </ProtectedRoute>
  );
}
