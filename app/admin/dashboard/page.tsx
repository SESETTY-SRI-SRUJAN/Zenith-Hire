/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/lib/authContext';
import Cookies from 'js-cookie';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = Cookies.get('token');
        const res = await fetch('http://localhost:5001/api/admin/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          setStats(await res.json());
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchStats();
  }, [user]);

  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex justify-between items-center bg-white rounded-lg shadow p-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
              <p className="text-gray-600">Platform Overview & Statistics</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-medium text-gray-700">{user?.name} (Admin)</span>
              <button onClick={logout} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition">
                Logout
              </button>
            </div>
          </div>

          {/* Admin Navigation */}
          <div className="flex space-x-2 bg-white p-2 rounded-lg shadow">
            <Link href="/admin/dashboard" className="px-4 py-2 bg-gray-100 text-gray-800 rounded font-medium">Dashboard</Link>
            <Link href="/admin/users" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded">Manage Users</Link>
            <Link href="/admin/jobs" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded">Moderate Jobs</Link>
            <Link href="/admin/applications" className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded">View Applications</Link>
          </div>

          {loading ? (
            <p className="text-center py-8">Loading statistics...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Users Stats */}
              <div className="bg-white p-6 rounded-lg shadow border-t-4 border-blue-500">
                <h2 className="text-lg font-bold text-gray-700 mb-4">User Statistics</h2>
                <div className="space-y-3">
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Total Users</span>
                    <span className="font-bold text-gray-900">{stats?.users?.total}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Total Workers</span>
                    <span className="font-bold text-gray-900">{stats?.users?.workers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Employers</span>
                    <span className="font-bold text-gray-900">{stats?.users?.employers}</span>
                  </div>
                </div>
              </div>

              {/* Job Stats */}
              <div className="bg-white p-6 rounded-lg shadow border-t-4 border-green-500">
                <h2 className="text-lg font-bold text-gray-700 mb-4">Job Statistics</h2>
                <div className="space-y-3">
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Total Jobs Posted</span>
                    <span className="font-bold text-gray-900">{stats?.jobs?.total}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Active (Open) Jobs</span>
                    <span className="font-bold text-gray-900">{stats?.jobs?.open}</span>
                  </div>
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Closed Jobs</span>
                    <span className="font-bold text-gray-900">{stats?.jobs?.closed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Moderated Jobs</span>
                    <span className="font-bold text-red-600">{stats?.jobs?.moderated}</span>
                  </div>
                </div>
              </div>

              {/* Application Stats */}
              <div className="bg-white p-6 rounded-lg shadow border-t-4 border-purple-500">
                <h2 className="text-lg font-bold text-gray-700 mb-4">Engagement Statistics</h2>
                <div className="space-y-3">
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-600">Total Applications</span>
                    <span className="font-bold text-gray-900">{stats?.applications?.total}</span>
                  </div>
                  <div className="mt-4 pt-4 text-center">
                    <Link href="/admin/applications" className="text-purple-600 hover:underline text-sm font-medium">
                      View all applications →
                    </Link>
                  </div>
                </div>
              </div>

            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
