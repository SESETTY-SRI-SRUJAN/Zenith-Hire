/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/lib/authContext';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Cookies from 'js-cookie';

export default function WorkerDashboard() {
  const { user, logout } = useAuth();
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = Cookies.get('token');
        const res = await fetch('http://localhost:5001/api/worker/profile', {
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
    <ProtectedRoute allowedRoles={['WORKER']}>
      <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex justify-between items-center bg-white rounded-lg shadow p-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Worker Dashboard</h1>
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
                    <div className="bg-blue-600 h-4 rounded-full" style={{ width: `${profileData?.completeness || 0}%` }}></div>
                  </div>
                  <p className="text-sm text-gray-600 text-right">{profileData?.completeness || 0}% Complete</p>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold mb-4 text-black">Quick Links</h2>
                  <ul className="space-y-3">
                    <li><Link href="/worker/profile" className="text-blue-600 hover:underline">Edit Basic Profile</Link></li>
                    <li><Link href="/worker/skills" className="text-blue-600 hover:underline">Manage Skills</Link></li>
                    <li><Link href="/worker/experience" className="text-blue-600 hover:underline">Manage Experience</Link></li>
                    <li><Link href="/worker/education" className="text-blue-600 hover:underline">Manage Education</Link></li>
                    <li><Link href="/worker/jobs" className="text-blue-600 hover:underline font-bold">Find Jobs</Link></li>
                    <li><Link href="/worker/applications" className="text-blue-600 hover:underline font-bold">My Applications</Link></li>
                  </ul>
                </div>
              </div>

              {/* Right Column */}
              <div className="md:col-span-2 space-y-6">
                
                {/* Profile Summary */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold mb-4 text-black">Basic Information</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Profession</p>
                      <p className="font-medium text-black">{profileData?.profession || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="font-medium text-black">{profileData?.location || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Experience</p>
                      <p className="font-medium text-black">{profileData?.experienceYears} years</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Employment Status</p>
                      <p className="font-medium text-black">{profileData?.employmentStatus || 'Not set'}</p>
                    </div>
                  </div>
                  {profileData?.bio && (
                    <div className="mt-4">
                      <p className="text-sm text-gray-500">Bio</p>
                      <p className="text-sm mt-1 text-black">{profileData.bio}</p>
                    </div>
                  )}
                </div>

                {/* Skills Summary */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold mb-4 text-black">Skills</h2>
                  <div className="flex flex-wrap gap-2">
                    {profileData?.skills?.length ? (
                      profileData.skills.map((ws: any) => (
                        <span key={ws.id} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                          {ws.skill.name}
                        </span>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No skills added yet.</p>
                    )}
                  </div>
                </div>

                {/* Experience Summary */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold mb-4 text-black">Experience</h2>
                  {profileData?.experience?.length ? (
                    <div className="space-y-4">
                      {profileData.experience.map((exp: any) => (
                        <div key={exp.id} className="border-l-4 border-blue-500 pl-4 py-1">
                          <h3 className="font-bold text-black">{exp.role}</h3>
                          <p className="text-sm text-gray-600">{exp.company}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(exp.startDate).toLocaleDateString()} - {exp.endDate ? new Date(exp.endDate).toLocaleDateString() : 'Present'}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No experience added yet.</p>
                  )}
                </div>

                {/* Education Summary */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold mb-4 text-black">Education</h2>
                  {profileData?.educations?.length ? (
                    <div className="space-y-4">
                      {profileData.educations.map((edu: any) => (
                        <div key={edu.id} className="border-l-4 border-green-500 pl-4 py-1">
                          <h3 className="font-bold text-black">{edu.degree} {edu.fieldOfStudy && `in ${edu.fieldOfStudy}`}</h3>
                          <p className="text-sm text-gray-600">{edu.institution}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(edu.startDate).toLocaleDateString()} - {edu.endDate ? new Date(edu.endDate).toLocaleDateString() : 'Present'}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No education added yet.</p>
                  )}
                </div>

              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
