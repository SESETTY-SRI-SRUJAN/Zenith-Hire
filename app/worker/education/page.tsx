/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/lib/authContext';
import Cookies from 'js-cookie';
import Link from 'next/link';

export default function WorkerEducationPage() {
  const { user } = useAuth();
  const [educations, setEducations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    institution: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', description: ''
  });

  const fetchProfile = async () => {
    try {
      const token = Cookies.get('token');
      const res = await fetch('http://localhost:5001/api/worker/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setEducations(data.educations || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchProfile();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = Cookies.get('token');
      const res = await fetch('http://localhost:5001/api/worker/education', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          ...formData,
          endDate: formData.endDate || null,
        })
      });
      
      if (res.ok) {
        setFormData({ institution: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', description: '' });
        fetchProfile();
      } else {
        const data = await res.json();
        alert(data.message || 'Error adding education');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const token = Cookies.get('token');
      const res = await fetch(`http://localhost:5001/api/worker/education/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchProfile();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['WORKER']}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* List */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold text-gray-800">Education</h1>
              <Link href="/worker/dashboard" className="text-blue-600 hover:underline">Back</Link>
            </div>
            
            {loading ? <p>Loading...</p> : (
              <div className="space-y-4">
                {educations.length === 0 ? <p className="text-gray-500">No education added.</p> : (
                  educations.map(edu => (
                    <div key={edu.id} className="border p-4 rounded-lg relative">
                      <button 
                        onClick={() => handleDelete(edu.id)}
                        className="absolute top-4 right-4 text-red-500 hover:text-red-700"
                      >
                        Delete
                      </button>
                      <h3 className="font-bold text-lg text-black">{edu.degree} {edu.fieldOfStudy && `- ${edu.fieldOfStudy}`}</h3>
                      <p className="font-medium text-gray-700">{edu.institution}</p>
                      <p className="text-sm text-gray-500 mb-2">
                        {new Date(edu.startDate).toLocaleDateString()} - {edu.endDate ? new Date(edu.endDate).toLocaleDateString() : 'Present'}
                      </p>
                      {edu.description && <p className="text-gray-600 text-sm mt-2">{edu.description}</p>}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Form */}
          <div className="bg-white rounded-lg shadow p-6 h-fit">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Add Education</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Institution / School</label>
                <input required type="text" value={formData.institution} onChange={e => setFormData({...formData, institution: e.target.value})} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Degree / Certificate</label>
                <input required type="text" value={formData.degree} onChange={e => setFormData({...formData, degree: e.target.value})} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Field of Study (Optional)</label>
                <input type="text" value={formData.fieldOfStudy} onChange={e => setFormData({...formData, fieldOfStudy: e.target.value})} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Start Date</label>
                  <input required type="date" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">End Date</label>
                  <input type="date" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={3} className="mt-1 block w-full px-3 py-2 border rounded-md text-black" />
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                Add Education
              </button>
            </form>
          </div>

        </div>
      </div>
    </ProtectedRoute>
  );
}
