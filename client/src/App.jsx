import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import LandingPage from './pages/LandingPage';
import SearchPage from './pages/SearchPage';
import TutorProfilePage from './pages/TutorProfilePage';
import AuthPages from './pages/AuthPages';
import StudentDashboard from './pages/StudentDashboard';
import TutorDashboard from './pages/TutorDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Custom wrapper to read query params for register role
function RegisterWrapper() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const role = params.get('role') || 'student';
  return <AuthPages mode={role} />;
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-[#0b0f19] text-gray-200 flex flex-col font-sans">
            <Navbar />
            
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/tutor/:id" element={<TutorProfilePage />} />
                <Route path="/login" element={<AuthPages mode="login" />} />
                <Route path="/register" element={<RegisterWrapper />} />
                
                {/* Dashboards */}
                <Route path="/dashboard/student" element={<StudentDashboard />} />
                <Route path="/dashboard/tutor" element={<TutorDashboard />} />
                <Route path="/dashboard/admin" element={<AdminDashboard />} />
              </Routes>
            </main>

            <Footer />
            <Toaster position="bottom-right" toastOptions={{
              style: {
                background: '#1f2937',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }
            }} />
          </div>
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}
