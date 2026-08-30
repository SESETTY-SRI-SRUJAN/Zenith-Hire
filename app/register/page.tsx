'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/authContext';
import Link from 'next/link';

export default function RegisterPage() {
  const [role, setRole] = useState<'WORKER' | 'EMPLOYER' | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    profession: '',
    location: '',
    experienceYears: 0,
    companyName: '',
    industry: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'experienceYears' ? parseInt(value) || 0 : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const endpoint = role === 'WORKER' 
      ? 'http://localhost:5001/api/auth/register/worker'
      : 'http://localhost:5001/api/auth/register/employer';

    // Filter payload based on role
    const payload = role === 'WORKER' ? {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      profession: formData.profession,
      location: formData.location,
      experienceYears: formData.experienceYears
    } : {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      companyName: formData.companyName,
      industry: formData.industry,
      location: formData.location
    };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          throw new Error(data.errors.map((e: { message: string }) => e.message).join(', '));
        }
        throw new Error(data.message || 'Registration failed');
      }

      login(data.token, data.user);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!role) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full p-8 bg-white rounded-lg shadow-md text-center">
          <h2 className="text-2xl font-bold mb-8 text-gray-800">Join ZenithHire as a</h2>
          <div className="space-y-4">
            <button
              onClick={() => setRole('WORKER')}
              className="w-full py-3 px-4 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 font-semibold transition"
            >
              Worker (Looking for a Job)
            </button>
            <button
              onClick={() => setRole('EMPLOYER')}
              className="w-full py-3 px-4 border-2 border-green-600 text-green-600 rounded-lg hover:bg-green-50 font-semibold transition"
            >
              Employer (Looking to Hire)
            </button>
          </div>
          <div className="mt-6">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900">
              Already have an account? Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12">
      <div className="max-w-md w-full p-8 bg-white rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            Register as {role === 'WORKER' ? 'Worker' : 'Employer'}
          </h2>
          <button onClick={() => setRole(null)} className="text-sm text-gray-500 hover:text-gray-700">
            Back
          </button>
        </div>
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Full Name</label>
            <input type="text" name="name" required value={formData.name} onChange={handleInputChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black" />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" name="email" required value={formData.email} onChange={handleInputChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Phone</label>
            <input type="tel" name="phone" required value={formData.phone} onChange={handleInputChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input type="password" name="password" required value={formData.password} onChange={handleInputChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black" />
          </div>

          {role === 'WORKER' ? (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Profession</label>
                <input type="text" name="profession" required value={formData.profession} onChange={handleInputChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Years of Experience</label>
                <input type="number" name="experienceYears" min="0" required value={formData.experienceYears} onChange={handleInputChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black" />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Company Name</label>
                <input type="text" name="companyName" required value={formData.companyName} onChange={handleInputChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Industry</label>
                <input type="text" name="industry" required value={formData.industry} onChange={handleInputChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black" />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">Location</label>
            <input type="text" name="location" required value={formData.location} onChange={handleInputChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black" />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none disabled:opacity-50 mt-6"
          >
            {isLoading ? 'Registering...' : 'Register'}
          </button>
        </form>
      </div>
    </div>
  );
}
