/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Cookies from 'js-cookie';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function WorkerJobDetailsPage({ params }: { params: { jobId: string } }) {
  const router = useRouter();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Application Modal state
  const [showApply, setShowApply] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const token = Cookies.get('token');
        const res = await fetch(`http://localhost:5001/api/jobs/worker/jobs/${params.jobId}`, {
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
    fetchJob();
  }, [params.jobId]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplying(true);
    setApplyError('');
    
    try {
      const token = Cookies.get('token');
      const res = await fetch(`http://localhost:5001/api/jobs/worker/jobs/${params.jobId}/apply`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ coverLetter: coverLetter || null })
      });
      if (res.ok) {
        router.push('/worker/applications');
      } else {
        const data = await res.json();
        setApplyError(data.message || 'Error applying to job');
      }
    } catch (err) {
      setApplyError('An error occurred.');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading job...</div>;
  if (!job) return <div className="p-8 text-center text-red-500">Job not found or closed</div>;

  return (
    <ProtectedRoute allowedRoles={['WORKER']}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Link href="/worker/jobs" className="text-blue-600 hover:underline">← Back to Search</Link>

          <div className="bg-white rounded-lg shadow p-8">
            <div className="flex justify-between items-start mb-6 border-b pb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
                <p className="text-xl text-gray-700 mt-2">{job.employer.companyName}</p>
                <p className="text-gray-500 mt-1">{job.location} • {job.workMode} • {job.employmentType}</p>
                {job.employer.website && (
                  <a href={job.employer.website} target="_blank" className="text-blue-500 text-sm hover:underline mt-1 inline-block">Visit Website</a>
                )}
              </div>
              <button 
                onClick={() => setShowApply(true)}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 transition"
              >
                Apply Now
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-3">Job Description</h2>
                  <div className="text-gray-700 whitespace-pre-wrap">{job.description}</div>
                </div>
                {job.employer.description && (
                  <div>
                    <h2 className="text-xl font-bold text-gray-800 mb-3">About the Company</h2>
                    <div className="text-gray-700 whitespace-pre-wrap">{job.employer.description}</div>
                  </div>
                )}
              </div>
              
              <div className="space-y-6">
                <div className="bg-blue-50 p-6 rounded-lg">
                  <h3 className="font-bold text-gray-900 mb-4">Job Overview</h3>
                  <ul className="space-y-3 text-sm text-gray-700">
                    <li><strong>Experience:</strong> {job.experienceRequired} years</li>
                    <li><strong>Salary:</strong> {job.salaryMin ? `${job.salaryCurrency} ${job.salaryMin} - ${job.salaryMax}` : 'Undisclosed'}</li>
                    <li><strong>Openings:</strong> {job.openings}</li>
                    <li><strong>Posted:</strong> {new Date(job.createdAt).toLocaleDateString()}</li>
                    {job.applicationDeadline && (
                      <li><strong>Deadline:</strong> {new Date(job.applicationDeadline).toLocaleDateString()}</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showApply && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-lg w-full p-6">
            <h2 className="text-2xl font-bold mb-4 text-black">Apply for {job.title}</h2>
            {applyError && <div className="p-3 bg-red-100 text-red-800 rounded mb-4">{applyError}</div>}
            
            <form onSubmit={handleApply}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Cover Letter (Optional)</label>
                <textarea 
                  rows={6}
                  value={coverLetter}
                  onChange={e => setCoverLetter(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md text-black"
                  placeholder="Introduce yourself and explain why you'd be a great fit..."
                />
              </div>
              <div className="mb-6 text-sm text-gray-600">
                Your profile information and resume link will be automatically attached to this application.
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowApply(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                <button type="submit" disabled={applying} className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
}
