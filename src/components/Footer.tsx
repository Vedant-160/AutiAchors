import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-dark text-brand-light/80 py-16 border-t border-brand-light/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand and Description */}
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-brand-accent rounded-lg flex items-center justify-center">
                <span className="text-brand-dark font-bold text-xl">A</span>
              </div>
              <span className="text-xl font-bold text-brand-light tracking-tight">AutismCare</span>
            </Link>
            <p className="text-brand-light/60 leading-relaxed mb-6">
              Supporting every step of growth through early screening, personalized therapy, and community support.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="p-2 bg-brand-surface rounded-full hover:bg-brand-accent hover:text-brand-dark transition-colors">
                <Facebook size={18} />
              </a>
              <a href="#" className="p-2 bg-brand-surface rounded-full hover:bg-brand-accent hover:text-brand-dark transition-colors">
                <Twitter size={18} />
              </a>
              <a href="#" className="p-2 bg-brand-surface rounded-full hover:bg-brand-accent hover:text-brand-dark transition-colors">
                <Instagram size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-brand-light font-bold text-lg mb-6">Quick Links</h3>
            <ul className="space-y-4">
              <li><Link to="/" className="hover:text-brand-accent transition-colors">Home</Link></li>
              <li><Link to="/screening" className="hover:text-brand-accent transition-colors">Screening</Link></li>
              <li><Link to="/therapy" className="hover:text-brand-accent transition-colors">Therapy</Link></li>
              <li><Link to="/dashboard" className="hover:text-brand-accent transition-colors">Dashboard</Link></li>
              <li><Link to="/community" className="hover:text-brand-accent transition-colors">Community</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-brand-light font-bold text-lg mb-6">Support</h3>
            <ul className="space-y-4">
              <li><Link to="/about" className="hover:text-brand-accent transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-brand-accent transition-colors">Contact</Link></li>
              <li><Link to="/privacy" className="hover:text-brand-accent transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-brand-accent transition-colors">Terms of Service</Link></li>
              <li><Link to="/faq" className="hover:text-brand-accent transition-colors">FAQ</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-brand-light font-bold text-lg mb-6">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin size={20} className="text-brand-accent flex-shrink-0" />
                <span>123 Care Street, Wellness City, WC 45678</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={20} className="text-brand-accent flex-shrink-0" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={20} className="text-brand-accent flex-shrink-0" />
                <span>support@autismcare.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-brand-light/5 text-center text-brand-light/40 text-sm">
          <p>© {new Date().getFullYear()} AutismCare Platform. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
