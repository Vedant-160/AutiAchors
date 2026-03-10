import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, MessageSquare, RefreshCw, Star, Heart, Shield, Play, CheckCircle, Loader2, Handshake } from 'lucide-react';
import { addPoints } from './Gamification';
import { auth, db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

export const SocialSkills: React.FC = () => {
  const [activeActivity, setActiveActivity] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleComplete = async (points: number = 25) => {
    if (auth.currentUser) await addPoints(auth.currentUser.uid, points);
    setScore(score + 1);
    setStep(step + 1);
  };

  const saveSession = async () => {
    if (!auth.currentUser || !activeActivity) return;
    setSaving(true);
    try {
      const moduleNames = ["", "Greeting Practice", "Turn-Taking Games", "Sharing Challenge", "Social Story Adventure"];
      await addDoc(collection(db, 'sessions'), {
        userId: auth.currentUser.uid,
        module: "Social Skills",
        activity: moduleNames[activeActivity],
        score: score,
        date: new Date().toISOString(),
        pointsEarned: score * 25
      });
      reset();
    } catch (err) {
      console.error("Error saving session:", err);
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setStep(0);
    setScore(0);
    setActiveActivity(null);
    setFeedback(null);
  };

  const renderResult = () => (
    <div className="text-center py-12">
      <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-8">
        <CheckCircle className="text-emerald-500" size={48} />
      </div>
      <h2 className="text-4xl font-bold text-brand-light mb-4">Adventure Complete!</h2>
      <p className="text-xl text-brand-light/60 mb-10">You've learned how to navigate social situations!</p>
      <button 
        onClick={saveSession}
        disabled={saving}
        className="px-10 py-4 bg-brand-accent text-brand-dark font-bold rounded-2xl hover:bg-brand-accent/90 transition-all shadow-xl flex items-center justify-center gap-2 mx-auto"
      >
        {saving ? <Loader2 className="animate-spin" /> : 'Save & Finish'}
      </button>
    </div>
  );

  const renderActivity = () => {
    switch (activeActivity) {
      case 1: // Greeting Practice
        if (step > 0) return renderResult();
        return (
          <div className="space-y-12 text-center">
            <h3 className="text-3xl font-bold text-brand-light">Greeting Practice Simulator</h3>
            <div className="flex justify-center">
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="w-48 h-48 bg-brand-accent/10 rounded-full flex items-center justify-center border-4 border-brand-accent/20 shadow-xl"
              >
                <Users className="text-brand-accent" size={64} />
              </motion.div>
            </div>
            <p className="text-xl text-brand-light/60 font-medium italic">"Hello! How are you today?"</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {["I'm good, thank you!", "Hello! Nice to meet you.", "Good morning!", "I'm doing well, and you?"].map((g) => (
                <button 
                  key={g}
                  onClick={() => handleComplete()}
                  className="p-6 bg-brand-surface border-2 border-brand-light/10 rounded-3xl font-bold text-brand-light hover:border-brand-accent hover:bg-brand-accent/10 transition-all shadow-sm"
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        );

      case 2: // Turn-Taking
        if (step > 0) return renderResult();
        return (
          <div className="space-y-12 text-center py-12">
            <h3 className="text-3xl font-bold text-brand-light">Turn-Taking Game</h3>
            <div className="flex justify-center items-center gap-12">
              <div className="flex flex-col items-center gap-4">
                <div className="w-24 h-24 bg-brand-accent rounded-full flex items-center justify-center text-brand-dark font-bold text-2xl shadow-xl">You</div>
                <span className="text-sm font-bold text-brand-accent uppercase tracking-widest">Waiting...</span>
              </div>
              <motion.div 
                animate={{ x: [0, 100, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-16 h-16 bg-amber-500 rounded-full shadow-lg"
              />
              <div className="flex flex-col items-center gap-4">
                <div className="w-24 h-24 bg-brand-surface rounded-full flex items-center justify-center text-brand-light/40 font-bold text-2xl">Friend</div>
                <span className="text-sm font-bold text-brand-light/20 uppercase tracking-widest">Their Turn</span>
              </div>
            </div>
            <button 
              onClick={() => handleComplete()}
              className="px-10 py-4 bg-brand-accent text-brand-dark font-bold rounded-2xl hover:bg-brand-accent/90 transition-all shadow-xl"
            >
              Take My Turn
            </button>
          </div>
        );

      case 3: // Sharing Challenge
        if (step > 0) return renderResult();
        return (
          <div className="space-y-12 text-center py-12">
            <h3 className="text-3xl font-bold text-brand-light">Sharing Challenge</h3>
            <div className="bg-brand-surface p-12 rounded-3xl border border-brand-light/10 shadow-xl">
              <div className="flex justify-center gap-8 mb-8">
                <motion.div animate={{ x: [0, 50, 0] }} transition={{ duration: 2, repeat: Infinity }} className="text-6xl">🧸</motion.div>
              </div>
              <p className="text-xl text-brand-light mb-8">Your friend wants to play with your toy. What's the best choice?</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button onClick={() => handleComplete()} className="p-6 bg-brand-dark border-2 border-brand-light/10 rounded-2xl font-bold text-brand-light hover:border-brand-accent">Share the toy</button>
                <button className="p-6 bg-brand-dark border-2 border-brand-light/10 rounded-2xl font-bold text-brand-light hover:border-rose-500">Keep it for yourself</button>
              </div>
            </div>
          </div>
        );

      case 4: // Social Story Adventure
        const stories = [
          {
            id: 1,
            title: "Joining a Group",
            scene: "You see some children playing with blocks. You want to play too.",
            choices: [
              { text: "Run in and grab a block", outcome: "The other children might get upset if you don't ask first.", success: false },
              { text: "Stand nearby and watch for a moment", outcome: "Good first step! Now you can see what they are building.", success: true },
              { text: "Wait for a break and ask: 'Can I play too?'", outcome: "Excellent! Asking is the best way to join in.", success: true }
            ]
          },
          {
            id: 2,
            title: "Meeting Someone New",
            scene: "A new student sits next to you at lunch.",
            choices: [
              { text: "Look away and stay quiet", outcome: "It's okay to be shy, but saying hi is a nice way to be friendly.", success: false },
              { text: "Smile and say 'Hi, I'm [Name]'", outcome: "Wonderful! A smile and a greeting makes people feel welcome.", success: true },
              { text: "Ask them: 'What is your name?'", outcome: "Great! Asking a question shows you are interested in them.", success: true }
            ]
          }
        ];
        if (step >= stories.length) return renderResult();
        const currentStory = stories[step];
        return (
          <div className="space-y-8">
            <AnimatePresence mode="wait">
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="p-4 rounded-2xl text-center font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20"
                >
                  {feedback}
                </motion.div>
              )}
            </AnimatePresence>
            <div className="text-center">
              <h3 className="text-2xl font-bold text-brand-light mb-2">{currentStory.title}</h3>
              <p className="text-brand-light/60">What should you do next?</p>
            </div>
            <div className="bg-brand-accent/10 p-8 rounded-3xl border-2 border-brand-accent/20 text-center">
              <div className="w-20 h-20 bg-brand-surface rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                <Shield className="text-brand-accent" size={40} />
              </div>
              <p className="text-xl font-bold text-brand-light leading-relaxed">
                {currentStory.scene}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {currentStory.choices.map((choice, i) => (
                <button
                  key={i}
                  onClick={async () => {
                    if (choice.success) {
                      setFeedback(null);
                      handleComplete(15);
                    } else {
                      setFeedback(choice.outcome);
                      setTimeout(() => setFeedback(null), 3000);
                    }
                  }}
                  className="p-6 bg-brand-surface border-2 border-brand-light/10 rounded-2xl font-bold text-lg text-brand-light hover:border-brand-accent hover:bg-brand-accent/10 transition-all shadow-sm text-left"
                >
                  {choice.text}
                </button>
              ))}
            </div>
          </div>
        );

      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <ActivityCard 
              icon={<MessageSquare className="text-brand-accent" />}
              title="Greeting Practice"
              desc="Practice initiating conversations politely with virtual characters."
              onClick={() => setActiveActivity(1)}
            />
            <ActivityCard 
              icon={<RefreshCw className="text-amber-500" />}
              title="Turn-Taking Games"
              desc="Learn patience and fairness by waiting for your turn in interactive games."
              onClick={() => setActiveActivity(2)}
            />
            <ActivityCard 
              icon={<Handshake className="text-rose-500" />}
              title="Sharing Challenge"
              desc="Encourage teamwork and empathy through sharing resources."
              onClick={() => setActiveActivity(3)}
            />
            <ActivityCard 
              icon={<Shield className="text-emerald-500" />}
              title="Social Story Adventure"
              desc="Prepare for real-life social situations through interactive stories."
              onClick={() => setActiveActivity(4)}
            />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {activeActivity && (
          <button onClick={() => setActiveActivity(null)} className="mb-8 text-brand-accent font-bold flex items-center gap-2 hover:underline">
            ← Back to Activities
          </button>
        )}
        {renderActivity()}
      </div>
    </div>
  );
};

const ActivityCard: React.FC<{ icon: React.ReactNode, title: string, desc: string, onClick: () => void }> = ({ icon, title, desc, onClick }) => (
  <motion.button
    whileHover={{ y: -5 }}
    onClick={onClick}
    className="p-8 bg-brand-surface rounded-3xl shadow-xl border border-brand-light/10 text-left group hover:border-brand-accent transition-all"
  >
    <div className="w-16 h-16 bg-brand-dark rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <h3 className="text-2xl font-bold text-brand-light mb-3">{title}</h3>
    <p className="text-brand-light/60 leading-relaxed">{desc}</p>
  </motion.button>
);
;
