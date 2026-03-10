import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './firebase';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './components/Home';
import { Auth } from './components/Auth';
import { ProfileSetup } from './components/ProfileSetup';
import { ScreeningTool } from './components/Screening';
import { TherapyHub } from './components/TherapyHub';
import { SpeechTherapy } from './components/SpeechTherapy';
import { BehaviorTherapy } from './components/BehaviorTherapy';
import { SocialSkills } from './components/SocialSkills';
import { Dashboard } from './components/Dashboard';
import { CommunityHub } from './components/Community';
import { Notifications } from './components/Notifications';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-dark">
        <Loader2 className="animate-spin text-brand-accent" size={48} />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Router>
        <div className="flex flex-col min-h-screen bg-brand-dark font-sans selection:bg-brand-accent/20 selection:text-brand-accent">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/auth" element={user ? <Navigate to="/dashboard" /> : <Auth />} />
              <Route path="/profile-setup" element={user ? <ProfileSetup /> : <Navigate to="/auth" />} />
              <Route path="/screening" element={user ? <ScreeningTool /> : <Navigate to="/auth" />} />
              <Route path="/therapy" element={user ? <TherapyHub /> : <Navigate to="/auth" />} />
              <Route path="/therapy/speech" element={user ? <SpeechTherapy /> : <Navigate to="/auth" />} />
              <Route path="/therapy/behavior" element={user ? <BehaviorTherapy /> : <Navigate to="/auth" />} />
              <Route path="/therapy/social" element={user ? <SocialSkills /> : <Navigate to="/auth" />} />
              <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/auth" />} />
              <Route path="/community" element={<CommunityHub />} />
              <Route path="/notifications" element={user ? <Notifications /> : <Navigate to="/auth" />} />
              <Route path="/about" element={<div className="py-20 text-center text-4xl font-bold">About Page Coming Soon</div>} />
              <Route path="/contact" element={<div className="py-20 text-center text-4xl font-bold">Contact Page Coming Soon</div>} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </ErrorBoundary>
  );
};

export default App;
