'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface Assignment {
  id: number;
  title: string;
  description: string;
  dueDate: string;
}

export default function TeacherDashboard() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  // Check authentication
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (!token || role !== 'teacher') {
      window.location.href = '/login';
      return;
    }
  }, []);

  const token = localStorage.getItem('token');

  const fetchAssignments = async () => {
    try {
      const res = await fetch('http://localhost:5000/assignments/all', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to fetch assignments');
      const data = await res.json();
      setAssignments(data);
    } catch (err) {
      toast.error('Failed to fetch assignments');
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !dueDate) {
      toast.error('All fields are required');
      return;
    }

    try {
      const url = editingId
        ? `http://localhost:5000/assignments/${editingId}`
        : 'http://localhost:5000/assignments/create';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description, dueDate }),
      });

      if (!res.ok) throw new Error('Operation failed');
      toast.success(editingId ? 'Assignment updated' : 'Assignment created');

      setTitle('');
      setDescription('');
      setDueDate('');
      setEditingId(null);
      fetchAssignments();
    } catch {
      toast.error('Failed to save assignment');
    }
  };

  const handleEdit = (assignment: Assignment) => {
    setEditingId(assignment.id);
    setTitle(assignment.title);
    setDescription(assignment.description);
    setDueDate(new Date(assignment.dueDate).toISOString().split('T')[0]);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure?')) return;
    try {
      const res = await fetch(`http://localhost:5000/assignments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Delete failed');
      toast.success('Assignment deleted');
      fetchAssignments();
    } catch {
      toast.error('Failed to delete assignment');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    toast.success('Logged out successfully!');
    setTimeout(() => (window.location.href = '/login'), 1200);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        {/* Assignment Form */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? 'Edit Assignment' : 'Add Assignment'}
          </h2>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
          >
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border rounded-md text-black focus:ring-indigo-500 focus:border-indigo-500"
            />
            <input
              type="text"
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border rounded-md text-black focus:ring-indigo-500 focus:border-indigo-500"
            />
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 border rounded-md text-black focus:ring-indigo-500 focus:border-indigo-500"
            />
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md"
            >
              {editingId ? 'Update' : 'Add'}
            </button>
          </form>
        </div>

        {/* Assignment List */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">All Assignments</h2>
          <div className="space-y-4">
            {assignments.map((a) => (
              <div
                key={a.id}
                className="border border-gray-200 p-4 rounded-md flex justify-between items-center"
              >
                <div>
                  <h3 className="font-medium text-lg">{a.title}</h3>
                  <p className="text-gray-600">{a.description}</p>
                  <p className="text-sm text-gray-500">Due: {new Date(a.dueDate).toLocaleDateString()}</p>
                </div>
                <div className="space-x-2">
                  <button
                    onClick={() => handleEdit(a)}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-md"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(a.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {assignments.length === 0 && (
              <p className="text-gray-500">No assignments found</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
