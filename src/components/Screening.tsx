import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { Child, Screening } from '../types';
import { ClipboardCheck, ArrowRight, ArrowLeft, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

const questions = [
  { id: 'q1', text: "Does your child look at you when you call his/her name?", category: "Social" },
  { id: 'q2', text: "How easy is it for you to get eye contact with your child?", category: "Social" },
  { id: 'q3', text: "Does your child point to indicate that s/he wants something?", category: "Communication" },
  { id: 'q4', text: "Does your child point to share interest with you?", category: "Communication" },
  { id: 'q5', text: "Does your child pretend? (e.g., care for dolls, talk on a toy phone)", category: "Behavioral" },
  { id: 'q6', text: "Does your child follow where you are looking?", category: "Social" },
  { id: 'q7', text: "If you or someone else in the family is visibly upset, does your child show signs of wanting to comfort them?", category: "Social" },
  { id: 'q8', text: "Would you describe your child's first words as being unusual?", category: "Communication" },
  { id: 'q9', text: "Does your child use simple gestures? (e.g., wave goodbye)", category: "Communication" },
  { id: 'q10', text: "Does your child stare at nothing with no apparent purpose?", category: "Behavioral" }
];

export const ScreeningTool: React.FC = () => {
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [currentStep, setCurrentStep] = useState(0); // 0: select child, 1-10: questions, 11: result
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<Screening | null>(null);
  const navigate = useNavigate();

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

  const handleAnswer = (questionId: string, value: number) => {
    setAnswers({ ...answers, [questionId]: value });
    if (currentStep < questions.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const calculateResult = async () => {
    setSaving(true);
    const score = Object.values(answers).reduce((acc, val) => acc + val, 0);
    let report = "";
    if (score < 15) report = "Low risk of autism. Continue monitoring development.";
    else if (score < 25) report = "Moderate risk. We recommend consulting with a specialist for a formal evaluation.";
    else report = "High risk. Immediate consultation with a developmental pediatrician or specialist is strongly advised.";

    const screeningData: Screening = {
      childId: selectedChildId,
      userId: auth.currentUser!.uid,
      date: new Date().toISOString(),
      answers,
      score,
      preliminaryReport: report
    };

    try {
      const docRef = await addDoc(collection(db, 'screenings'), screeningData);
      setResult({ ...screeningData, id: docRef.id });
      setCurrentStep(questions.length + 1);
    } catch (err) {
      console.error('Error saving screening:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={48} /></div>;

  return (
    <div className="min-h-screen bg-slate-50 py-20 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
          <div className="p-8 sm:p-12">
            {/* Step 0: Select Child */}
            {currentStep === 0 && (
              <div className="text-center">
                <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <ClipboardCheck className="text-indigo-600" size={32} />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Early Screening Tool</h2>
                <p className="text-slate-500 mb-10">Select a child to begin the screening questionnaire.</p>

                {children.length > 0 ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4">
                      {children.map(child => (
                        <button
                          key={child.id}
                          onClick={() => setSelectedChildId(child.id!)}
                          className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-4 ${
                            selectedChildId === child.id
                              ? 'border-indigo-600 bg-indigo-50'
                              : 'border-slate-100 hover:border-indigo-200'
                          }`}
                        >
                          <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-200">
                            <img src={child.photoUrl} alt={child.name} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{child.name}</p>
                            <p className="text-sm text-slate-500">{child.age} years old</p>
                          </div>
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => setCurrentStep(1)}
                      className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                    >
                      Start Screening <ArrowRight size={20} />
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <p className="text-slate-500 mb-6">No children profiles found.</p>
                    <button
                      onClick={() => navigate('/profile-setup')}
                      className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl"
                    >
                      Add Child Profile
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Steps 1-10: Questions */}
            {currentStep > 0 && currentStep <= questions.length && (
              <div>
                <div className="flex justify-between items-center mb-10">
                  <button
                    onClick={() => setCurrentStep(currentStep - 1)}
                    className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                  >
                    <ArrowLeft size={24} />
                  </button>
                  <div className="flex gap-1">
                    {questions.map((_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 w-6 rounded-full transition-all ${
                          i < currentStep ? 'bg-indigo-600' : 'bg-slate-100'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-bold text-slate-400">{currentStep}/{questions.length}</span>
                </div>

                <div className="text-center mb-12">
                  <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-2 block">
                    {questions[currentStep - 1].category}
                  </span>
                  <h3 className="text-2xl font-bold text-slate-900 leading-relaxed">
                    {questions[currentStep - 1].text}
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {[
                    { label: "Always", value: 0 },
                    { label: "Usually", value: 1 },
                    { label: "Sometimes", value: 2 },
                    { label: "Rarely", value: 3 },
                    { label: "Never", value: 4 }
                  ].map(option => (
                    <button
                      key={option.value}
                      onClick={() => handleAnswer(questions[currentStep - 1].id, option.value)}
                      className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl text-left font-bold text-slate-700 hover:bg-indigo-50 hover:border-indigo-200 transition-all"
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Final Step: Result */}
            {currentStep === questions.length + 1 && result && (
              <div className="text-center">
                <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-8">
                  <CheckCircle className="text-emerald-500" size={40} />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Screening Complete</h2>
                <p className="text-slate-500 mb-10">Thank you for completing the screening for {children.find(c => c.id === selectedChildId)?.name}.</p>

                <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 text-left mb-10">
                  <div className="flex items-center gap-3 mb-4">
                    <AlertCircle className="text-indigo-600" size={24} />
                    <h4 className="text-lg font-bold text-slate-900">Preliminary Report</h4>
                  </div>
                  <p className="text-slate-600 leading-relaxed mb-6">{result.preliminaryReport}</p>
                  <div className="flex justify-between items-center pt-6 border-t border-slate-200">
                    <span className="text-sm font-bold text-slate-500 uppercase">Risk Score</span>
                    <span className="text-2xl font-bold text-indigo-600">{result.score}/40</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={() => navigate('/therapy')}
                    className="flex-1 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all"
                  >
                    View Therapy Plans
                  </button>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="flex-1 py-4 bg-white text-slate-700 font-bold rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all"
                  >
                    Go to Dashboard
                  </button>
                </div>
              </div>
            )}

            {/* Calculate Result Loading */}
            {currentStep === questions.length && !result && (
              <div className="text-center py-20">
                <Loader2 className="animate-spin text-indigo-600 mx-auto mb-6" size={48} />
                <h3 className="text-xl font-bold text-slate-900 mb-2">Analyzing Responses</h3>
                <p className="text-slate-500">Generating your preliminary report...</p>
                <button
                  onClick={calculateResult}
                  disabled={saving}
                  className="mt-8 px-10 py-4 bg-indigo-600 text-white font-bold rounded-2xl"
                >
                  {saving ? 'Saving...' : 'Get Report'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
