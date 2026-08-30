/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/lib/authContext';
import Cookies from 'js-cookie';
import Link from 'next/link';

export default function EmployerProfilePage() {
  const { user, refetchUser } = useAuth();
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = Cookies.get('token');
        const res = await fetch('http://localhost:5001/api/employer/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setFormData({
            name: data.user.name,
            phone: data.user.phone,
            companyName: data.companyName || '',
            industry: data.industry || '',
            location: data.location || '',
            description: data.description || '',
            companySize: data.companySize || '',
            foundedYear: data.foundedYear || '',
            website: data.website || '',
            companyEmail: data.companyEmail || '',
            companyPhone: data.companyPhone || '',
            address: data.address || '',
            companyType: data.companyType || '',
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
      [name]: name === 'foundedYear' ? (value ? Number(value) : null) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const token = Cookies.get('token');
      const res = await fetch('http://localhost:5001/api/employer/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setMessage('Company profile updated successfully!');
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
    <ProtectedRoute allowedRoles={['EMPLOYER']}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Edit Company Profile</h1>
            <Link href="/employer/dashboard" className="text-blue-600 hover:underline">Back to Dashboard</Link>
          </div>

          {loading ? (
            <p>Loading...</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {message && <div className="p-3 bg-blue-100 text-blue-800 rounded">{message}</div>}

              {/* Personal Info */}
              <div>
                <h2 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">Your Information (Account Owner)</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <input type="text" name="name" value={formData.name || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Personal Phone</label>
                    <input type="text" name="phone" value={formData.phone || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                  </div>
                </div>
              </div>

              {/* Company Info */}
              <div>
                <h2 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">Company Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Company Name</label>
                    <input type="text" name="companyName" value={formData.companyName || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Industry</label>
                    <input type="text" name="industry" value={formData.industry || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Company Size</label>
                    <select name="companySize" value={formData.companySize || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black">
                      <option value="">Select...</option>
                      <option value="1-10">1-10 employees</option>
                      <option value="11-50">11-50 employees</option>
                      <option value="51-200">51-200 employees</option>
                      <option value="201-500">201-500 employees</option>
                      <option value="501-1000">501-1000 employees</option>
                      <option value="1000+">1000+ employees</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Founded Year</label>
                    <input type="number" name="foundedYear" value={formData.foundedYear || ''} onChange={handleChange} placeholder="e.g. 2015" className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Company Type</label>
                    <select name="companyType" value={formData.companyType || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black">
                      <option value="">Select...</option>
                      <option value="Public">Public</option>
                      <option value="Private">Private</option>
                      <option value="Startup">Startup</option>
                      <option value="Non-Profit">Non-Profit</option>
                      <option value="Government">Government</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Website</label>
                    <input type="url" name="website" value={formData.website || ''} onChange={handleChange} placeholder="https://example.com" className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Company Email</label>
                    <input type="email" name="companyEmail" value={formData.companyEmail || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Company Phone</label>
                    <input type="text" name="companyPhone" value={formData.companyPhone || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Headquarters Location</label>
                    <input type="text" name="location" value={formData.location || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Full Address</label>
                    <input type="text" name="address" value={formData.address || ''} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Company Description / Overview</label>
                    <textarea name="description" value={formData.description || ''} onChange={handleChange} rows={5} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button type="submit" disabled={saving} className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:opacity-50">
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
