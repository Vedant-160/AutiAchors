import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, Mic, CheckCircle, ArrowRight, RefreshCw, Star, Info, Play, Loader2 } from 'lucide-react';
import { addPoints } from './Gamification';
import { auth, db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

const pictureNamingData = [
  { id: 1, image: "https://picsum.photos/seed/apple/400/400", word: "Apple", options: ["Apple", "Ball", "Dog"] },
  { id: 2, image: "https://picsum.photos/seed/cat/400/400", word: "Cat", options: ["Bird", "Cat", "Fish"] },
  { id: 3, image: "https://picsum.photos/seed/car/400/400", word: "Car", options: ["Bus", "Car", "Bike"] },
];

const soundData = [
  { id: 1, sound: "Buh", correct: "Ball", options: ["Ball", "Cat", "Apple"] },
  { id: 2, sound: "Cuh", correct: "Cat", options: ["Dog", "Cat", "Sun"] },
];

const sentenceData = [
  { id: 1, words: ["I", "want", "water"], correct: "I want water" },
  { id: 2, words: ["The", "cat", "is", "happy"], correct: "The cat is happy" },
];

export const SpeechTherapy: React.FC = () => {
  const [activeActivity, setActiveActivity] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleCorrect = async () => {
    setScore(score + 1);
    setFeedback("Correct! Great job!");
    if (auth.currentUser) await addPoints(auth.currentUser.uid, 10);
    setTimeout(() => {
      setFeedback(null);
      setStep(step + 1);
    }, 1500);
  };

  const handleWrong = () => {
    setFeedback("Try again!");
    setTimeout(() => setFeedback(null), 1000);
  };

  const saveSession = async () => {
    if (!auth.currentUser || !activeActivity) return;
    setSaving(true);
    try {
      const moduleNames = ["", "Picture Naming", "Sound Recognition", "Sentence Builder"];
      await addDoc(collection(db, 'sessions'), {
        userId: auth.currentUser.uid,
        module: "Speech Therapy",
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
    setStep(0);
    setScore(0);
    setActiveActivity(null);
  };

  const renderActivity = () => {
    switch (activeActivity) {
      case 1: // Picture Naming
        if (step >= pictureNamingData.length) return renderResult();
        const currentPic = pictureNamingData[step];
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-brand-light mb-2">Picture Naming Adventure</h3>
              <p className="text-brand-light/60">Identify the object in the picture</p>
            </div>
            <div className="flex justify-center">
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-64 h-64 rounded-3xl overflow-hidden shadow-2xl border-8 border-brand-surface"
              >
                <img src={currentPic.image} alt="Target" className="w-full h-full object-cover" />
              </motion.div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {currentPic.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => opt === currentPic.word ? handleCorrect() : handleWrong()}
                  className="p-6 bg-brand-surface border-2 border-brand-light/10 rounded-2xl font-bold text-xl text-brand-light hover:border-brand-accent hover:bg-brand-accent/10 transition-all shadow-sm"
                >
                  {opt}
                </button>
              ))}
            </div>
            <div className="flex justify-center gap-4">
              <button className="p-4 bg-brand-accent/10 text-brand-accent rounded-full hover:bg-brand-accent/20 transition-all">
                <Volume2 size={24} />
              </button>
              <button 
                onMouseDown={() => setIsRecording(true)}
                onMouseUp={() => setIsRecording(false)}
                className={`p-4 rounded-full transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-brand-surface text-brand-light/60 hover:bg-brand-light/10'}`}
              >
                <Mic size={24} />
              </button>
            </div>
          </div>
        );

      case 2: // Sound Recognition
        if (step >= soundData.length) return renderResult();
        const currentSound = soundData[step];
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-brand-light mb-2">Sound Recognition</h3>
              <p className="text-brand-light/60">Listen to the sound and pick the matching object</p>
            </div>
            <div className="flex justify-center">
              <button className="w-32 h-32 bg-brand-accent text-brand-dark rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition-transform">
                <Volume2 size={48} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {currentSound.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => opt === currentSound.correct ? handleCorrect() : handleWrong()}
                  className="p-8 bg-brand-surface border-2 border-brand-light/10 rounded-3xl font-bold text-xl text-brand-light hover:border-brand-accent hover:bg-brand-accent/10 transition-all shadow-sm"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );

      case 3: // Sentence Builder
        if (step >= sentenceData.length) return renderResult();
        const currentSent = sentenceData[step];
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-brand-light mb-2">Sentence Builder</h3>
              <p className="text-brand-light/60">Arrange the words to make a sentence</p>
            </div>
            <div className="bg-brand-surface p-8 rounded-3xl min-h-[100px] flex flex-wrap gap-4 justify-center border-2 border-dashed border-brand-light/10">
              {currentSent.words.map((w, i) => (
                <motion.div
                  drag
                  dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                  key={i}
                  className="px-6 py-3 bg-brand-dark border border-brand-light/10 rounded-xl font-bold text-brand-light shadow-sm cursor-move hover:shadow-md transition-shadow"
                >
                  {w}
                </motion.div>
              ))}
            </div>
            <div className="text-center">
              <button 
                onClick={handleCorrect}
                className="px-8 py-4 bg-brand-accent text-brand-dark font-bold rounded-2xl hover:bg-brand-accent/90 transition-all shadow-lg"
              >
                Check Sentence
              </button>
            </div>
          </div>
        );

      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <ActivityCard 
              icon={<Star className="text-amber-500" />}
              title="Picture Naming Adventure"
              desc="Develop vocabulary and pronunciation with pictures."
              onClick={() => setActiveActivity(1)}
            />
            <ActivityCard 
              icon={<Volume2 className="text-brand-accent" />}
              title="Sound Recognition"
              desc="Match phonetic sounds to correct objects."
              onClick={() => setActiveActivity(2)}
            />
            <ActivityCard 
              icon={<ArrowRight className="text-emerald-500" />}
              title="Sentence Builder"
              desc="Learn grammar and sentence structure."
              onClick={() => setActiveActivity(3)}
            />
            <ActivityCard 
              icon={<Mic className="text-rose-500" />}
              title="Emotion Expression"
              desc="Practice saying phrases with different tones."
              onClick={() => setActiveActivity(4)}
            />
          </div>
        );
    }
  };

  const renderResult = () => (
    <div className="text-center py-12">
      <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-8">
        <CheckCircle className="text-emerald-500" size={48} />
      </div>
      <h2 className="text-4xl font-bold text-brand-light mb-4">Activity Complete!</h2>
      <p className="text-xl text-brand-light/60 mb-10">You've earned {score * 10} points!</p>
      <button 
        onClick={saveSession}
        disabled={saving}
        className="px-10 py-4 bg-brand-accent text-brand-dark font-bold rounded-2xl hover:bg-brand-accent/90 transition-all shadow-xl flex items-center justify-center gap-2 mx-auto"
      >
        {saving ? <Loader2 className="animate-spin" /> : 'Save & Finish'}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-dark py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {feedback && (
            <motion.div 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className={`fixed top-24 left-1/2 -translate-x-1/2 px-8 py-4 rounded-2xl font-bold text-white shadow-2xl z-50 ${feedback.includes('Correct') ? 'bg-emerald-500' : 'bg-rose-500'}`}
            >
              {feedback}
            </motion.div>
          )}
        </AnimatePresence>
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
