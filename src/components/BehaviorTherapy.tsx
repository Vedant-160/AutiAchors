import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, CheckCircle, Wind, AlertCircle, Plus, Trash2, Smile, Frown, Meh, Loader2, Target, Zap } from 'lucide-react';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, addDoc, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { UserTask } from '../types';
import { addPoints } from './Gamification';

export const BehaviorTherapy: React.FC = () => {
  const [activeActivity, setActiveActivity] = useState<number | null>(null);
  const [tasks, setTasks] = useState<UserTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [newTask, setNewTask] = useState('');
  const [breathingStep, setBreathingStep] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [activeStep, setActiveStep] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (activeActivity === 2) fetchTasks();
  }, [activeActivity]);

  const fetchTasks = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      const q = query(collection(db, 'userTasks'), where('userId', '==', auth.currentUser.uid));
      const querySnapshot = await getDocs(q);
      setTasks(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserTask)));
    } catch (err) {
      console.error("Error fetching tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async () => {
    if (!newTask.trim() || !auth.currentUser) return;
    const task: UserTask = {
      userId: auth.currentUser.uid,
      title: newTask,
      description: '',
      isCompleted: false,
      points: 20,
      category: 'daily',
      createdAt: new Date().toISOString()
    };
    try {
      const docRef = await addDoc(collection(db, 'userTasks'), task);
      setTasks([...tasks, { ...task, id: docRef.id }]);
      setNewTask('');
    } catch (err) {
      console.error("Error adding task:", err);
    }
  };

  const toggleTask = async (task: UserTask) => {
    if (!task.id) return;
    try {
      await updateDoc(doc(db, 'userTasks', task.id), { isCompleted: !task.isCompleted });
      setTasks(tasks.map(t => t.id === task.id ? { ...t, isCompleted: !t.isCompleted } : t));
      if (!task.isCompleted && auth.currentUser) {
        await addPoints(auth.currentUser.uid, task.points);
        setScore(score + 1);
      }
    } catch (err) {
      console.error("Error toggling task:", err);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'userTasks', id));
      setTasks(tasks.filter(t => t.id !== id));
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  const handleCorrect = async () => {
    if (auth.currentUser) await addPoints(auth.currentUser.uid, 10);
    setScore(score + 1);
    setTimeout(() => {
      setFeedback(null);
      setActiveStep(activeStep + 1);
    }, 1500);
  };

  const saveSession = async () => {
    if (!auth.currentUser || !activeActivity) return;
    setSaving(true);
    try {
      const moduleNames = ["", "Emotion Identification", "Task Tracker", "Calm-Down Exercises", "Decision Making"];
      await addDoc(collection(db, 'sessions'), {
        userId: auth.currentUser.uid,
        module: "Behavior Therapy",
        activity: moduleNames[activeActivity],
        score: score,
        date: new Date().toISOString(),
        pointsEarned: score * 10
      });
      reset();
    } catch (err) {
      console.error("Error saving session:", err);
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setActiveStep(0);
    setScore(0);
    setActiveActivity(null);
  };

  const renderActivityComplete = () => (
    <div className="text-center py-12">
      <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-8">
        <CheckCircle className="text-emerald-500" size={48} />
      </div>
      <h2 className="text-4xl font-bold text-brand-light mb-4">Activity Complete!</h2>
      <p className="text-xl text-brand-light/60 mb-10">You're doing a great job managing your emotions!</p>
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
      case 1: // Emotion Identification
        return (
          <div className="space-y-12 text-center">
            <h3 className="text-3xl font-bold text-brand-light">Emotion Identification</h3>
            <div className="flex justify-center gap-8">
              <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="text-9xl">😊</motion.div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {['Happy', 'Sad', 'Angry', 'Surprised'].map((e) => (
                <button 
                  key={e} 
                  onClick={handleCorrect}
                  className="p-6 bg-brand-surface border-2 border-brand-light/10 rounded-3xl font-bold text-brand-light hover:border-brand-accent hover:bg-brand-accent/10 transition-all shadow-sm"
                >
                  {e}
                </button>
              ))}
            </div>
            {activeStep > 0 && renderActivityComplete()}
          </div>
        );

      case 2: // Task Tracker
        return (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <h3 className="text-2xl font-bold text-brand-light">Daily Task Tracker</h3>
              <div className="flex gap-2 w-full sm:w-auto">
                <input 
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  className="flex-1 px-4 py-2 bg-brand-surface border border-brand-light/10 rounded-xl outline-none focus:ring-2 focus:ring-brand-accent text-brand-light"
                  placeholder="Add a task..."
                />
                <button onClick={handleAddTask} className="p-2 bg-brand-accent text-brand-dark rounded-xl hover:bg-brand-accent/90">
                  <Plus size={24} />
                </button>
              </div>
            </div>
            {loading ? <Loader2 className="animate-spin mx-auto text-brand-accent" /> : (
              <div className="space-y-4">
                {tasks.map((t) => (
                  <div key={t.id} className="p-6 bg-brand-surface rounded-3xl border border-brand-light/10 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-4">
                      <button onClick={() => toggleTask(t)} className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${t.isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-brand-light/20'}`}>
                        {t.isCompleted && <CheckCircle size={20} />}
                      </button>
                      <span className={`font-bold text-lg ${t.isCompleted ? 'text-brand-light/30 line-through' : 'text-brand-light'}`}>{t.title}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-bold text-brand-accent bg-brand-accent/10 px-3 py-1 rounded-lg">+{t.points} XP</span>
                      <button onClick={() => deleteTask(t.id!)} className="text-brand-light/20 hover:text-rose-500 transition-colors">
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                ))}
                {tasks.length > 0 && (
                  <div className="pt-8 text-center">
                    <button onClick={renderActivityComplete} className="px-8 py-3 bg-brand-accent text-brand-dark font-bold rounded-2xl">Finish Session</button>
                  </div>
                )}
              </div>
            )}
          </div>
        );

      case 3: // Calm-Down Exercises
        return (
          <div className="space-y-12 text-center py-12">
            <h3 className="text-3xl font-bold text-brand-light">Bubble Breathing</h3>
            <div className="relative flex justify-center items-center h-64">
              <motion.div 
                animate={{ 
                  scale: breathingStep === 'inhale' ? 1.5 : breathingStep === 'hold' ? 1.5 : 1,
                  opacity: breathingStep === 'inhale' ? 0.8 : 0.4
                }}
                transition={{ duration: 4, ease: "easeInOut" }}
                className="w-48 h-48 bg-brand-accent/20 rounded-full blur-2xl absolute"
              />
              <motion.div 
                animate={{ 
                  scale: breathingStep === 'inhale' ? 1.5 : breathingStep === 'hold' ? 1.5 : 1
                }}
                transition={{ duration: 4, ease: "easeInOut" }}
                className="w-40 h-40 border-4 border-brand-accent rounded-full flex items-center justify-center bg-brand-surface z-10 shadow-2xl"
              >
                <span className="text-2xl font-bold text-brand-accent uppercase tracking-widest">{breathingStep}</span>
              </motion.div>
            </div>
            <div className="flex justify-center gap-4">
              <button 
                onClick={() => {
                  setBreathingStep('inhale');
                  setTimeout(() => setBreathingStep('hold'), 4000);
                  setTimeout(() => setBreathingStep('exhale'), 8000);
                  setTimeout(() => {
                    handleCorrect();
                    renderActivityComplete();
                  }, 12000);
                }}
                className="px-8 py-3 bg-brand-accent text-brand-dark font-bold rounded-2xl"
              >
                Start Exercise
              </button>
            </div>
          </div>
        );

      case 4: // Decision Making
        const scenarios = [
          {
            id: 1,
            situation: "A friend takes a toy you were playing with. What should you do?",
            options: [
              { text: "Yell and take it back", correct: false, feedback: "Yelling might make things worse. Try a calmer way!" },
              { text: "Ask politely: 'Can I have that back, please?'", correct: true, feedback: "Great choice! Using words is very helpful." },
              { text: "Go play with something else and ignore them", correct: true, feedback: "That's a peaceful way to handle it too!" }
            ]
          },
          {
            id: 2,
            situation: "You feel very frustrated because a puzzle is hard. What's a good choice?",
            options: [
              { text: "Throw the puzzle pieces", correct: false, feedback: "Throwing things can be dangerous. Let's try to stay calm." },
              { text: "Take 3 deep breaths and try again", correct: true, feedback: "Perfect! Breathing helps our brain focus." },
              { text: "Ask an adult for a little help", correct: true, feedback: "Asking for help is a very smart decision!" }
            ]
          }
        ];
        if (activeStep >= scenarios.length) return renderActivityComplete();
        const currentScenario = scenarios[activeStep];
        return (
          <div className="space-y-8">
            <AnimatePresence mode="wait">
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`p-4 rounded-2xl text-center font-bold ${
                    feedback.includes('Great') || feedback.includes('Perfect') || feedback.includes('smart') 
                      ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                      : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                  }`}
                >
                  {feedback}
                </motion.div>
              )}
            </AnimatePresence>
            <div className="text-center">
              <h3 className="text-2xl font-bold text-brand-light mb-2">Decision Making</h3>
              <p className="text-brand-light/60">Choose the best way to handle the situation</p>
            </div>
            <div className="bg-brand-surface p-8 rounded-3xl shadow-xl border border-brand-light/10 text-center">
              <div className="w-20 h-20 bg-brand-dark rounded-2xl flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="text-brand-accent" size={40} />
              </div>
              <p className="text-xl font-bold text-brand-light leading-relaxed">
                "{currentScenario.situation}"
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {currentScenario.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (opt.correct) {
                      setFeedback(opt.feedback);
                      handleCorrect();
                    } else {
                      setFeedback(opt.feedback);
                      setTimeout(() => setFeedback(null), 2000);
                    }
                  }}
                  className="p-6 bg-brand-surface border-2 border-brand-light/10 rounded-2xl font-bold text-lg text-brand-light hover:border-brand-accent hover:bg-brand-accent/10 transition-all shadow-sm text-left"
                >
                  {opt.text}
                </button>
              ))}
            </div>
          </div>
        );

      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <ActivityCard 
              icon={<Smile className="text-amber-500" />}
              title="Emotion Identification"
              desc="Learn to recognize and understand different facial expressions."
              onClick={() => setActiveActivity(1)}
            />
            <ActivityCard 
              icon={<Target className="text-emerald-500" />}
              title="Reward Task Tracker"
              desc="Earn points and badges for completing positive daily habits."
              onClick={() => setActiveActivity(2)}
            />
            <ActivityCard 
              icon={<Wind className="text-brand-accent" />}
              title="Calm-Down Exercises"
              desc="Guided breathing and relaxation techniques for self-regulation."
              onClick={() => setActiveActivity(3)}
            />
            <ActivityCard 
              icon={<Zap className="text-rose-500" />}
              title="Decision Making"
              desc="Choose the best actions in different social scenarios."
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
