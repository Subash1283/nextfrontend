'use client';

import { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface Assignment {
  id: number;
  title: string;
  description: string;
  dueDate: string;
}

export default function StudentDashboard() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Check authentication
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (!token || role !== 'student') {
      window.location.href = '/login';
      return;
    }
  }, []);

  // Fetch assignments
  const fetchAssignments = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Not authenticated. Please login.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/assignments/all', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Failed to fetch assignments');
      }

      const data = await response.json();
      setAssignments(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch assignments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  // Submit assignment
  const handleSubmit = async (id: number) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Not authenticated!');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/assignments/submit/${id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to submit assignment');

      toast.success('Assignment submitted successfully!');
      fetchAssignments(); // Refresh assignments
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : 'Failed to submit assignment');
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    toast.success('Logged out successfully!');
    setTimeout(() => (window.location.href = '/login'), 1200);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        {loading && <p>Loading assignments...</p>}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {!loading && !error && assignments.length === 0 && (
          <p className="text-gray-600">No assignments available.</p>
        )}

        <div className="grid gap-4">
          {assignments.map((assignment) => (
            <div
              key={assignment.id}
              className="bg-white p-6 rounded-lg shadow-md border border-gray-200"
            >
              <h2 className="text-xl font-semibold text-gray-900">{assignment.title}</h2>
              <p className="text-gray-600 mt-2">{assignment.description}</p>
              <p className="text-sm text-gray-500 mt-1">
                Due: {new Date(assignment.dueDate).toLocaleDateString()}
              </p>
              <button
                onClick={() => handleSubmit(assignment.id)}
                className="mt-4 bg-green-500 text-white px-3 py-1 rounded-md hover:bg-green-600"
              >
                Submit Assignment
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
