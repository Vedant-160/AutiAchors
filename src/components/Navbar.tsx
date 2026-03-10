import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { Menu, X, Bell, User, LogOut } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const navigate = useNavigate();
  const user = auth.currentUser;

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Screening', path: '/screening' },
    { name: 'Therapy Hub', path: '/therapy' },
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Community', path: '/community' },
    { name: 'Profile', path: '/profile-setup' },
  ];

  return (
    <nav className="bg-brand-surface/80 backdrop-blur-md border-b border-brand-light/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-accent rounded-lg flex items-center justify-center">
                <span className="text-brand-dark font-bold text-xl">A</span>
              </div>
              <span className="text-xl font-bold text-brand-light tracking-tight">AutismCare</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="text-brand-light/70 hover:text-brand-accent font-medium transition-colors"
              >
                {link.name}
              </Link>
            ))}
            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/notifications" className="p-2 text-brand-light/50 hover:text-brand-accent transition-colors">
                  <Bell size={20} />
                </Link>
                <div className="flex items-center gap-2 pl-4 border-l border-brand-light/10">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-brand-light/70 hover:text-red-400 font-medium transition-colors"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/auth"
                className="px-5 py-2.5 bg-brand-accent text-brand-dark font-bold rounded-xl hover:bg-brand-accent/90 transition-all shadow-sm"
              >
                Get Started
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-brand-light/70 hover:text-brand-accent focus:outline-none"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden bg-brand-surface border-b border-brand-light/10">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-brand-light/70 hover:text-brand-accent hover:bg-brand-dark"
              >
                {link.name}
              </Link>
            ))}
            {!user && (
              <Link
                to="/auth"
                onClick={() => setIsOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium bg-brand-accent text-brand-dark mt-4"
              >
                Get Started
              </Link>
            )}
            {user && (
              <button
                onClick={() => {
                  handleLogout();
                  setIsOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-400 hover:bg-red-400/10 mt-4"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
