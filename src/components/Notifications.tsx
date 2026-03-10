import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { collection, query, where, orderBy, getDocs, updateDoc, doc, limit } from 'firebase/firestore';
import { AppNotification } from '../types';
import { Bell, Calendar, CheckCircle, Info, Loader2, Trash2, Clock } from 'lucide-react';
import { format } from 'date-fns';

export const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      if (auth.currentUser) {
        setLoading(true);
        const q = query(
          collection(db, 'notifications'),
          where('userId', '==', auth.currentUser.uid),
          orderBy('date', 'desc'),
          limit(50)
        );
        const querySnapshot = await getDocs(q);
        const notificationsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppNotification));
        setNotifications(notificationsData);
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { isRead: true });
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'session': return <Calendar className="text-indigo-500" size={20} />;
      case 'progress': return <CheckCircle className="text-emerald-500" size={20} />;
      case 'alert': return <Info className="text-amber-500" size={20} />;
      default: return <Bell className="text-slate-400" size={20} />;
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={48} /></div>;

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Notifications</h1>
            <p className="text-slate-500">Stay updated with therapy sessions and progress reviews.</p>
          </div>
          <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
            <Trash2 size={24} />
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
          {notifications.length > 0 ? (
            <div className="divide-y divide-slate-50">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => !n.isRead && markAsRead(n.id!)}
                  className={`p-6 flex gap-6 items-start transition-all cursor-pointer hover:bg-slate-50 ${
                    !n.isRead ? 'bg-indigo-50/30' : ''
                  }`}
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                    !n.isRead ? 'bg-white' : 'bg-slate-50'
                  }`}>
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className={`font-bold ${!n.isRead ? 'text-slate-900' : 'text-slate-600'}`}>
                        {n.message}
                      </h4>
                      {!n.isRead && <div className="w-2 h-2 bg-indigo-600 rounded-full mt-2"></div>}
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                      <Clock size={14} />
                      {format(new Date(n.date), 'MMM dd, yyyy • hh:mm a')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-20 text-center">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Bell className="text-slate-300" size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">All caught up!</h3>
              <p className="text-slate-500">You have no new notifications at the moment.</p>
            </div>
          )}
        </div>

        {/* Calendar Preview */}
        <div className="mt-12 bg-indigo-600 p-8 rounded-3xl shadow-xl shadow-indigo-100 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="relative z-10">
            <h3 className="text-2xl font-bold mb-4">Upcoming Therapy Session</h3>
            <div className="flex items-center gap-6 mb-8">
              <div className="bg-white/20 p-4 rounded-2xl text-center min-w-[80px]">
                <p className="text-xs font-bold uppercase tracking-widest text-indigo-200 mb-1">Mar</p>
                <p className="text-3xl font-bold">12</p>
              </div>
              <div>
                <p className="text-xl font-bold mb-1">Speech Therapy with Dr. Sarah</p>
                <p className="text-indigo-200 font-medium">10:00 AM - 11:30 AM • Wellness Center</p>
              </div>
            </div>
            <button className="px-8 py-3 bg-white text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-all">
              Add to Calendar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
