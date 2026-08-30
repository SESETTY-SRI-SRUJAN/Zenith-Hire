/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Cookies from 'js-cookie';
import Link from 'next/link';

export default function WorkerJobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [employmentType, setEmploymentType] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const token = Cookies.get('token');
      
      const params = new URLSearchParams();
      if (query) params.append('query', query);
      if (location) params.append('location', location);
      if (workMode) params.append('workMode', workMode);
      if (employmentType) params.append('employmentType', employmentType);

      const res = await fetch(`http://localhost:5001/api/jobs/worker/search?${params.toString()}`, {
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

  return (
    <ProtectedRoute allowedRoles={['WORKER']}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Find Jobs</h1>
            <Link href="/worker/dashboard" className="text-blue-600 hover:underline">Back to Dashboard</Link>
          </div>

          <form onSubmit={handleSearch} className="bg-white p-4 rounded-lg shadow grid grid-cols-1 md:grid-cols-5 gap-4">
            <input 
              type="text" 
              placeholder="Search title, skills..." 
              value={query} onChange={e => setQuery(e.target.value)}
              className="md:col-span-2 px-3 py-2 border rounded-md text-black"
            />
            <input 
              type="text" 
              placeholder="Location..." 
              value={location} onChange={e => setLocation(e.target.value)}
              className="px-3 py-2 border rounded-md text-black"
            />
            <select value={workMode} onChange={e => setWorkMode(e.target.value)} className="px-3 py-2 border rounded-md text-black">
              <option value="">Any Mode</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
              <option value="ONSITE">On-site</option>
            </select>
            <button type="submit" className="bg-blue-600 text-white rounded-md hover:bg-blue-700 font-bold">
              Search
            </button>
          </form>

          {loading ? (
            <p className="text-center py-8">Loading jobs...</p>
          ) : (
            <div className="space-y-4">
              {jobs.length === 0 ? (
                <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500">
                  No jobs found matching your criteria.
                </div>
              ) : (
                jobs.map(job => (
                  <div key={job.id} className="bg-white p-6 rounded-lg shadow hover:shadow-md transition">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-xl font-bold text-blue-700">
                          <Link href={`/worker/jobs/${job.id}`}>{job.title}</Link>
                        </h2>
                        <p className="text-gray-700 font-medium">{job.employer.companyName}</p>
                        <p className="text-sm text-gray-500 mt-1">{job.location} • {job.workMode} • {job.employmentType}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Experience: {job.experienceRequired} years | Salary: {job.salaryMin ? `${job.salaryCurrency} ${job.salaryMin} - ${job.salaryMax}` : 'Not specified'}
                        </p>
                      </div>
                      <Link href={`/worker/jobs/${job.id}`} className="px-4 py-2 border border-blue-600 text-blue-600 rounded hover:bg-blue-50">
                        View Details
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
