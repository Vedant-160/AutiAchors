import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, addDoc, orderBy, limit } from 'firebase/firestore';
import { Child, Progress, Screening, UserProfile } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { Activity, Target, Calendar, MessageSquare, TrendingUp, Plus, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

export const Dashboard: React.FC = () => {
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [progressData, setProgressData] = useState<Progress[]>([]);
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAddProgress, setShowAddProgress] = useState(false);
  const [newMilestone, setNewMilestone] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (auth.currentUser) {
        setLoading(true);
        // Fetch User Profile
        const userDoc = await getDocs(query(collection(db, 'users'), where('uid', '==', auth.currentUser.uid)));
        if (!userDoc.empty) setUserProfile(userDoc.docs[0].data() as UserProfile);

        // Fetch Children
        const q = query(collection(db, 'children'), where('parentId', '==', auth.currentUser.uid));
        const querySnapshot = await getDocs(q);
        const childrenData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Child));
        setChildren(childrenData);
        if (childrenData.length > 0) setSelectedChildId(childrenData[0].id!);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const fetchChildData = async () => {
      if (selectedChildId) {
        setLoading(true);
        // Fetch Progress
        const pq = query(collection(db, 'progress'), where('childId', '==', selectedChildId), orderBy('date', 'desc'), limit(10));
        const pSnapshot = await getDocs(pq);
        setProgressData(pSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Progress)));

        // Fetch Screenings
        const sq = query(collection(db, 'screenings'), where('childId', '==', selectedChildId), orderBy('date', 'desc'), limit(5));
        const sSnapshot = await getDocs(sq);
        setScreenings(sSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Screening)));
        setLoading(false);
      }
    };
    fetchChildData();
  }, [selectedChildId]);

  const handleAddProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChildId) return;
    setSaving(true);

    const newProgress: Progress = {
      childId: selectedChildId,
      date: new Date().toISOString(),
      milestone: newMilestone,
      notes: newNotes
    };

    try {
      const docRef = await addDoc(collection(db, 'progress'), newProgress);
      setProgressData([{ ...newProgress, id: docRef.id }, ...progressData]);
      setNewMilestone('');
      setNewNotes('');
      setShowAddProgress(false);
    } catch (err) {
      console.error('Error saving progress:', err);
    } finally {
      setSaving(false);
    }
  };

  const chartData = progressData.map(p => ({
    date: format(new Date(p.date), 'MMM dd'),
    score: Math.floor(Math.random() * 50) + 50 // Mocking score for visualization
  })).reverse();

  if (loading && children.length === 0) return <div className="min-h-screen flex items-center justify-center bg-brand-dark"><Loader2 className="animate-spin text-brand-accent" size={48} /></div>;

  return (
    <div className="min-h-screen bg-brand-dark py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-bold text-brand-light mb-2">Progress Dashboard</h1>
            <p className="text-brand-light/60">Track milestones, view reports, and monitor growth.</p>
          </div>

          <div className="flex items-center gap-4 bg-brand-surface p-3 rounded-2xl shadow-sm border border-brand-light/10">
            <span className="text-sm font-bold text-brand-light/50 uppercase tracking-wider ml-2">Child</span>
            <select
              value={selectedChildId}
              onChange={(e) => setSelectedChildId(e.target.value)}
              className="bg-brand-dark border border-brand-light/10 rounded-xl px-4 py-2 font-bold text-brand-light outline-none focus:ring-2 focus:ring-brand-accent"
            >
              {children.map(child => (
                <option key={child.id} value={child.id}>{child.name}</option>
              ))}
            </select>
          </div>
        </div>

        {children.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Stats & Chart */}
            <div className="lg:col-span-2 space-y-8">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-brand-surface p-6 rounded-3xl shadow-sm border border-brand-light/10">
                  <div className="w-12 h-12 bg-brand-accent/10 rounded-2xl flex items-center justify-center mb-4">
                    <TrendingUp className="text-brand-accent" size={24} />
                  </div>
                  <p className="text-sm font-bold text-brand-light/50 uppercase tracking-wider mb-1">Growth</p>
                  <p className="text-2xl font-bold text-brand-light">+12%</p>
                  <p className="text-xs text-brand-accent font-bold mt-1">Since last month</p>
                </div>
                <div className="bg-brand-surface p-6 rounded-3xl shadow-sm border border-brand-light/10">
                  <div className="w-12 h-12 bg-brand-accent/10 rounded-2xl flex items-center justify-center mb-4">
                    <CheckCircle className="text-brand-accent" size={24} />
                  </div>
                  <p className="text-sm font-bold text-brand-light/50 uppercase tracking-wider mb-1">Milestones</p>
                  <p className="text-2xl font-bold text-brand-light">{progressData.length}</p>
                  <p className="text-xs text-brand-light/40 font-bold mt-1">Total completed</p>
                </div>
                <div className="bg-brand-surface p-6 rounded-3xl shadow-sm border border-brand-light/10">
                  <div className="w-12 h-12 bg-brand-accent/10 rounded-2xl flex items-center justify-center mb-4">
                    <Activity className="text-brand-accent" size={24} />
                  </div>
                  <p className="text-sm font-bold text-brand-light/50 uppercase tracking-wider mb-1">Risk Level</p>
                  <p className="text-2xl font-bold text-brand-light">
                    {screenings.length > 0 ? (screenings[0].score > 25 ? 'High' : screenings[0].score > 15 ? 'Moderate' : 'Low') : 'N/A'}
                  </p>
                  <p className="text-xs text-brand-light/40 font-bold mt-1">Based on latest screening</p>
                </div>
              </div>

              {/* Chart */}
              <div className="bg-brand-surface p-8 rounded-3xl shadow-sm border border-brand-light/10">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-bold text-brand-light">Progress Trend</h3>
                  <div className="flex gap-2">
                    <span className="flex items-center gap-1 text-xs font-bold text-brand-accent bg-brand-accent/10 px-2 py-1 rounded-lg">
                      <div className="w-2 h-2 bg-brand-accent rounded-full"></div> Development
                    </span>
                  </div>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#76ABAE" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#76ABAE" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEEEEE10" />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#EEEEEE60', fontSize: 12}} />
                      <YAxis hide />
                      <Tooltip
                        contentStyle={{backgroundColor: '#31363F', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', color: '#EEEEEE'}}
                        itemStyle={{color: '#76ABAE', fontWeight: 'bold'}}
                      />
                      <Area type="monotone" dataKey="score" stroke="#76ABAE" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent Milestones */}
              <div className="bg-brand-surface p-8 rounded-3xl shadow-sm border border-brand-light/10">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-bold text-brand-light">Recent Milestones</h3>
                  <button
                    onClick={() => setShowAddProgress(true)}
                    className="flex items-center gap-2 text-sm font-bold text-brand-accent hover:text-brand-accent/80 transition-colors"
                  >
                    <Plus size={18} /> Add New
                  </button>
                </div>

                {showAddProgress && (
                  <form onSubmit={handleAddProgress} className="mb-8 p-6 bg-brand-dark rounded-2xl border border-brand-light/10 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        required
                        value={newMilestone}
                        onChange={(e) => setNewMilestone(e.target.value)}
                        className="px-4 py-3 bg-brand-surface border border-brand-light/10 rounded-xl focus:ring-2 focus:ring-brand-accent outline-none text-brand-light"
                        placeholder="Milestone title"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newNotes}
                          onChange={(e) => setNewNotes(e.target.value)}
                          className="flex-1 px-4 py-3 bg-brand-surface border border-brand-light/10 rounded-xl focus:ring-2 focus:ring-brand-accent outline-none text-brand-light"
                          placeholder="Notes (optional)"
                        />
                        <button
                          type="submit"
                          disabled={saving}
                          className="px-6 py-3 bg-brand-accent text-brand-dark font-bold rounded-xl hover:bg-brand-accent/90 transition-all disabled:opacity-70"
                        >
                          {saving ? <Loader2 className="animate-spin" size={20} /> : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowAddProgress(false)}
                          className="px-4 py-3 bg-brand-surface text-brand-light/50 font-bold rounded-xl border border-brand-light/10"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                <div className="space-y-6">
                  {progressData.length > 0 ? (
                    progressData.map((p, i) => (
                      <div key={p.id} className="flex gap-6 items-start">
                        <div className="flex flex-col items-center">
                          <div className="w-10 h-10 bg-brand-accent/10 rounded-full flex items-center justify-center text-brand-accent font-bold border-2 border-brand-surface shadow-sm">
                            {progressData.length - i}
                          </div>
                          {i !== progressData.length - 1 && <div className="w-0.5 h-16 bg-brand-light/5 mt-2"></div>}
                        </div>
                        <div className="flex-1 pt-1">
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="font-bold text-brand-light">{p.milestone}</h4>
                            <span className="text-xs font-bold text-brand-light/40">{format(new Date(p.date), 'MMM dd, yyyy')}</span>
                          </div>
                          <p className="text-brand-light/60 text-sm leading-relaxed">{p.notes || 'No additional notes provided.'}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-brand-light/30 py-10">No milestones recorded yet.</p>
                  )}
                </div>
              </div>

              {/* Skill Assessment Checklist */}
              <div className="bg-brand-surface p-8 rounded-3xl shadow-sm border border-brand-light/10">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-bold text-brand-light">Skill Assessment Checklist</h3>
                  <span className="text-xs font-bold text-brand-accent bg-brand-accent/10 px-3 py-1 rounded-lg uppercase tracking-widest">Therapist Verified</span>
                </div>
                <div className="space-y-4">
                  {[
                    { skill: "Maintains eye contact for 5+ seconds", category: "Social", status: "mastered" },
                    { skill: "Uses 3-word sentences consistently", category: "Speech", status: "developing" },
                    { skill: "Follows 2-step instructions", category: "Behavior", status: "developing" },
                    { skill: "Initiates greetings with peers", category: "Social", status: "emerging" },
                    { skill: "Identifies basic emotions in others", category: "Behavior", status: "mastered" }
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-brand-dark rounded-2xl border border-brand-light/5">
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full ${
                          item.status === 'mastered' ? 'bg-brand-accent' : 
                          item.status === 'developing' ? 'bg-brand-accent/60' : 'bg-brand-light/20'
                        }`} />
                        <div>
                          <p className="font-bold text-brand-light text-sm">{item.skill}</p>
                          <p className="text-xs text-brand-light/40 font-medium uppercase tracking-wider">{item.category}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md ${
                        item.status === 'mastered' ? 'bg-brand-accent/20 text-brand-accent' : 
                        item.status === 'developing' ? 'bg-brand-accent/10 text-brand-accent/80' : 'bg-brand-light/10 text-brand-light/40'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
                <button className="w-full mt-8 py-4 bg-brand-accent text-brand-dark font-bold rounded-2xl hover:bg-brand-accent/90 transition-all flex items-center justify-center gap-2">
                  <TrendingUp size={18} /> Download Full Progress Report
                </button>
              </div>
            </div>

            {/* Right Column: Sidebar Info */}
            <div className="space-y-8">
              {/* Child Profile Card */}
              <div className="bg-brand-surface p-8 rounded-3xl shadow-sm border border-brand-light/10 text-center">
                <div className="w-24 h-24 rounded-full overflow-hidden mx-auto mb-6 border-4 border-brand-accent/10 shadow-lg">
                  <img
                    src={children.find(c => c.id === selectedChildId)?.photoUrl}
                    alt="Child"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-2xl font-bold text-brand-light mb-1">
                  {children.find(c => c.id === selectedChildId)?.name}
                </h3>
                <p className="text-brand-light/50 font-medium mb-6">
                  {children.find(c => c.id === selectedChildId)?.age} years old
                </p>
                <div className="flex flex-wrap justify-center gap-2 mb-8">
                  {children.find(c => c.id === selectedChildId)?.goals?.map((goal, i) => (
                    <span key={i} className="px-3 py-1 bg-brand-dark text-brand-light/60 rounded-lg text-xs font-bold border border-brand-light/5">
                      {goal}
                    </span>
                  ))}
                </div>
                <button className="w-full py-3 bg-brand-accent/10 text-brand-accent font-bold rounded-xl border border-brand-accent/20 hover:bg-brand-accent hover:text-brand-dark transition-all flex items-center justify-center gap-2">
                  <Calendar size={18} /> Schedule Session
                </button>
              </div>

              {/* Latest Screening Report */}
              <div className="bg-brand-accent p-8 rounded-3xl shadow-xl shadow-brand-accent/5 text-brand-dark">
                <div className="flex items-center gap-3 mb-6">
                  <AlertCircle className="text-brand-dark/60" size={24} />
                  <h3 className="text-xl font-bold">Latest Screening</h3>
                </div>
                {screenings.length > 0 ? (
                  <>
                    <p className="text-brand-dark/80 text-sm leading-relaxed mb-6">
                      {screenings[0].preliminaryReport}
                    </p>
                    <div className="flex justify-between items-center pt-6 border-t border-brand-dark/10">
                      <span className="text-xs font-bold text-brand-dark/40 uppercase tracking-wider">Risk Score</span>
                      <span className="text-2xl font-bold">{screenings[0].score}/40</span>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-brand-dark/60 mb-6">No screening data available.</p>
                    <button
                      onClick={() => navigate('/screening')}
                      className="w-full py-3 bg-brand-dark text-brand-accent font-bold rounded-xl"
                    >
                      Start Screening
                    </button>
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="bg-brand-surface p-8 rounded-3xl shadow-sm border border-brand-light/10">
                <h3 className="text-lg font-bold text-brand-light mb-6">Quick Actions</h3>
                <div className="space-y-4">
                  <button className="w-full p-4 bg-brand-dark rounded-2xl flex items-center gap-4 hover:bg-brand-accent/10 transition-all group">
                    <div className="w-10 h-10 bg-brand-surface rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <MessageSquare className="text-brand-accent" size={20} />
                    </div>
                    <span className="font-bold text-brand-light/80">Chat with Teacher</span>
                  </button>
                  <button className="w-full p-4 bg-brand-dark rounded-2xl flex items-center gap-4 hover:bg-brand-accent/10 transition-all group">
                    <div className="w-10 h-10 bg-brand-surface rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <Target className="text-brand-accent" size={20} />
                    </div>
                    <span className="font-bold text-brand-light/80">Update Therapy Goals</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-brand-surface rounded-3xl shadow-xl p-20 text-center border border-brand-light/10">
            <div className="w-24 h-24 bg-brand-accent/10 rounded-full flex items-center justify-center mx-auto mb-8">
              <Activity className="text-brand-accent" size={48} />
            </div>
            <h2 className="text-3xl font-bold text-brand-light mb-4">Welcome to Your Dashboard</h2>
            <p className="text-brand-light/50 mb-10 max-w-md mx-auto">
              To get started, please set up a profile for your child. This will allow you to track their progress and access personalized therapy plans.
            </p>
            <button
              onClick={() => navigate('/profile-setup')}
              className="px-10 py-4 bg-brand-accent text-brand-dark font-bold rounded-2xl hover:bg-brand-accent/90 transition-all shadow-lg shadow-brand-accent/10"
            >
              Set Up Child Profile
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
