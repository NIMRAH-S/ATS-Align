import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminRoute from './components/AdminRoute';
import Dashboard from './pages/Dashboard';
import ResumeBuilder from './pages/ResumeBuilder';
import JobTracker from './pages/JobTracker';
import Profile from './pages/Profile';
import ResumePreview from './pages/ResumePreview';
import CoverLetterGenerator from './pages/CoverLetterGenerator';
// import CustomCursor from './components/CustomCursor';
import ThreeDBackground from './components/ThreeDBackground';
import AtsScanPage from './pages/AtsScanPage';

// To animate page transitions, we need an inner component that uses the location
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageWrapper><LandingPage /></PageWrapper>} />
        <Route path="/login" element={<PageWrapper><LoginPage /></PageWrapper>} />
        <Route path="/register" element={<PageWrapper><RegisterPage /></PageWrapper>} />
        <Route path="/forgot-password" element={<PageWrapper><ForgotPasswordPage /></PageWrapper>} />
        <Route path="/reset-password" element={<PageWrapper><ResetPasswordPage /></PageWrapper>} />
        <Route path="/verify-email" element={<PageWrapper><VerifyEmailPage /></PageWrapper>} />
        
        {/* Protected Routes */}
        <Route 
          path="/dashboard" 
          element={<ProtectedRoute><PageWrapper><Dashboard /></PageWrapper></ProtectedRoute>} 
        />
        <Route 
          path="/resume/builder" 
          element={<ProtectedRoute><PageWrapper><ResumeBuilder /></PageWrapper></ProtectedRoute>} 
        />
        <Route 
          path="/resume/builder/:id" 
          element={<ProtectedRoute><PageWrapper><ResumeBuilder /></PageWrapper></ProtectedRoute>} 
        />
        <Route 
          path="/resume/preview/:id" 
          element={<ProtectedRoute><PageWrapper><ResumePreview /></PageWrapper></ProtectedRoute>} 
        />
        <Route 
          path="/jobs" 
          element={<ProtectedRoute><PageWrapper><JobTracker /></PageWrapper></ProtectedRoute>} 
        />
        <Route 
          path="/profile" 
          element={<ProtectedRoute><PageWrapper><Profile /></PageWrapper></ProtectedRoute>} 
        />
        <Route 
          path="/cover-letter" 
          element={<ProtectedRoute><PageWrapper><CoverLetterGenerator /></PageWrapper></ProtectedRoute>} 
        />
        <Route 
          path="/ats-scan" 
          element={<ProtectedRoute><PageWrapper><AtsScanPage /></PageWrapper></ProtectedRoute>} 
        />
        <Route 
          path="/admin" 
          element={<AdminRoute><PageWrapper><AdminDashboard /></PageWrapper></AdminRoute>} 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

// Wrapper for page transitions
function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="flex-1 flex flex-col w-full"
    >
      {children}
    </motion.div>
  );
}

function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <motion.div
      className="fixed top-0 left-0 bottom-0 w-1 bg-[#3b82f6] origin-top z-50 shadow-[0_0_10px_#3b82f6]"
      style={{ scaleY }}
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      {/* Background elements */}
      <ThreeDBackground className="fixed" />
      <div className="fixed inset-0 bg-grid-pattern pointer-events-none z-0 opacity-40 mix-blend-overlay" />
      
      {/* <CustomCursor /> */}
      <ScrollProgressBar />
      
      <Toaster 
        position="top-right" 
        toastOptions={{
          className: 'glass-card text-white border-white/10',
          style: {
            background: 'rgba(30, 41, 59, 0.8)',
            color: '#fff',
            backdropFilter: 'blur(10px)',
          }
        }}
      />

      <div className="min-h-screen flex flex-col font-sans text-white relative z-10">
        <Navbar />
        <main className="flex-1 flex flex-col pt-16">
          <AnimatedRoutes />
        </main>
      </div>
    </BrowserRouter>
  );
}
