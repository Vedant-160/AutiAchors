import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Heart, Shield, Users, Activity, ArrowRight, CheckCircle } from 'lucide-react';

export const Home: React.FC = () => {
  const features = [
    {
      icon: <Activity className="text-brand-accent" size={24} />,
      title: "Early Screening",
      description: "Interactive tools to identify early signs of autism and provide preliminary reports."
    },
    {
      icon: <Heart className="text-brand-accent" size={24} />,
      title: "Personalized Therapy",
      description: "Customized plans for speech, behavioral, and occupational therapy with progress tracking."
    },
    {
      icon: <Users className="text-brand-accent" size={24} />,
      title: "Community Support",
      description: "Connect with parents, teachers, and therapists in a supportive environment."
    },
    {
      icon: <Shield className="text-brand-accent" size={24} />,
      title: "Progress Dashboard",
      description: "Comprehensive tracking of milestones and weekly reports for every child."
    }
  ];

  return (
    <div className="bg-brand-dark">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-brand-dark pt-20 pb-32">
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
          <div className="absolute top-10 left-10 w-64 h-64 bg-brand-accent rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-brand-accent rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="inline-block py-1 px-3 bg-brand-accent/10 text-brand-accent rounded-full text-sm font-semibold mb-6">
                Supporting Every Step of Growth
              </span>
              <h1 className="text-5xl md:text-6xl font-bold text-brand-light leading-tight mb-6">
                Empowering Children with <span className="text-brand-accent">Autism</span>
              </h1>
              <p className="text-xl text-brand-light/70 mb-10 leading-relaxed">
                Helping children with autism through early screening, personalized therapy, and progress tracking tools. A collaborative platform for parents, teachers, and therapists.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/auth"
                  className="px-8 py-4 bg-brand-accent text-brand-dark font-bold rounded-2xl hover:bg-brand-accent/90 transition-all shadow-lg shadow-brand-accent/10 flex items-center justify-center gap-2"
                >
                  Get Started <ArrowRight size={20} />
                </Link>
                <Link
                  to="/about"
                  className="px-8 py-4 bg-brand-surface text-brand-light font-bold rounded-2xl border border-brand-light/10 hover:bg-brand-surface/80 transition-all flex items-center justify-center"
                >
                  Learn More
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl border-8 border-brand-surface">
                <img
                  src="https://picsum.photos/seed/autism-care/800/600"
                  alt="Child and therapist"
                  className="w-full h-auto"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-brand-surface p-6 rounded-2xl shadow-xl z-20 hidden sm:block border border-brand-light/10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-brand-accent/10 rounded-full flex items-center justify-center">
                    <CheckCircle className="text-brand-accent" size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-brand-light">95% Success Rate</p>
                    <p className="text-xs text-brand-light/50">In early detection</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-brand-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl font-bold text-brand-light mb-4">Comprehensive Care for Every Child</h2>
            <p className="text-lg text-brand-light/70">
              Our platform provides all the tools needed for effective autism management and support.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="p-8 bg-brand-dark rounded-3xl border border-brand-light/5 hover:border-brand-accent/30 transition-all group"
              >
                <div className="w-14 h-14 bg-brand-surface rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-brand-light mb-3">{feature.title}</h3>
                <p className="text-brand-light/60 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-brand-accent relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <h2 className="text-4xl font-bold text-brand-dark mb-6">Ready to start the journey?</h2>
          <p className="text-xl text-brand-dark/80 mb-10 max-w-2xl mx-auto">
            Join thousands of families and professionals who are making a difference in children's lives.
          </p>
          <Link
            to="/auth"
            className="px-10 py-5 bg-brand-dark text-brand-accent font-bold rounded-2xl hover:bg-brand-dark/90 transition-all shadow-xl inline-flex items-center gap-2"
          >
            Create Your Account <ArrowRight size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
};
