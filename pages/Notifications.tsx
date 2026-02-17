
import React, { useState } from 'react';
import { Bell, BellOff, Check, CheckCircle2, Trash2, Clock, Info, ShoppingBag, Newspaper, Camera, ShieldCheck, X, Settings, ToggleLeft, ToggleRight, Globe, Sliders } from 'lucide-react';
import { AppNotification, NotificationPreferences } from '../types';

interface NotificationsProps {
  notifications: AppNotification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onClearAll: () => void;
  onDelete: (id: string) => void;
  prefs: NotificationPreferences;
  onUpdatePrefs: (newPrefs: NotificationPreferences) => void;
  onRequestPermission: () => void;
}

const Notifications: React.FC<NotificationsProps> = ({ 
  notifications, 
  onMarkAsRead, 
  onMarkAllAsRead, 
  onClearAll, 
  onDelete, 
  prefs, 
  onUpdatePrefs,
  onRequestPermission
}) => {
  const [showPrefsModal, setShowPrefsModal] = useState(false);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getIcon = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes('business') || t.includes('listing') || t.includes('approved')) return <ShoppingBag size={20} />;
    if (t.includes('news')) return <Newspaper size={20} />;
    if (t.includes('pulse')) return <Camera size={20} />;
    if (t.includes('admin') || t.includes('permissions')) return <ShieldCheck size={20} />;
    return <Info size={20} />;
  };

  const togglePref = (key: keyof NotificationPreferences) => {
    onUpdatePrefs({ ...prefs, [key]: !prefs[key] });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-slate-900 p-8 md:p-12 rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight flex items-center">
            <Bell className="mr-4 text-indigo-600" size={36} /> Activity Center
          </h2>
          <p className="text-gray-500 font-medium mt-1">
            {unreadCount > 0 
              ? `You have ${unreadCount} unread update${unreadCount === 1 ? '' : 's'}.` 
              : 'You\'re all caught up with campus updates!'}
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => setShowPrefsModal(true)}
            className="px-6 py-3 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-100 dark:hover:bg-slate-700 transition-all flex items-center justify-center border border-gray-100 dark:border-slate-700"
          >
            <Settings size={16} className="mr-2" /> Manage
          </button>
          {notifications.length > 0 && (
            <>
              <button 
                onClick={onMarkAllAsRead}
                className="px-6 py-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center"
              >
                <CheckCircle2 size={16} className="mr-2" /> Mark all read
              </button>
              <button 
                onClick={onClearAll}
                className="p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-600 hover:text-white transition-all group"
                title="Clear all history"
              >
                <Trash2 size={20} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Content: Alerts List */}
      <div className="space-y-4">
        <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-widest flex items-center px-4">
          <Sliders className="mr-2 text-indigo-400" size={18} /> Recent Alerts
        </h3>
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <div 
              key={notification.id} 
              onClick={() => !notification.isRead && onMarkAsRead(notification.id)}
              className={`group relative bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] border transition-all flex items-start space-x-6 cursor-pointer hover:shadow-xl ${notification.isRead ? 'border-gray-50 dark:border-slate-800 opacity-70' : 'border-indigo-100 dark:border-indigo-900/50 shadow-md ring-1 ring-indigo-50 dark:ring-indigo-950'}`}
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 ${notification.isRead ? 'bg-gray-50 dark:bg-slate-800 text-gray-400' : 'bg-indigo-600 text-white shadow-lg shadow-indigo-100'}`}>
                {getIcon(notification.title)}
              </div>
              
              <div className="flex-1 pr-10">
                <div className="flex items-center space-x-3 mb-1">
                  <h4 className={`font-black text-lg ${notification.isRead ? 'text-gray-600 dark:text-slate-400' : 'text-gray-900 dark:text-white'}`}>{notification.title}</h4>
                  {!notification.isRead && (
                    <span className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse"></span>
                  )}
                </div>
                <p className="text-gray-500 dark:text-slate-400 font-medium leading-relaxed mb-4">{notification.message}</p>
                <div className="flex items-center text-[10px] font-black text-gray-300 dark:text-slate-600 uppercase tracking-widest">
                  <Clock size={12} className="mr-1.5" />
                  {new Date(notification.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>

              <div className="absolute top-6 right-6 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => { e.stopPropagation(); onDelete(notification.id); }}
                  className="p-2 text-gray-300 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="py-24 text-center bg-gray-50 dark:bg-slate-900/40 rounded-[3rem] border-4 border-dashed border-gray-100 dark:border-slate-800">
             <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm text-gray-200 dark:text-slate-700">
                <BellOff size={40} />
             </div>
             <h4 className="text-xl font-black text-gray-900 dark:text-white mb-2">No notifications yet</h4>
             <p className="text-gray-400 font-bold italic">When something happens on campus, we'll let you know here.</p>
          </div>
        )}
      </div>

      {/* Preferences Modal */}
      {showPrefsModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-indigo-950/40 backdrop-blur-xl animate-in fade-in duration-300" onClick={() => setShowPrefsModal(false)}></div>
          
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] p-8 sm:p-10 shadow-2xl animate-in zoom-in duration-300 overflow-hidden border border-white/50 dark:border-slate-800">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-lg">
                  <Settings size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Preferences</h3>
                  <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Customize your alerts</p>
                </div>
              </div>
              <button onClick={() => setShowPrefsModal(false)} className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                <X size={28} />
              </button>
            </div>

            <div className="space-y-6">
              {/* Browser Push Toggle */}
              <div className="p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-3xl border border-indigo-100 dark:border-indigo-900/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center">
                    <Globe size={14} className="mr-1.5" /> Device-Level Alerts
                  </span>
                  <button onClick={() => !prefs.browserNotifications ? onRequestPermission() : togglePref('browserNotifications')}>
                    {prefs.browserNotifications ? <ToggleRight className="text-indigo-600" size={36} /> : <ToggleLeft className="text-gray-300" size={36} />}
                  </button>
                </div>
                <p className="text-[11px] text-indigo-800/60 dark:text-indigo-300/60 font-medium">Get notifications even when you're not using the app.</p>
              </div>

              <div className="space-y-5 px-2">
                {[
                  { key: 'listings', label: 'Market Updates', desc: 'Alerts for new business listings' },
                  { key: 'news', label: 'University News', desc: 'Critical campus updates and stories' },
                  { key: 'events', label: 'Event Reminders', desc: 'Never miss a campus pulse moment' },
                  { key: 'admin', label: 'Moderation Alerts', desc: 'Updates on your post statuses' }
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between group">
                    <div className="flex-1">
                      <p className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight">{item.label}</p>
                      <p className="text-[10px] text-gray-400 font-bold">{item.desc}</p>
                    </div>
                    <button onClick={() => togglePref(item.key as any)} className="transition-transform active:scale-90">
                      {prefs[item.key as keyof NotificationPreferences] ? <ToggleRight className="text-indigo-600" size={32} /> : <ToggleLeft className="text-gray-300" size={32} />}
                    </button>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => setShowPrefsModal(false)}
                className="w-full mt-4 bg-gray-900 dark:bg-indigo-600 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-xl hover:opacity-90 transition-all"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Campus Alert Info Card */}
      <div className="bg-indigo-900 rounded-[2.5rem] p-10 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl overflow-hidden relative">
         <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
         <div className="relative z-10 text-center md:text-left">
            <h3 className="text-2xl font-black mb-2">Campus-Wide Alerts</h3>
            <p className="opacity-70 font-medium">Important administrative announcements bypass user preferences for safety and compliance.</p>
         </div>
         <div className="relative z-10 px-8 py-4 bg-white text-indigo-950 rounded-xl font-black text-[10px] uppercase tracking-widest">
           System Active
         </div>
      </div>
    </div>
  );
};

export default Notifications;
