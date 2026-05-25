import React, { useState, useEffect } from 'react';
import type { AuthUser } from './types/index';
import LandingPage from './components/landing/LandingPage';
import LoginPage from './components/shared/LoginPage';
import TeacherDashboard from './components/teacher/TeacherDashboard';
import StudentPortal from './components/student/StudentPortal';
import Navbar from './components/shared/Navbar';
import Ticker from './components/shared/Ticker';

export type AppView = 'landing' | 'login-teacher' | 'login-student' | 'teacher' | 'student';

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('fow_user');
    if (saved) {
      try {
        const u = JSON.parse(saved) as AuthUser;
        setUser(u);
        setView(u.role === 'TEACHER' ? 'teacher' : 'student');
      } catch {
        localStorage.removeItem('fow_user');
      }
    }
  }, []);

  const handleLogin = (u: AuthUser) => {
    setUser(u);
    localStorage.setItem('fow_user', JSON.stringify(u));
    setView(u.role === 'TEACHER' ? 'teacher' : 'student');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('fow_user');
    setView('landing');
  };

  return (
    <div>
      <Ticker />
      <Navbar view={view} setView={setView} user={user} onLogout={handleLogout} />
      {view === 'landing' && <LandingPage setView={setView} />}
      {(view === 'login-teacher' || view === 'login-student') && (
        <LoginPage
          role={view === 'login-teacher' ? 'TEACHER' : 'STUDENT'}
          onLogin={handleLogin}
          setView={setView}
        />
      )}
      {view === 'teacher' && user && <TeacherDashboard user={user} onLogout={handleLogout} />}
      {view === 'student' && <StudentPortal user={user} onLogout={handleLogout} />}
    </div>
  );
}
