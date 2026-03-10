import React, { useState, useEffect } from 'react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { UserStats, Achievement } from '../types';
import { Trophy, Star, Award, Zap, Loader2 } from 'lucide-react';

export const Gamification: React.FC = () => {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (auth.currentUser) {
        try {
          const statsDoc = await getDoc(doc(db, 'userStats', auth.currentUser.uid));
          if (statsDoc.exists()) {
            setStats(statsDoc.data() as UserStats);
          } else {
            const initialStats: UserStats = {
              userId: auth.currentUser.uid,
              points: 0,
              level: 1,
              badges: []
            };
            await setDoc(doc(db, 'userStats', auth.currentUser.uid), initialStats);
            setStats(initialStats);
          }

          const q = query(collection(db, 'achievements'), where('userId', '==', auth.currentUser.uid));
          const querySnapshot = await getDocs(q);
          setAchievements(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Achievement)));
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, 'gamification_data');
        } finally {
          setLoading(false);
        }
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="flex justify-center p-4"><Loader2 className="animate-spin text-brand-accent" /></div>;

  return (
    <div className="bg-brand-surface rounded-3xl shadow-xl p-8 border border-brand-light/10">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-brand-accent/10 rounded-2xl flex items-center justify-center shadow-sm">
            <Trophy className="text-brand-accent" size={32} />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-brand-light">Level {stats?.level}</h3>
            <p className="text-brand-light/60 font-medium">{stats?.points} Points Earned</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Zap className="text-brand-accent" size={20} />
          <span className="text-sm font-bold text-brand-accent uppercase tracking-widest">Active Streak: 5 Days</span>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <div className="flex justify-between text-sm font-bold text-brand-light/50 mb-2 uppercase tracking-wider">
            <span>Progress to Level {stats?.level! + 1}</span>
            <span>{stats?.points! % 100}/100</span>
          </div>
          <div className="h-3 bg-brand-dark rounded-full overflow-hidden">
            <div 
              className="h-full bg-brand-accent transition-all duration-500" 
              style={{ width: `${stats?.points! % 100}%` }}
            ></div>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold text-brand-light mb-4 flex items-center gap-2">
            <Award className="text-brand-accent" size={20} /> Unlocked Badges
          </h4>
          <div className="flex flex-wrap gap-4">
            {achievements.length > 0 ? (
              achievements.map((a) => (
                <div key={a.id} className="flex flex-col items-center gap-2 group">
                  <div className="w-14 h-14 bg-brand-accent/10 rounded-2xl flex items-center justify-center shadow-sm border border-brand-accent/20 group-hover:scale-110 transition-transform">
                    <Star className="text-brand-accent" size={24} />
                  </div>
                  <span className="text-xs font-bold text-brand-light/60">{a.title}</span>
                </div>
              ))
            ) : (
              <p className="text-brand-light/30 text-sm italic">Complete activities to earn badges!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const addPoints = async (userId: string, points: number) => {
  const statsRef = doc(db, 'userStats', userId);
  const statsDoc = await getDoc(statsRef);
  if (statsDoc.exists()) {
    const data = statsDoc.data() as UserStats;
    const newPoints = data.points + points;
    const newLevel = Math.floor(newPoints / 100) + 1;
    await updateDoc(statsRef, {
      points: newPoints,
      level: newLevel
    });
    
    // Check for level up badge
    if (newLevel > data.level) {
      await addDoc(collection(db, 'achievements'), {
        userId,
        title: `Level ${newLevel}`,
        description: `Reached Level ${newLevel}!`,
        icon: 'trophy',
        unlockedAt: new Date().toISOString()
      });
    }
  }
};
