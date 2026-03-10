import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Brain, Heart, Users, ArrowRight, Star, Trophy } from 'lucide-react';
import { Gamification } from './Gamification';

export const TherapyHub: React.FC = () => {
  const modules = [
    {
      id: 'speech',
      title: 'Speech Therapy',
      desc: 'Improve clarity, vocabulary, and expressive communication.',
      icon: <Brain className="text-brand-accent" size={32} />,
      color: 'bg-brand-accent/10',
      path: '/therapy/speech'
    },
    {
      id: 'behavior',
      title: 'Behavior Therapy',
      desc: 'Develop emotional regulation and positive behavioral habits.',
      icon: <Heart className="text-brand-accent" size={32} />,
      color: 'bg-brand-accent/10',
      path: '/therapy/behavior'
    },
    {
      id: 'social',
      title: 'Social Skills',
      desc: 'Enhance interpersonal communication and cooperation.',
      icon: <Users className="text-brand-accent" size={32} />,
      color: 'bg-brand-accent/10',
      path: '/therapy/social'
    }
  ];

  return (
    <div className="min-h-screen bg-brand-dark py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Modules */}
          <div className="lg:col-span-2 space-y-8">
            <div className="mb-12">
              <h1 className="text-4xl font-bold text-brand-light mb-4">Therapy Learning Center</h1>
              <p className="text-xl text-brand-light/60">Choose a module to start your daily learning journey.</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {modules.map((m) => (
                <motion.div
                  key={m.id}
                  whileHover={{ x: 10 }}
                  className="bg-brand-surface p-8 rounded-3xl shadow-xl border border-brand-light/10 flex items-center justify-between group cursor-pointer"
                >
                  <Link to={m.path} className="flex items-center gap-8 flex-1">
                    <div className={`w-20 h-20 ${m.color} rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform`}>
                      {m.icon}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-brand-light mb-2">{m.title}</h3>
                      <p className="text-brand-light/60 leading-relaxed max-w-md">{m.desc}</p>
                    </div>
                  </Link>
                  <Link to={m.path} className="p-4 bg-brand-dark text-brand-light/40 rounded-2xl group-hover:bg-brand-accent group-hover:text-brand-dark transition-all">
                    <ArrowRight size={24} />
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Gamification Sidebar */}
          <div className="space-y-8">
            <Gamification />
            
            <div className="bg-brand-accent p-8 rounded-3xl shadow-xl shadow-brand-accent/10 text-brand-dark relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
              <div className="relative z-10">
                <div className="w-12 h-12 bg-brand-dark/20 rounded-xl flex items-center justify-center mb-6">
                  <Star className="text-brand-dark" size={24} />
                </div>
                <h3 className="text-xl font-bold mb-2">Daily Challenge</h3>
                <p className="text-brand-dark/70 mb-6">Complete 3 activities today to earn a bonus 50 XP!</p>
                <div className="h-2 bg-brand-dark/20 rounded-full overflow-hidden mb-4">
                  <div className="h-full bg-brand-dark w-2/3"></div>
                </div>
                <p className="text-sm font-bold">2/3 Completed</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
