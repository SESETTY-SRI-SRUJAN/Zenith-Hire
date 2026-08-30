/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Cookies from 'js-cookie';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CreateJobPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    title: '', description: '', profession: '', location: '',
    experienceRequired: 0, openings: 1, employmentType: 'FULL_TIME',
    workMode: 'ONSITE', status: 'OPEN',
    salaryMin: '', salaryMax: '', applicationDeadline: ''
  });

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: (name === 'experienceRequired' || name === 'openings' || name === 'salaryMin' || name === 'salaryMax') 
        ? (value ? Number(value) : '') 
        : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    
    try {
      const token = Cookies.get('token');
      const payload = {
        ...formData,
        salaryMin: formData.salaryMin || null,
        salaryMax: formData.salaryMax || null,
        applicationDeadline: formData.applicationDeadline || null,
      };

      const res = await fetch('http://localhost:5001/api/jobs/employer', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        router.push('/employer/jobs');
      } else {
        const data = await res.json();
        setError(data.message || 'Error creating job');
      }
    } catch (err) {
      setError('An error occurred.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['EMPLOYER']}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-3xl mx-auto bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6 border-b pb-4">
            <h1 className="text-2xl font-bold text-gray-800">Post a New Job</h1>
            <Link href="/employer/jobs" className="text-gray-600 hover:underline">Cancel</Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="p-3 bg-red-100 text-red-800 rounded">{error}</div>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Job Title *</label>
                <input required type="text" name="title" value={formData.title} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Profession / Category *</label>
                <input required type="text" name="profession" value={formData.profession} onChange={handleChange} placeholder="e.g. Software, Plumbing" className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Location *</label>
                <input required type="text" name="location" value={formData.location} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Employment Type *</label>
                <select name="employmentType" value={formData.employmentType} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black">
                  <option value="FULL_TIME">Full Time</option>
                  <option value="PART_TIME">Part Time</option>
                  <option value="CONTRACT">Contract</option>
                  <option value="INTERNSHIP">Internship</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Work Mode *</label>
                <select name="workMode" value={formData.workMode} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black">
                  <option value="ONSITE">On-site</option>
                  <option value="HYBRID">Hybrid</option>
                  <option value="REMOTE">Remote</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Experience Required (Years) *</label>
                <input required type="number" name="experienceRequired" value={formData.experienceRequired} onChange={handleChange} min="0" className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Number of Openings *</label>
                <input required type="number" name="openings" value={formData.openings} onChange={handleChange} min="1" className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Min Salary (Optional)</label>
                <input type="number" name="salaryMin" value={formData.salaryMin} onChange={handleChange} min="0" className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Max Salary (Optional)</label>
                <input type="number" name="salaryMax" value={formData.salaryMax} onChange={handleChange} min="0" className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Application Deadline (Optional)</label>
                <input type="date" name="applicationDeadline" value={formData.applicationDeadline} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Initial Status</label>
                <select name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black">
                  <option value="OPEN">Open (Published)</option>
                  <option value="DRAFT">Draft (Hidden)</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Job Description *</label>
                <textarea required name="description" value={formData.description} onChange={handleChange} rows={6} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button type="submit" disabled={saving} className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:opacity-50">
                {saving ? 'Creating...' : 'Create Job'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}
