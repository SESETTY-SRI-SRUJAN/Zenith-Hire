/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/lib/authContext';
import Cookies from 'js-cookie';
import Link from 'next/link';

export default function WorkerSkillsPage() {
  const { user } = useAuth();
  const [skills, setSkills] = useState<any[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const fetchProfile = async () => {
    try {
      const token = Cookies.get('token');
      const res = await fetch('http://localhost:5001/api/worker/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSkills(data.skills || []);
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

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    setMessage('');

    try {
      const token = Cookies.get('token');
      const res = await fetch('http://localhost:5001/api/worker/skills', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ name: newSkill.trim(), category: 'General' })
      });
      
      if (res.ok) {
        setNewSkill('');
        fetchProfile();
      } else {
        const data = await res.json();
        setMessage(`Error: ${data.message}`);
      }
    } catch (err) {
      setMessage('Error adding skill');
    }
  };

  const handleRemoveSkill = async (skillId: string) => {
    try {
      const token = Cookies.get('token');
      const res = await fetch(`http://localhost:5001/api/worker/skills/${skillId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchProfile();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['WORKER']}>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Manage Skills</h1>
            <Link href="/worker/dashboard" className="text-blue-600 hover:underline">Back to Dashboard</Link>
          </div>

          {message && <div className="mb-4 p-3 bg-red-100 text-red-800 rounded">{message}</div>}

          <form onSubmit={handleAddSkill} className="flex gap-2 mb-8">
            <input 
              type="text" 
              value={newSkill} 
              onChange={e => setNewSkill(e.target.value)}
              placeholder="e.g. JavaScript, Welding, Data Analysis"
              className="flex-1 px-3 py-2 border rounded-md text-black"
            />
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
              Add Skill
            </button>
          </form>

          {loading ? (
            <p>Loading...</p>
          ) : (
            <div>
              <h2 className="text-lg font-semibold mb-4 text-black">Your Skills</h2>
              {skills.length === 0 ? (
                <p className="text-gray-500">No skills added yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {skills.map(ws => (
                    <div key={ws.id} className="flex items-center gap-2 bg-blue-50 text-blue-800 px-3 py-1 rounded-full border border-blue-200">
                      <span>{ws.skill.name}</span>
                      <button 
                        onClick={() => handleRemoveSkill(ws.skillId)}
                        className="text-blue-400 hover:text-red-600 text-lg font-bold leading-none"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
