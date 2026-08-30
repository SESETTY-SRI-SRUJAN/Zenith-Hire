/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/lib/authContext';
import Cookies from 'js-cookie';
import Link from 'next/link';

export default function WorkerProfilePage() {
  const { user, refetchUser } = useAuth();
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = Cookies.get('token');
        const res = await fetch('http://localhost:5001/api/worker/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setFormData({
            name: data.user.name,
            phone: data.user.phone,
            profession: data.profession || '',
            location: data.location || '',
            experienceYears: data.experienceYears || 0,
            expectedSalary: data.expectedSalary || '',
            availability: data.availability || '',
            employmentStatus: data.employmentStatus || '',
            workModePreference: data.workModePreference || '',
            bio: data.bio || '',
            resumeUrl: data.resumeUrl || '',
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchProfile();
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: name === 'experienceYears' || name === 'expectedSalary' ? (value ? Number(value) : null) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const token = Cookies.get('token');
      const res = await fetch('http://localhost:5001/api/worker/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setMessage('Profile updated successfully!');
        await refetchUser();
      } else {
        const data = await res.json();
        setMessage(`Error: ${data.message || 'Failed to update'}`);
      }
    } catch (err) {
      setMessage('Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['WORKER']}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-3xl mx-auto bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Edit Profile</h1>
            <Link href="/worker/dashboard" className="text-blue-600 hover:underline">Back to Dashboard</Link>
          </div>

          {loading ? (
            <p>Loading...</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {message && <div className="p-3 bg-blue-100 text-blue-800 rounded">{message}</div>}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input type="text" name="name" value={formData.name || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <input type="text" name="phone" value={formData.phone || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Profession / Title</label>
                  <input type="text" name="profession" value={formData.profession || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Location</label>
                  <input type="text" name="location" value={formData.location || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Years of Experience</label>
                  <input type="number" name="experienceYears" value={formData.experienceYears || 0} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Expected Salary (₹/month)</label>
                  <input type="number" name="expectedSalary" value={formData.expectedSalary || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Employment Status</label>
                  <select name="employmentStatus" value={formData.employmentStatus || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black">
                    <option value="">Select...</option>
                    <option value="Employed">Employed</option>
                    <option value="Unemployed">Unemployed</option>
                    <option value="Freelancer">Freelancer</option>
                    <option value="Student">Student</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Work Mode Preference</label>
                  <select name="workModePreference" value={formData.workModePreference || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black">
                    <option value="">Select...</option>
                    <option value="On-site">On-site</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Resume Link (URL)</label>
                  <input type="url" name="resumeUrl" value={formData.resumeUrl || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" placeholder="e.g. Google Drive link" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Bio / About</label>
                  <textarea name="bio" value={formData.bio || ''} onChange={handleChange} rows={4} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button type="submit" disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
