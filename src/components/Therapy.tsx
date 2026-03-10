import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, updateDoc, doc, addDoc } from 'firebase/firestore';
import { Child, TherapyPlan, TherapyStep } from '../types';
import { Heart, Activity, Brain, Eye, CheckCircle, Circle, Play, Download, Loader2, Plus } from 'lucide-react';

export const TherapyModule: React.FC = () => {
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [plans, setPlans] = useState<TherapyPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchChildren = async () => {
      if (auth.currentUser) {
        setLoading(true);
        const q = query(collection(db, 'children'), where('parentId', '==', auth.currentUser.uid));
        const querySnapshot = await getDocs(q);
        const childrenData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Child));
        setChildren(childrenData);
        if (childrenData.length > 0) setSelectedChildId(childrenData[0].id!);
        setLoading(false);
      }
    };
    fetchChildren();
  }, []);

  useEffect(() => {
    const fetchPlans = async () => {
      if (selectedChildId) {
        setLoading(true);
        const q = query(collection(db, 'therapyPlans'), where('childId', '==', selectedChildId));
        const querySnapshot = await getDocs(q);
        const plansData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TherapyPlan));
        setPlans(plansData);
        setLoading(false);
      }
    };
    fetchPlans();
  }, [selectedChildId]);

  const handleToggleStep = async (planId: string, stepId: string) => {
    const plan = plans.find(p => p.id === planId);
    if (!plan) return;

    const updatedSteps = plan.steps.map(step =>
      step.id === stepId ? { ...step, isCompleted: !step.isCompleted } : step
    );

    try {
      await updateDoc(doc(db, 'therapyPlans', planId), { steps: updatedSteps });
      setPlans(plans.map(p => p.id === planId ? { ...p, steps: updatedSteps } : p));
    } catch (err) {
      console.error('Error updating step:', err);
    }
  };

  const createDefaultPlan = async (type: TherapyPlan['type']) => {
    if (!selectedChildId) return;
    setSaving(true);

    const defaultSteps: TherapyStep[] = [
      { id: '1', title: 'Introduction', description: 'Basic introduction to the therapy session.', isCompleted: false },
      { id: '2', title: 'Core Activity', description: 'Main therapeutic exercises and activities.', isCompleted: false },
      { id: '3', title: 'Review & Feedback', description: 'Review progress and provide feedback.', isCompleted: false }
    ];

    const newPlan: TherapyPlan = {
      childId: selectedChildId,
      type,
      steps: defaultSteps,
      status: 'Active',
      assignedBy: auth.currentUser!.uid
    };

    try {
      const docRef = await addDoc(collection(db, 'therapyPlans'), newPlan);
      setPlans([...plans, { ...newPlan, id: docRef.id }]);
    } catch (err) {
      console.error('Error creating plan:', err);
    } finally {
      setSaving(false);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'speech': return <Brain className="text-indigo-500" size={24} />;
      case 'behavior': return <Heart className="text-rose-500" size={24} />;
      case 'sensory': return <Eye className="text-amber-500" size={24} />;
      case 'occupational': return <Activity className="text-emerald-500" size={24} />;
      default: return <Activity className="text-indigo-500" size={24} />;
    }
  };

  if (loading && children.length === 0) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={48} /></div>;

  return (
    <div className="min-h-screen bg-slate-50 py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Therapy Module</h1>
            <p className="text-slate-500">Personalized therapy plans and progress steps for your child.</p>
          </div>

          <div className="flex items-center gap-4 bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
            <span className="text-sm font-bold text-slate-500 uppercase tracking-wider ml-2">Child</span>
            <select
              value={selectedChildId}
              onChange={(e) => setSelectedChildId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {children.map(child => (
                <option key={child.id} value={child.id}>{child.name}</option>
              ))}
            </select>
          </div>
        </div>

        {plans.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {plans.map((plan) => (
              <div key={plan.id} className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 flex flex-col">
                <div className="p-8 border-b border-slate-50">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center shadow-sm">
                        {getIcon(plan.type)}
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-slate-900 capitalize">{plan.type} Therapy</h3>
                        <p className="text-sm font-bold text-indigo-600 uppercase tracking-widest">{plan.status}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 bg-slate-50 text-slate-500 hover:text-indigo-600 rounded-xl transition-colors">
                        <Play size={20} />
                      </button>
                      <button className="p-2 bg-slate-50 text-slate-500 hover:text-indigo-600 rounded-xl transition-colors">
                        <Download size={20} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {plan.steps.map((step) => (
                      <button
                        key={step.id}
                        onClick={() => handleToggleStep(plan.id!, step.id)}
                        className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-4 ${
                          step.isCompleted
                            ? 'border-emerald-100 bg-emerald-50/30'
                            : 'border-slate-50 hover:border-indigo-100'
                        }`}
                      >
                        {step.isCompleted ? (
                          <CheckCircle className="text-emerald-500 flex-shrink-0" size={24} />
                        ) : (
                          <Circle className="text-slate-200 flex-shrink-0" size={24} />
                        )}
                        <div>
                          <p className={`font-bold ${step.isCompleted ? 'text-emerald-700 line-through opacity-60' : 'text-slate-900'}`}>
                            {step.title}
                          </p>
                          <p className="text-sm text-slate-500">{step.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-6 bg-slate-50 mt-auto">
                  <div className="flex justify-between items-center">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                          <img src={`https://i.pravatar.cc/150?u=${plan.id}${i}`} alt="user" />
                        </div>
                      ))}
                    </div>
                    <span className="text-sm font-bold text-slate-500">
                      {plan.steps.filter(s => s.isCompleted).length}/{plan.steps.length} Steps Completed
                    </span>
                  </div>
                </div>
              </div>
            ))}

            <div className="bg-white rounded-3xl shadow-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-12 text-center group hover:border-indigo-300 transition-all">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 group-hover:bg-indigo-50 transition-all">
                <Plus className="text-slate-400 group-hover:text-indigo-600 transition-all" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">New Therapy Plan</h3>
              <p className="text-slate-500 mb-8 max-w-xs">Create a new personalized therapy plan for {children.find(c => c.id === selectedChildId)?.name}.</p>
              <div className="flex flex-wrap justify-center gap-3">
                {['speech', 'behavior', 'sensory', 'occupational'].map((type) => (
                  <button
                    key={type}
                    onClick={() => createDefaultPlan(type as any)}
                    disabled={saving}
                    className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-indigo-600 hover:text-white transition-all capitalize"
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-xl p-20 text-center border border-slate-100">
            <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-8">
              <Heart className="text-indigo-600" size={48} />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">No Therapy Plans Found</h2>
            <p className="text-slate-500 mb-10 max-w-md mx-auto">
              Start by creating a personalized therapy plan for your child to track their progress and milestones.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {['speech', 'behavior', 'sensory', 'occupational'].map((type) => (
                <button
                  key={type}
                  onClick={() => createDefaultPlan(type as any)}
                  disabled={saving}
                  className="px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all capitalize shadow-lg shadow-indigo-100"
                >
                  Create {type} Plan
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
