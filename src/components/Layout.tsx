import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Activity, Users, MessageSquare, FileImage, LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Layout() {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between h-16">
            <div className="flex">
              <Link to="/" className="flex items-center px-2 py-2 text-gray-700 hover:text-blue-600">
                <Activity className="h-6 w-6 mr-2" />
                <span className="font-semibold">GlucoAid</span>
              </Link>
            </div>
            <div className="flex space-x-4">
              <Link to="/prediction" className="flex items-center px-3 py-2 text-gray-700 hover:text-blue-600">
                <Activity className="h-5 w-5 mr-1" />
                <span>Prediction</span>
              </Link>
              <Link to="/chatbot" className="flex items-center px-3 py-2 text-gray-700 hover:text-blue-600">
                <MessageSquare className="h-5 w-5 mr-1" />
                <span>Chatbot</span>
              </Link>
              <Link to="/hba1c" className="flex items-center px-3 py-2 text-gray-700 hover:text-blue-600">
                <FileImage className="h-5 w-5 mr-1" />
                <span>HbA1c Upload</span>
              </Link>
              <Link to="/doctors" className="flex items-center px-3 py-2 text-gray-700 hover:text-blue-600">
                <Users className="h-5 w-5 mr-1" />
                <span>Doctors</span>
              </Link>
              <button
                onClick={handleSignOut}
                className="flex items-center px-3 py-2 text-gray-700 hover:text-red-600"
              >
                <LogOut className="h-5 w-5 mr-1" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}