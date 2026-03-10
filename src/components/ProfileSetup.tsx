import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { doc, setDoc, getDoc, collection, query, where, getDocs, updateDoc, addDoc } from 'firebase/firestore';
import { Child, UserProfile } from '../types';
import { User, Baby, Calendar, Target, Heart, Loader2, ArrowRight, Trash2 } from 'lucide-react';

export const ProfileSetup: React.FC = () => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [interests, setInterests] = useState('');
  const [behaviorPatterns, setBehaviorPatterns] = useState('');
  const [goals, setGoals] = useState<string[]>([]);
  const [newGoal, setNewGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [existingChildId, setExistingChildId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (auth.currentUser) {
        try {
          // Fetch User Profile
          const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
          if (userDoc.exists()) {
            setUserProfile(userDoc.data() as UserProfile);
          }

          // Fetch Existing Child
          const q = query(collection(db, 'children'), where('parentId', '==', auth.currentUser.uid));
          const querySnapshot = await getDocs(q);
          if (!querySnapshot.empty) {
            const childDoc = querySnapshot.docs[0];
            const childData = childDoc.data() as Child;
            setExistingChildId(childDoc.id);
            setName(childData.name);
            setAge(childData.age.toString());
            setInterests(childData.interests);
            setBehaviorPatterns(childData.behaviorPatterns);
            setGoals(childData.goals);
          }
        } catch (err) {
          console.error("Error fetching data:", err);
        } finally {
          setFetching(false);
        }
      }
    };
    fetchData();
  }, []);

  const handleAddGoal = () => {
    if (newGoal.trim()) {
      setGoals([...goals, newGoal.trim()]);
      setNewGoal('');
    }
  };

  const handleRemoveGoal = (index: number) => {
    setGoals(goals.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setLoading(true);
    try {
      const childData: Child = {
        parentId: auth.currentUser.uid,
        name,
        age: parseInt(age),
        interests,
        behaviorPatterns,
        goals,
        photoUrl: `https://picsum.photos/seed/${name}/200/200`
      };

      if (existingChildId) {
        await updateDoc(doc(db, 'children', existingChildId), childData as any);
      } else {
        await addDoc(collection(db, 'children'), childData);
      }
      navigate('/dashboard');
    } catch (err) {
      console.error('Error saving profile:', err);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="min-h-screen flex items-center justify-center bg-brand-dark"><Loader2 className="animate-spin text-brand-accent" size={48} /></div>;

  return (
    <div className="min-h-screen bg-brand-dark py-20 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-brand-surface rounded-3xl shadow-xl overflow-hidden border border-brand-light/10">
          <div className="p-8 sm:p-12">
            <div className="mb-10 text-center">
              <div className="w-16 h-16 bg-brand-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Baby className="text-brand-accent" size={32} />
              </div>
              <h2 className="text-3xl font-bold text-brand-light mb-2">
                {existingChildId ? "Edit Child's Profile" : "Child's Profile Setup"}
              </h2>
              <p className="text-brand-light/60">Tell us more about the child to personalize their journey</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-brand-light/70 ml-1">Child's Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-light/40" size={20} />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-brand-dark border border-brand-light/10 rounded-xl focus:ring-2 focus:ring-brand-accent outline-none text-brand-light"
                      placeholder="Enter name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-brand-light/70 ml-1">Age</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-light/40" size={20} />
                    <input
                      type="number"
                      required
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-brand-dark border border-brand-light/10 rounded-xl focus:ring-2 focus:ring-brand-accent outline-none text-brand-light"
                      placeholder="Enter age"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-brand-light/70 ml-1">Interests & Hobbies</label>
                <div className="relative">
                  <Heart className="absolute left-4 top-4 text-brand-light/40" size={20} />
                  <textarea
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-brand-dark border border-brand-light/10 rounded-xl focus:ring-2 focus:ring-brand-accent outline-none min-h-[100px] text-brand-light"
                    placeholder="What does the child enjoy? (e.g., drawing, music, blocks)"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-brand-light/70 ml-1">Behavior Patterns</label>
                <div className="relative">
                  <Target className="absolute left-4 top-4 text-brand-light/40" size={20} />
                  <textarea
                    value={behaviorPatterns}
                    onChange={(e) => setBehaviorPatterns(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-brand-dark border border-brand-light/10 rounded-xl focus:ring-2 focus:ring-brand-accent outline-none min-h-[100px] text-brand-light"
                    placeholder="Describe any specific behavioral patterns or sensitivities"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-brand-light/70 ml-1">Therapy Goals</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                    className="flex-1 px-4 py-3 bg-brand-dark border border-brand-light/10 rounded-xl focus:ring-2 focus:ring-brand-accent outline-none text-brand-light"
                    placeholder="Add a goal (e.g., improved eye contact)"
                  />
                  <button
                    type="button"
                    onClick={handleAddGoal}
                    className="px-6 py-3 bg-brand-accent/10 text-brand-accent font-bold rounded-xl hover:bg-brand-accent/20 transition-all"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {goals.map((goal, index) => (
                    <div
                      key={index}
                      className="px-4 py-2 bg-brand-accent/10 text-brand-accent rounded-full text-sm font-medium flex items-center gap-2 border border-brand-accent/20"
                    >
                      {goal}
                      <button
                        type="button"
                        onClick={() => handleRemoveGoal(index)}
                        className="text-brand-accent/60 hover:text-brand-accent"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-brand-accent text-brand-dark font-bold rounded-2xl hover:bg-brand-accent/90 transition-all shadow-lg shadow-brand-accent/10 flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    {existingChildId ? "Update Profile" : "Complete Setup"} <ArrowRight size={20} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
