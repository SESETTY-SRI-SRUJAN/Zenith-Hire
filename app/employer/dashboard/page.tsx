/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/lib/authContext';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Cookies from 'js-cookie';

export default function EmployerDashboard() {
  const { user, logout } = useAuth();
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = Cookies.get('token');
        const res = await fetch('http://localhost:5001/api/employer/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setProfileData(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchProfile();
  }, [user]);

  return (
    <ProtectedRoute allowedRoles={['EMPLOYER']}>
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex justify-between items-center bg-white rounded-lg shadow p-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Employer Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user?.name}</p>
            </div>
            <button 
              onClick={logout}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>

          {loading ? (
            <div className="text-center">Loading profile...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Left Column */}
              <div className="md:col-span-1 space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold mb-4 text-black">Profile Completeness</h2>
                  <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
                    <div className="bg-green-600 h-4 rounded-full" style={{ width: `${profileData?.completeness || 0}%` }}></div>
                  </div>
                  <p className="text-sm text-gray-600 text-right">{profileData?.completeness || 0}% Complete</p>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold mb-4 text-black">Quick Actions</h2>
                  <ul className="space-y-3">
                    <li><Link href="/employer/profile" className="text-green-600 hover:underline">Edit Company Profile</Link></li>
                    <li><Link href="/employer/jobs/create" className="text-green-600 hover:underline">Post a Job</Link></li>
                    <li><Link href="/employer/jobs" className="text-green-600 hover:underline">Manage Jobs & Applications</Link></li>
                  </ul>
                </div>
              </div>

              {/* Right Column */}
              <div className="md:col-span-2 space-y-6">
                
                {/* Profile Summary */}
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-black">Company Information</h2>
                    <Link href="/employer/profile" className="text-sm text-blue-600 hover:underline">Edit</Link>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Company Name</p>
                      <p className="font-medium text-black">{profileData?.companyName || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Industry</p>
                      <p className="font-medium text-black">{profileData?.industry || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="font-medium text-black">{profileData?.location || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Company Size</p>
                      <p className="font-medium text-black">{profileData?.companySize || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Founded</p>
                      <p className="font-medium text-black">{profileData?.foundedYear || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Company Type</p>
                      <p className="font-medium text-black">{profileData?.companyType || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Website</p>
                      <p className="font-medium text-black">{profileData?.website ? <a href={profileData.website} target="_blank" className="text-blue-600 hover:underline">{profileData.website}</a> : 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Company Phone</p>
                      <p className="font-medium text-black">{profileData?.companyPhone || 'Not set'}</p>
                    </div>
                  </div>
                  
                  {profileData?.address && (
                    <div className="mt-4">
                      <p className="text-sm text-gray-500">Address</p>
                      <p className="text-sm mt-1 text-black">{profileData.address}</p>
                    </div>
                  )}

                  {profileData?.description && (
                    <div className="mt-4">
                      <p className="text-sm text-gray-500">About / Overview</p>
                      <p className="text-sm mt-1 text-black">{profileData.description}</p>
                    </div>
                  )}
                </div>

                {/* Active Jobs Link */}
                <div className="bg-white rounded-lg shadow p-6 border-2 border-dashed border-green-200 text-center hover:bg-green-50 transition cursor-pointer" onClick={() => window.location.href = '/employer/jobs'}>
                  <h3 className="text-lg font-bold text-green-700 mb-2">Manage Jobs</h3>
                  <p className="text-gray-600">Click here to view your active jobs and review new applications.</p>
                </div>
              </div>

            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
