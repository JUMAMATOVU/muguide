
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { User as UserIcon, Send, MessageCircle, X, ShieldCheck, CheckCircle, Trash2, Bell, PlusCircle, Newspaper, Phone, Loader2, Camera, Mail, Clock, Eye, Heart, Star, ArrowRight, Search, ChevronLeft, ChevronRight, AlertCircle, Users, Power, ShieldAlert, Award, Calendar, ExternalLink, Save, GraduationCap, LayoutDashboard, BadgeCheck, Rocket, MapPin, Edit2, Reply, ChevronDown, ChevronUp, Lock, RotateCcw, Image as ImageIcon, Settings } from 'lucide-react';
import Layout from './components/Layout';
import Home from './pages/Home';
import Market from './pages/Market';
import CampusMap from './pages/CampusMap';
import Pulse from './pages/Pulse';
import News from './pages/News';
import Resources from './pages/Resources';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import { User, Business, UserRole, PulseItem, AppNotification, NewsItem, CampusResource, Review, Comment, Activity, Gender, NotificationPreferences } from './types';
import { MOCK_BUSINESSES, MOCK_NEWS, MOCK_PULSE } from './constants';
import BusinessCard from './components/BusinessCard';

const App: React.FC = () => {
  const [activePage, setActivePage] = useState('home');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState<{show: boolean, msg: string}>({show: false, msg: ''});
  const [reviewRating, setReviewRating] = useState(5);
  const [adminTab, setAdminTab] = useState<'moderation' | 'users'>('moderation');
  const [modFilter, setModFilter] = useState<'pending' | 'approved' | 'declined'>('pending');

  // --- Persistence Helper Functions ---
  const getStored = (key: string, fallback: any) => {
    const saved = localStorage.getItem(key);
    try {
      return saved ? JSON.parse(saved) : fallback;
    } catch (e) {
      return fallback;
    }
  };

  const safeStore = (key: string, value: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn(`Storage failed for ${key}. Likely quota exceeded.`, e);
    }
  };

  // --- Theme State ---
  const [darkMode, setDarkMode] = useState<boolean>(() => getStored('compass_dark_mode', false));

  useEffect(() => {
    safeStore('compass_dark_mode', darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Tracking inline interactions for comments
  const [replyingTo, setReplyingTo] = useState<{itemId: string, commentId: string} | null>(null);
  const [editingComment, setEditingComment] = useState<{itemId: string, commentId: string, text: string} | null>(null);

  // --- Core State ---
  const [userRegistry, setUserRegistry] = useState<Record<string, User>>(() => getStored('compass_user_registry', {}));
  const [user, setUser] = useState<User | null>(() => getStored('compass_current_user', null));
  const [businesses, setBusinesses] = useState<Business[]>(() => getStored('compass_businesses', MOCK_BUSINESSES));
  const [reviews, setReviews] = useState<Record<string, Review[]>>(() => getStored('compass_reviews', {}));
  const [favorites, setFavorites] = useState<string[]>(() => getStored('compass_favorites', []));
  const [pulseItems, setPulseItems] = useState<PulseItem[]>(() => getStored('compass_pulse', MOCK_PULSE));
  const [newsItems, setNewsItems] = useState<NewsItem[]>(() => getStored('compass_news', MOCK_NEWS));
  const [notifications, setNotifications] = useState<AppNotification[]>(() => getStored('compass_notifications', []));
  const [comments, setComments] = useState<Record<string, Comment[]>>(() => getStored('compass_comments', {}));
  const [userLikes, setUserLikes] = useState<Record<string, string[]>>(() => getStored('compass_likes', {})); 
  const [activities, setActivities] = useState<Activity[]>(() => getStored('compass_activities', []));
  const [campusResources, setCampusResources] = useState<CampusResource[]>(() => getStored('compass_resources', []));
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>(() => getStored('compass_notif_prefs', {
    listings: true,
    news: true,
    events: true,
    admin: true,
    browserNotifications: false
  }));

  // --- Save Sync ---
  useEffect(() => { safeStore('compass_user_registry', userRegistry); }, [userRegistry]);
  useEffect(() => { safeStore('compass_businesses', businesses); }, [businesses]);
  useEffect(() => { safeStore('compass_reviews', reviews); }, [reviews]);
  useEffect(() => { safeStore('compass_favorites', favorites); }, [favorites]);
  useEffect(() => { safeStore('compass_pulse', pulseItems); }, [pulseItems]);
  useEffect(() => { safeStore('compass_news', newsItems); }, [newsItems]);
  useEffect(() => { safeStore('compass_notifications', notifications); }, [notifications]);
  useEffect(() => { safeStore('compass_comments', comments); }, [comments]);
  useEffect(() => { safeStore('compass_likes', userLikes); }, [userLikes]);
  useEffect(() => { safeStore('compass_activities', activities); }, [activities]);
  useEffect(() => { safeStore('compass_resources', campusResources); }, [campusResources]);
  useEffect(() => { safeStore('compass_notif_prefs', notifPrefs); }, [notifPrefs]);
  
  useEffect(() => {
    if (user) {
      safeStore('compass_current_user', user);
      setUserRegistry(prev => ({ ...prev, [user.email]: user }));
    }
    else localStorage.removeItem('compass_current_user');
  }, [user]);

  // --- Calculated Admin Notifications ---
  const pendingBusinessesCount = useMemo(() => businesses.filter(b => !b.isApproved && !b.isDeclined).length, [businesses]);
  const pendingPulseCount = useMemo(() => pulseItems.filter(p => !p.isApproved && !p.isDeclined).length, [pulseItems]);
  const pendingNewsCount = useMemo(() => newsItems.filter(n => !n.isApproved && !n.isDeclined).length, [newsItems]);
  
  const adminNotificationCount = useMemo(() => {
    if (user?.role !== UserRole.ADMIN) return 0;
    return pendingBusinessesCount + pendingPulseCount + pendingNewsCount;
  }, [user, pendingBusinessesCount, pendingPulseCount, pendingNewsCount]);

  // --- Utility Functions ---
  const formatTimeAgo = (timestamp: number) => {
    const now = Date.now();
    const seconds = Math.floor((now - timestamp) / 1000);
    if (seconds < 60) return 'JUST NOW';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} MIN AGO`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}H AGO`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}D AGO`;
    return new Date(timestamp).toLocaleDateString().toUpperCase();
  };

  // --- Handlers ---
  const trackActivity = (type: Activity['type'], itemType: Activity['itemType'], itemId: string, title: string) => {
    if (!user) return;
    const newActivity: Activity = { id: Date.now().toString(), type, itemType, itemId, title: title || 'Untitled', createdAt: Date.now() };
    setActivities(prev => [newActivity, ...prev].slice(0, 50));
  };

  const addNotification = (title: string, message: string, targetUserId?: string, category?: keyof Omit<NotificationPreferences, 'browserNotifications'>) => {
    if (category && !notifPrefs[category]) return;

    const newNotif: AppNotification = {
      id: Math.random().toString(36).substr(2, 9),
      userId: targetUserId || user?.uid || 'global',
      title, message, isRead: false, createdAt: Date.now()
    };
    setNotifications(prev => [newNotif, ...prev]);

    if (notifPrefs.browserNotifications && "Notification" in window) {
      if (Notification.permission === "granted") {
        new Notification(title, { body: message, icon: '/favicon.ico' });
      }
    }
  };

  const handleMarkNotifRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleMarkAllNotifsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleClearNotifs = () => {
    setNotifications([]);
  };

  const handleDeleteNotif = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const requestBrowserNotifPermission = async () => {
    if (!("Notification" in window)) {
      alert("This browser does not support desktop notification");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setNotifPrefs(prev => ({ ...prev, browserNotifications: true }));
      addNotification("Permissions Granted", "You will now receive campus alerts directly on your device.", user?.uid, 'admin');
    }
  };

  const handleAuthSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = (fd.get('email') as string).toLowerCase();
    const fullName = (fd.get('fullName') as string) || 'User';
    const gender = (fd.get('gender') as Gender) || 'male';

    const existing = userRegistry[email];
    if (existing?.isDeactivated) {
        alert("This account has been deactivated by an administrator.");
        return;
    }

    const isAdmin = email === 'leopoldmatovu9@gmail.com';
    const avatarSeed = gender === 'male' ? `Felix-${fullName}` : `Anita-${fullName}`;
    const avatarUrl = `https://api.dicebear.com/7.x/adventurer/svg?seed=${avatarSeed}`;

    const newUser: User = { 
      uid: existing ? existing.uid : Math.random().toString(36).substr(2, 9), 
      fullName: existing ? existing.fullName : fullName, 
      email, gender,
      role: isAdmin ? UserRole.ADMIN : UserRole.USER, 
      profilePhoto: existing ? existing.profilePhoto : avatarUrl, 
      createdAt: existing ? existing.createdAt : Date.now(),
      isDeactivated: existing?.isDeactivated || false,
      course: existing?.course,
      yearOfCourse: existing?.yearOfCourse
    };

    setUserRegistry(prev => ({ ...prev, [email]: newUser }));
    setUser(newUser);
    setShowAuthModal(false);
    setShowSuccessModal({ show: true, msg: `Welcome back, ${newUser.fullName}!` });
  };

  const handleToggleUserStatus = (email: string) => {
      setUserRegistry(prev => {
          const u = prev[email];
          if (!u) return prev;
          const updated = { ...u, isDeactivated: !u.isDeactivated };
          if (updated.isDeactivated && user?.email === email) setUser(null);
          return { ...prev, [email]: updated };
      });
  };

  const handleLike = (id: string, type: Activity['itemType'], title: string) => {
    if (!user) return setShowAuthModal(true);
    setUserLikes(prev => {
      const current = prev[id] || [];
      const updated = current.includes(user.uid) ? current.filter(uid => uid !== user.uid) : [...current, user.uid];
      if (!current.includes(user.uid)) trackActivity('like', type, id, title);
      return { ...prev, [id]: updated };
    });
  };

  const handleAddReview = (businessId: string, rating: number, comment: string, title: string) => {
    if (!user || !comment.trim()) return;
    
    const currentBusinessReviews = reviews[businessId] || [];
    if (currentBusinessReviews.some(r => r.userId === user.uid)) {
      alert("You have already reviewed this business.");
      return;
    }

    const newReview: Review = { 
      id: Date.now().toString(), 
      businessId, 
      userId: user.uid, 
      userName: user.fullName, 
      userPhoto: user.profilePhoto, 
      rating, 
      comment, 
      createdAt: Date.now() 
    };
    
    const updatedReviews = [...currentBusinessReviews, newReview];
    
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    updatedReviews.forEach(r => {
      const r_int = Math.round(r.rating);
      if (counts[r_int] !== undefined) counts[r_int]++;
    });

    const sumWeighted = (5 * counts[5]) + (4 * counts[4]) + (3 * counts[3]) + (2 * counts[2]) + (1 * counts[1]);
    const totalReviews = updatedReviews.length;
    const newAverage = totalReviews > 0 ? Number((sumWeighted / totalReviews).toFixed(1)) : 0;

    setReviews(prev => ({ ...prev, [businessId]: updatedReviews }));
    setBusinesses(prev => prev.map(b => b.id === businessId ? { ...b, reviewCount: totalReviews, rating: newAverage } : b));
    
    trackActivity('comment', 'business', businessId, title);
  };

  const handleAddComment = (itemId: string, text: string, type: Activity['itemType'], title: string, parentId?: string) => {
    if (!user || !text.trim()) return;
    const comment: Comment = { 
      id: Date.now().toString(), 
      userId: user.uid, 
      userName: user.fullName, 
      userPhoto: user.profilePhoto, 
      text, 
      createdAt: Date.now(),
      parentId 
    };
    setComments(prev => ({ ...prev, [itemId]: [...(prev[itemId] || []), comment] }));
    trackActivity('comment', type, itemId, title);
    setReplyingTo(null);
  };

  const handleEditComment = (itemId: string, commentId: string, newText: string) => {
    if (!newText.trim()) return;
    setComments(prev => ({
      ...prev,
      [itemId]: (prev[itemId] || []).map(c => c.id === commentId ? { ...c, text: newText } : c)
    }));
    setEditingComment(null);
  };

  const handleDeleteComment = (itemId: string, commentId: string) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;
    setComments(prev => {
      const currentComments = prev[itemId] || [];
      const updatedComments = currentComments.filter(c => c.id !== commentId && c.parentId !== commentId);
      return {
        ...prev,
        [itemId]: updatedComments
      };
    });
  };

  const handleSubmission = async (type: 'business' | 'pulse' | 'news', data: any) => {
    if (!user) return setShowAuthModal(true);
    
    setIsSubmitting(true);
    try {
      await new Promise(r => setTimeout(r, 1200)); // Simulate processing
      
      const newPost = { 
        ...data, 
        id: Math.random().toString(36).substr(2, 9), 
        authorId: user.uid, 
        ownerId: user.uid, 
        authorName: user.fullName, 
        ownerName: user.fullName, 
        authorPhoto: user.profilePhoto, 
        ownerPhoto: user.profilePhoto, 
        isApproved: false, 
        isDeclined: false,
        rating: 0, 
        reviewCount: 0, 
        views: 0, 
        viewedBy: [], 
        createdAt: Date.now() 
      };

      if (type === 'business') setBusinesses(prev => [newPost, ...prev]);
      else if (type === 'pulse') setPulseItems(prev => [newPost, ...prev]);
      else if (type === 'news') setNewsItems(prev => [newPost, ...prev]);

      setShowSuccessModal({ show: true, msg: `Your ${type} post has been submitted and is awaiting administrator verification.` });
      addNotification('Post Received', `Your ${type} post is pending review.`, user.uid, 'admin');
      trackActivity('post', type, newPost.id, data.businessName || data.title);
    } catch (err) {
      console.error("Submission failed:", err);
      alert("Submission failed. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModeration = (id: string, type: string, action: 'approve' | 'decline' | 'revert' | 'delete') => {
    const isApprove = action === 'approve';
    const isDecline = action === 'decline';
    const isRevert = action === 'revert';
    const isDelete = action === 'delete';

    if (isDelete && !confirm('Are you sure you want to permanently delete this content?')) return;

    const updateList = (list: any[]) => {
      if (isDelete) return list.filter(item => item.id !== id);
      return list.map(item => {
        if (item.id === id) {
          if (isApprove) return { ...item, isApproved: true, isDeclined: false };
          if (isDecline) return { ...item, isApproved: false, isDeclined: true };
          if (isRevert) return { ...item, isApproved: false, isDeclined: false };
        }
        return item;
      });
    };

    if (type === 'business') setBusinesses(prev => updateList(prev));
    else if (type === 'pulse') setPulseItems(prev => updateList(prev));
    else if (type === 'news') setNewsItems(prev => updateList(prev));

    if (!isDelete) {
      const targetItem = [...businesses, ...pulseItems, ...newsItems].find(i => i.id === id);
      addNotification(
        isApprove ? 'Content Approved' : isDecline ? 'Content Declined' : 'Moderation Updated', 
        `Your ${type} post status has been updated to ${isApprove ? 'published' : isDecline ? 'rejected' : 'pending'}.`,
        targetItem?.ownerId || targetItem?.authorId,
        'admin'
      );
    }
  };

  const handleAddBusinessPhoto = (businessId: string, photo: string) => {
    setBusinesses(prev => prev.map(b => b.id === businessId ? { ...b, images: [...b.images, photo] } : b));
    addNotification('Listing Updated', 'A new photo was added to your business.', user?.uid, 'listings');
  };

  const handleRemoveBusinessPhoto = (businessId: string, photoIndex: number) => {
    setBusinesses(prev => prev.map(b => {
      if (b.id === businessId) {
        const newImages = [...b.images];
        if (newImages.length <= 1) {
          alert("You must have at least one image.");
          return b;
        }
        newImages.splice(photoIndex, 1);
        return { ...b, images: newImages };
      }
      return b;
    }));
  };

  const handleDeleteBusiness = (id: string) => {
    setBusinesses(prev => prev.filter(b => b.id !== id));
    addNotification('Listing Removed', 'Your business listing has been deleted.', user?.uid, 'listings');
  };

  const handleDeleteAccount = () => {
    if (!user) return;
    const uid = user.uid;
    const email = user.email;
    setBusinesses(prev => prev.filter(b => b.ownerId !== uid));
    setNewsItems(prev => prev.filter(n => n.authorId !== uid));
    setPulseItems(prev => prev.filter(p => p.authorId !== uid));
    setActivities(prev => prev.filter(a => !a.itemId)); 
    setUserRegistry(prev => {
        const n = { ...prev };
        delete n[email];
        return n;
    });
    setUser(null);
    setActivePage('home');
    setShowSuccessModal({ show: true, msg: "Account permanently deleted." });
  };

  const incrementNewsViews = (id: string) => {
    setNewsItems(prev => prev.map(n => {
      if (n.id === id) {
        const viewedBy = n.viewedBy || [];
        if (user && viewedBy.includes(user.uid)) return n;
        return { ...n, views: n.views + 1, viewedBy: user ? [...viewedBy, user.uid] : viewedBy };
      }
      return n;
    }));
  };

  const incrementPulseViews = (id: string) => {
    setPulseItems(prev => prev.map(p => {
      if (p.id === id) {
        const viewedBy = p.viewedBy || [];
        if (user && viewedBy.includes(user.uid)) return p;
        return { ...p, views: p.views + 1, viewedBy: user ? [...viewedBy, user.uid] : viewedBy };
      }
      return p;
    }));
  };

  const handleAddToCalendar = (title: string, description: string, dateStr?: string) => {
    if (!dateStr) return;
    const baseUrl = 'https://www.google.com/calendar/render?action=TEMPLATE';
    const url = `${baseUrl}&text=${encodeURIComponent(title)}&details=${encodeURIComponent(description)}&dates=${dateStr}/${dateStr}&location=Campus`;
    window.open(url, '_blank');
  };

  const ImageSlider = ({ images }: { images: string[] }) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [idx, setIdx] = useState(0);
    const scroll = (d: 'l' | 'r') => {
      if (!scrollRef.current) return;
      const amount = scrollRef.current.clientWidth;
      scrollRef.current.scrollBy({ left: d === 'l' ? -amount : amount, behavior: 'smooth' });
    };
    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
      const scrollPos = e.currentTarget.scrollLeft;
      const width = e.currentTarget.clientWidth;
      setIdx(Math.round(scrollPos / width));
    };
    return (
      <div className="relative group/slider overflow-hidden rounded-[2.5rem] shadow-2xl border-4 border-white bg-gray-100">
        <div ref={scrollRef} onScroll={handleScroll} className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide h-[450px]">
          {images.map((img, i) => (
            <div key={i} className="flex-shrink-0 w-full h-full snap-center relative">
              <img src={img} className="w-full h-full object-cover" alt={`Slide ${i}`} />
              <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40"></div>
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button onClick={(e) => { e.stopPropagation(); scroll('l'); }} className={`absolute left-6 top-1/2 -translate-y-1/2 p-4 bg-white/20 backdrop-blur-xl rounded-full text-white hover:bg-white hover:text-indigo-950 transition-all z-10 shadow-xl border border-white/30 active:scale-95 ${idx === 0 ? 'opacity-0 scale-90 pointer-events-none' : 'opacity-100'}`}>
              <ChevronLeft size={28}/>
            </button>
            <button onClick={(e) => { e.stopPropagation(); scroll('r'); }} className={`absolute right-6 top-1/2 -translate-y-1/2 p-4 bg-white/20 backdrop-blur-xl rounded-full text-white hover:bg-white hover:text-indigo-950 transition-all z-10 shadow-xl border border-white/30 active:scale-95 ${idx === images.length - 1 ? 'opacity-0 scale-90 pointer-events-none' : 'opacity-100'}`}>
              <ChevronRight size={28}/>
            </button>
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex space-x-2 bg-black/30 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
              {images.map((_, i) => (
                <div key={i} className={`w-2 h-2 rounded-full transition-all duration-300 ${i === idx ? 'bg-white w-6' : 'bg-white/40'}`}></div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  const renderAdminBadge = (userId: string) => {
    const isUserAdmin = (Object.values(userRegistry) as User[]).find(u => u.uid === userId)?.role === UserRole.ADMIN;
    if (!isUserAdmin) return null;
    return (
      <div className="absolute -top-1 -right-1 bg-amber-400 text-white p-0.5 rounded-full shadow-lg border-2 border-white ring-1 ring-amber-200" title="Administrator">
        <Award size={10} fill="currentColor" />
      </div>
    );
  };

  const CommentSection = ({ itemId, itemTitle, type }: { itemId: string, itemTitle: string, type: Activity['itemType'] }) => {
    const itemComments = comments[itemId] || [];
    const rootComments = itemComments.filter(c => !c.parentId).sort((a, b) => b.createdAt - a.createdAt);
    const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());

    const toggleReplies = (id: string) => {
      setExpandedComments(prev => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    };

    const renderCommentBody = (c: Comment, isReply = false) => {
      const isMyComment = user?.uid === c.userId;
      const isEditing = editingComment?.commentId === c.id;
      const isReplying = replyingTo?.commentId === c.id;

      return (
        <div key={c.id} className={`${isReply ? 'mt-4 border-l-4 border-indigo-100 dark:border-slate-800 pl-4' : 'mb-8'} animate-in slide-in-from-left-2 duration-300`}>
          <div className="flex space-x-4">
            <div className="relative flex-shrink-0">
               <img src={c.userPhoto || `https://api.dicebear.com/7.x/adventurer/svg?seed=${c.userId}`} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
               {renderAdminBadge(c.userId)}
            </div>
            <div className={`flex-1 ${isMyComment ? 'bg-indigo-50 border-indigo-200 dark:bg-slate-800 dark:border-indigo-900' : 'bg-gray-50 border-gray-200 dark:bg-slate-900 dark:border-slate-800'} border p-4 sm:p-5 rounded-3xl relative transition-all shadow-sm group/card`}>
               <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2">
                    <p className="font-black text-sm text-gray-900">{c.userName}</p>
                    {isMyComment && <span className="bg-indigo-600 text-white text-[7px] px-1.5 py-0.5 rounded-md font-black uppercase">You</span>}
                  </div>
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{formatTimeAgo(c.createdAt)}</span>
               </div>
               
               {isEditing ? (
                 <div className="mt-2 space-y-2">
                   <textarea 
                     defaultValue={c.text} 
                     id={`edit-${c.id}`}
                     className="w-full bg-white dark:bg-slate-900 p-3 rounded-xl outline-none font-medium text-sm border border-indigo-200 dark:border-slate-700" 
                   />
                   <div className="flex space-x-2">
                     <button onClick={() => handleEditComment(itemId, c.id, (document.getElementById(`edit-${c.id}`) as HTMLTextAreaElement).value)} className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-[9px] font-black uppercase">Save</button>
                     <button onClick={() => setEditingComment(null)} className="bg-gray-200 dark:bg-slate-700 text-gray-500 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase">Cancel</button>
                   </div>
                 </div>
               ) : (
                 <p className="text-gray-600 dark:text-slate-300 font-medium text-sm leading-relaxed">{c.text}</p>
               )}

               <div className="mt-4 flex items-center space-x-4">
                  {!isReply && (
                    <button 
                      onClick={() => user ? setReplyingTo({ itemId, commentId: c.id }) : setShowAuthModal(true)} 
                      className="flex items-center text-[9px] font-black text-indigo-400 uppercase tracking-widest hover:text-indigo-600 transition-colors"
                    >
                      <Reply size={12} className="mr-1" /> REPLY
                    </button>
                  )}
                  {isMyComment && (
                    <>
                      <button 
                        onClick={() => setEditingComment({ itemId, commentId: c.id, text: c.text })} 
                        className="flex items-center text-[9px] font-black text-gray-400 uppercase tracking-widest hover:text-indigo-600 transition-colors"
                      >
                        <Edit2 size={12} className="mr-1" /> EDIT
                      </button>
                      <button 
                        onClick={() => handleDeleteComment(itemId, c.id)} 
                        className="flex items-center text-[9px] font-black text-red-500 uppercase tracking-widest hover:text-red-700 transition-all"
                      >
                        <Trash2 size={12} className="mr-1" /> DELETE
                      </button>
                    </>
                  )}
               </div>
            </div>
          </div>

          {isReplying && (
            <div className="ml-10 sm:ml-14 mt-4 bg-indigo-50/50 dark:bg-slate-800/20 p-4 rounded-3xl border border-indigo-100 dark:border-slate-800 flex items-center space-x-3 animate-in slide-in-from-top-2">
              <input id={`rep-in-${c.id}`} placeholder={`Reply to ${c.userName}...`} className="flex-1 bg-white dark:bg-slate-900 px-4 py-3 rounded-2xl outline-none font-medium text-xs border-2 border-transparent focus:border-indigo-100" onKeyDown={(e) => e.key === 'Enter' && handleAddComment(itemId, (e.target as HTMLInputElement).value, type, itemTitle, c.id)} />
              <button onClick={() => handleAddComment(itemId, (document.getElementById(`rep-in-${c.id}`) as HTMLInputElement).value, type, itemTitle, c.id)} className="bg-indigo-600 text-white p-2.5 rounded-2xl"><Send size={16}/></button>
              <button onClick={() => setReplyingTo(null)} className="text-gray-400 p-1"><X size={16}/></button>
            </div>
          )}
        </div>
      );
    };

    const renderRootComment = (c: Comment) => {
      const replies = itemComments.filter(r => r.parentId === c.id).sort((a, b) => a.createdAt - b.createdAt);
      const isExpanded = expandedComments.has(c.id);

      return (
        <div key={c.id} className="mb-10">
          {renderCommentBody(c)}
          {replies.length > 0 && (
            <div className="ml-10 sm:ml-14 mt-2">
              <button 
                onClick={() => toggleReplies(c.id)}
                className="flex items-center space-x-2 text-[10px] font-black text-indigo-600 bg-indigo-50 dark:bg-slate-800 px-4 py-2 rounded-full uppercase tracking-widest hover:bg-indigo-100 dark:hover:bg-slate-700 transition-all border border-indigo-100 dark:border-slate-700 shadow-sm"
              >
                {isExpanded ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
                <span>{isExpanded ? 'Hide Replies' : `${replies.length} Replies`}</span>
              </button>
              {isExpanded && (
                <div className="space-y-4 mt-4 animate-in slide-in-from-top-2 duration-300">
                  {replies.map(reply => renderCommentBody(reply, true))}
                </div>
              )}
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="space-y-8 pt-10 border-t border-gray-100 dark:border-slate-800">
        <h3 className="text-2xl font-black text-gray-900 flex items-center">
          <MessageCircle size={24} className="mr-3 text-indigo-600" />
          Campus Buzz ({itemComments.length})
        </h3>
        <div className="space-y-2">
          {rootComments.length > 0 ? rootComments.map(c => renderRootComment(c)) : (
            <div className="text-center py-16 bg-gray-50 dark:bg-slate-900/40 rounded-[3rem] border-4 border-dashed border-gray-100 dark:border-slate-800">
               <MessageCircle size={40} className="mx-auto text-gray-200 mb-4" />
               <p className="text-gray-400 font-black italic text-sm">Silence in the halls. Be the first to speak!</p>
            </div>
          )}
        </div>
        <div className="mt-12 sticky bottom-6 z-10">
          {user ? (
            <div className="flex items-center space-x-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-3 rounded-[2.5rem] border border-gray-100 dark:border-slate-800 shadow-2xl ring-1 ring-black/5">
               <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border-2 border-white shadow-sm">
                  <img src={user.profilePhoto || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.uid}`} className="w-full h-full object-cover" />
               </div>
               <input id={`com-in-${itemId}`} placeholder="Join the conversation..." className="flex-1 bg-gray-50/50 dark:bg-slate-800 px-6 py-4 rounded-[2rem] outline-none font-bold text-sm focus:bg-white dark:focus:bg-slate-800 transition-all border-2 border-transparent focus:border-indigo-100" 
                 onKeyDown={(e) => {
                   if (e.key === 'Enter') {
                     const val = (e.target as HTMLInputElement).value;
                     if (val.trim()) { handleAddComment(itemId, val, type, itemTitle); (e.target as HTMLInputElement).value = ''; }
                   }
                 }} 
               />
               <button onClick={() => {
                 const input = document.getElementById(`com-in-${itemId}`) as HTMLInputElement;
                 if (input.value.trim()) { handleAddComment(itemId, input.value, type, itemTitle); input.value = ''; }
               }} className="bg-indigo-600 text-white p-4 rounded-full shadow-xl hover:bg-indigo-700 transition-all active:scale-95 group">
                 <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
               </button>
            </div>
          ) : (
            <button onClick={() => setShowAuthModal(true)} className="w-full py-5 bg-gray-900 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-2xl hover:bg-black transition-all">Sign in to join the discussion</button>
          )}
        </div>
      </div>
    );
  };

  const renderPage = () => {
    if (activePage === 'market-detail' && selectedItemId) {
      const b = businesses.find(bus => bus.id === selectedItemId);
      if (!b) return null;
      const bReviews = reviews[b.id] || [];
      const userReview = user ? bReviews.find(r => r.userId === user.uid) : null;

      const starCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      bReviews.forEach(r => {
        const r_int = Math.round(r.rating);
        if (starCounts[r_int] !== undefined) starCounts[r_int]++;
      });

      return (
        <div className="max-w-4xl mx-auto py-6 animate-in fade-in duration-500">
          <button onClick={() => setActivePage('market')} className="mb-6 text-indigo-600 font-black flex items-center hover:translate-x-[-4px] transition-transform text-xs uppercase tracking-widest">← Back to Market</button>
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 md:p-12 border border-gray-100 dark:border-slate-800 shadow-sm">
            <ImageSlider images={b.images} />
            <div className="mt-10">
              <div className="flex justify-between items-start mb-6">
                <div>
                   <h1 className="text-4xl font-black text-gray-900">{b.businessName}</h1>
                   <div className="flex items-center space-x-2 mt-2">
                      <div className="flex text-yellow-500">{Array.from({length: 5}).map((_, i) => <Star key={i} size={16} className={i < Math.round(b.rating) ? 'fill-current' : 'text-gray-200'}/>)}</div>
                      <span className="text-sm font-black text-gray-400">({b.reviewCount} Reviews • {b.rating} Rating)</span>
                   </div>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => {
                    if (!user) { setShowAuthModal(true); return; }
                    const currentFavs = [...favorites];
                    if (currentFavs.includes(b.id)) { setFavorites(currentFavs.filter(id => id !== b.id)); } else { setFavorites([...currentFavs, b.id]); }
                    handleLike(b.id, 'business', b.businessName);
                  }} className={`p-4 rounded-2xl ${favorites.includes(b.id) ? 'bg-pink-600 text-white shadow-lg' : 'bg-gray-50 dark:bg-slate-800 text-gray-400'}`}>
                    <Heart size={20} fill={favorites.includes(b.id) ? 'currentColor' : 'none'}/>
                  </button>
                </div>
              </div>
              <p className="text-xl text-gray-600 leading-relaxed mb-10">{b.description}</p>
              
              <div className="border-t dark:border-slate-800 pt-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-10 mb-10">
                  <div className="flex flex-col items-center justify-center p-8 bg-indigo-50/50 dark:bg-slate-800/60 rounded-[2rem] border border-indigo-100/50 dark:border-indigo-900 text-center md:min-w-[200px]">
                    <p className="text-6xl font-black text-indigo-600 leading-none mb-2">{b.rating}</p>
                    <div className="flex text-indigo-600 mb-2">{Array.from({length: 5}).map((_, i) => <Star key={i} size={16} className={i < Math.round(b.rating) ? 'fill-current' : 'text-gray-200'}/>)}</div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{b.reviewCount} Community Reviews</p>
                  </div>
                  
                  <div className="flex-1 space-y-3">
                    {[5,4,3,2,1].map(num => (
                      <div key={num} className="flex items-center space-x-4">
                        <span className="text-xs font-black text-gray-400 min-w-[20px]">{num}★</span>
                        <div className="flex-1 h-3 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                           <div 
                             className="h-full bg-indigo-500 transition-all duration-1000" 
                             style={{ width: `${b.reviewCount > 0 ? (starCounts[num] / b.reviewCount) * 100 : 0}%` }}
                           ></div>
                        </div>
                        <span className="text-xs font-black text-gray-900 min-w-[30px]">{starCounts[num]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <h3 className="text-2xl font-black mb-6">Recent Feedbacks</h3>
                <div className="space-y-6 mb-10">
                  {bReviews.length > 0 ? bReviews.map(r => (
                    <div key={r.id} className={`p-6 rounded-2xl ${user && r.userId === user.uid ? 'bg-indigo-50 border-2 border-indigo-200 dark:bg-slate-800 dark:border-indigo-900 shadow-sm' : 'bg-gray-50 dark:bg-slate-900'}`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            <img src={r.userPhoto || `https://api.dicebear.com/7.x/adventurer/svg?seed=${r.userId}`} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
                            {renderAdminBadge(r.userId)}
                          </div>
                          <div>
                             <p className="font-black text-sm text-gray-900">{r.userName} {user && r.userId === user.uid && <span className="text-[8px] font-black bg-indigo-600 text-white px-2 py-0.5 rounded ml-2 uppercase">You</span>}</p>
                             <div className="flex text-yellow-500">{Array.from({length: 5}).map((_, i) => <Star key={i} size={10} className={i < r.rating ? 'fill-current' : 'text-gray-200'}/>)}</div>
                          </div>
                        </div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{formatTimeAgo(r.createdAt)}</span>
                      </div>
                      <p className="text-gray-600 dark:text-slate-300 font-medium">{r.comment}</p>
                    </div>
                  )) : <div className="py-16 text-center bg-gray-50/50 dark:bg-slate-900/40 border-2 border-dashed border-gray-100 dark:border-slate-800 rounded-[2rem]">
                    <MessageCircle size={32} className="mx-auto text-gray-200 mb-3" />
                    <p className="text-gray-400 font-black italic">No reviews yet. Share your experience!</p>
                  </div>}
                </div>
                
                {user ? (
                  userReview ? (
                    <div className="bg-green-50 dark:bg-green-900/20 p-8 rounded-[2rem] border-2 border-green-100/50 dark:border-green-800/40 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 text-center sm:text-left">
                      <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center text-green-500 shadow-sm border border-green-50">
                        <CheckCircle size={32} />
                      </div>
                      <div>
                        <p className="text-green-900 font-black text-xl mb-1">Feedback Recorded</p>
                        <p className="text-green-700/70 text-sm font-medium">You have already shared your review for this listing. Students can only add one review per business.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-indigo-50 dark:bg-slate-800/40 p-8 rounded-[2.5rem] border border-indigo-100/50 dark:border-slate-700">
                      <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-6">Rate your experience</p>
                      <div className="flex space-x-3 mb-8">
                        {[1,2,3,4,5].map(s => (
                          <button key={s} onClick={() => setReviewRating(s)} className="hover:scale-110 transition-transform focus:outline-none">
                            <Star size={40} className={s <= reviewRating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-200'}/>
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-col sm:flex-row gap-4">
                        <input 
                          id={`r-in-${b.id}`} 
                          placeholder="Tell the campus about this business..." 
                          className="flex-1 p-5 rounded-2xl outline-none bg-white dark:bg-slate-900 font-bold text-gray-900 border border-transparent focus:border-indigo-200 transition-all shadow-sm" 
                        />
                        <button 
                          onClick={() => { 
                            const i = document.getElementById(`r-in-${b.id}`) as HTMLInputElement; 
                            handleAddReview(b.id, reviewRating, i.value, b.businessName); 
                            i.value = ''; 
                          }} 
                          className="bg-indigo-600 text-white px-8 py-5 rounded-2xl shadow-xl hover:bg-indigo-700 transition-all font-black uppercase tracking-widest text-xs flex items-center justify-center"
                        >
                          <Send size={18} className="mr-2" /> Publish
                        </button>
                      </div>
                    </div>
                  )
                ) : <button onClick={() => setShowAuthModal(true)} className="w-full py-6 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl hover:bg-black transition-all">Log in to add your feedback</button>}
              </div>
            </div>
          </div>
        </div>
      );
    }
    if (activePage === 'news-detail' && selectedItemId) {
      const n = newsItems.find(item => item.id === selectedItemId);
      if (!n) return null;
      const nLikes = userLikes[n.id] || [];
      const hasLiked = user && nLikes.includes(user.uid);
      return (
        <div className="max-w-3xl mx-auto py-6 space-y-8 animate-in fade-in duration-500">
           <button onClick={() => setActivePage('news')} className="text-indigo-600 font-black flex items-center hover:translate-x-[-4px] transition-transform text-xs uppercase tracking-widest">← Back to News</button>
           <article className="bg-white dark:bg-slate-900 rounded-[2.5rem] overflow-hidden border border-gray-100 dark:border-slate-800 shadow-sm pb-12">
              <div className="h-64 sm:h-96 relative overflow-hidden">
                <img src={n.images[0]} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-10 left-10"><span className="bg-indigo-600 text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest mb-4 inline-block">Campus News</span><h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">{n.title}</h1></div>
              </div>
              <div className="px-8 sm:px-12 py-10">
                <div className="flex items-center justify-between mb-8 pb-8 border-b border-gray-50 dark:border-slate-800">
                   <div className="flex items-center space-x-4"><img src={n.authorPhoto || `https://api.dicebear.com/7.x/adventurer/svg?seed=${n.authorName}`} className="w-12 h-12 rounded-full border-2 border-white shadow-sm" /><div><p className="font-black text-gray-900">{n.authorName}</p><p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{new Date(n.createdAt).toLocaleDateString()}</p></div></div>
                   <div className="flex items-center space-x-6 text-gray-400 font-black text-xs"><span className="flex items-center"><Eye size={18} className="mr-2" /> {n.views} Views</span><button onClick={() => handleLike(n.id, 'news', n.title)} className={`flex items-center transition-colors ${hasLiked ? 'text-pink-600' : 'hover:text-pink-500'}`}><Heart size={18} fill={hasLiked ? "currentColor" : "none"} className="mr-2" /> {nLikes.length} Reacts</button></div>
                </div>
                <div className="prose prose-indigo dark:prose-invert max-w-none mb-12"><p className="text-lg text-gray-600 dark:text-slate-300 leading-loose whitespace-pre-wrap">{n.content}</p></div>
                <div className="pt-10 border-t border-gray-100 dark:border-slate-800">
                  <CommentSection itemId={n.id} itemTitle={n.title} type="news" />
                </div>
              </div>
           </article>
        </div>
      );
    }
    if (activePage === 'pulse-detail' && selectedItemId) {
      const p = pulseItems.find(item => item.id === selectedItemId);
      if (!p) return null;
      const pLikes = userLikes[p.id] || [];
      const hasLiked = user && pLikes.includes(user.uid);
      return (
        <div className="max-w-3xl mx-auto py-6 space-y-8 animate-in fade-in duration-500">
           <button onClick={() => setActivePage('pulse')} className="text-indigo-600 font-black flex items-center hover:translate-x-[-4px] transition-transform text-xs uppercase tracking-widest">← Back to Pulse</button>
           <article className="bg-white dark:bg-slate-900 rounded-[2.5rem] overflow-hidden border border-gray-100 dark:border-slate-800 shadow-sm pb-12">
              <div className="h-64 sm:h-96 relative overflow-hidden">
                <img src={p.images[0]} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-10 left-10 pr-10"><span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest mb-4 inline-block ${p.type === 'event' ? 'bg-indigo-600 text-white' : 'bg-pink-600 text-white'}`}>{p.type === 'event' ? 'Campus Event' : 'Campus Moment'}</span><h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">{p.title}</h1></div>
              </div>
              <div className="px-8 sm:px-12 py-10">
                <div className="flex items-center justify-between mb-8 pb-8 border-b border-gray-50 dark:border-slate-800">
                   <div className="flex items-center space-x-4"><img src={p.authorPhoto || `https://api.dicebear.com/7.x/adventurer/svg?seed=${p.authorName}`} className="w-12 h-12 rounded-full border-2 border-white shadow-sm" /><div><p className="font-black text-gray-900">{p.authorName}</p><p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{new Date(p.createdAt).toLocaleDateString()}</p></div></div>
                   <div className="flex items-center space-x-6 text-gray-400 font-black text-xs"><span className="flex items-center"><Eye size={18} className="mr-2" /> {p.views} Views</span><button onClick={() => handleLike(p.id, 'pulse', p.title)} className={`flex items-center transition-colors ${hasLiked ? 'text-pink-600' : 'hover:text-pink-500'}`}><Heart size={18} fill={hasLiked ? "currentColor" : "none"} className="mr-2" /> {pLikes.length} Reacts</button></div>
                </div>
                <div className="mb-12">
                   {p.type === 'event' && p.eventDate && (
                     <div className="bg-indigo-50 dark:bg-slate-800 p-6 rounded-3xl border border-indigo-100 dark:border-slate-700 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 animate-in slide-in-from-top-4 duration-500">
                        <div className="flex items-center space-x-6"><div className="bg-white dark:bg-slate-900 p-3 rounded-2xl shadow-sm text-center min-w-[80px]"><div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">{new Date(p.eventDate.substring(0,4)+'-'+p.eventDate.substring(4,6)+'-'+p.eventDate.substring(6,8)).toLocaleDateString('en-US', {month: 'short'})}</div><div className="text-2xl font-black text-gray-900">{p.eventDate.substring(6,8)}</div></div><div><div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1 flex items-center"><Calendar size={12} className="mr-2"/> Scheduled Time</div><div className="text-gray-700 dark:text-slate-300 font-black text-lg">{new Date(p.eventDate.substring(0,4)+'-'+p.eventDate.substring(4,6)+'-'+p.eventDate.substring(6,8)).toLocaleDateString('en-US', { weekday: 'long' })}</div></div></div>
                        <button onClick={() => handleAddToCalendar(p.title, p.description, p.eventDate)} className="bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-slate-700 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all shadow-sm flex items-center justify-center space-x-2"><PlusCircle size={16} /><span>Add to Calendar</span></button>
                     </div>
                   )}
                   <p className="text-lg text-gray-600 dark:text-slate-300 leading-loose whitespace-pre-wrap">{p.description}</p>
                </div>
                <div className="pt-10 border-t border-gray-100 dark:border-slate-800">
                  <CommentSection itemId={p.id} itemTitle={p.title} type="pulse" />
                </div>
              </div>
           </article>
        </div>
      );
    }
    switch (activePage) {
      case 'home': return <Home onNavigate={setActivePage} businesses={businesses.filter(b => b.isApproved)} pulseItems={pulseItems.filter(p => p.isApproved)} newsItems={newsItems.filter(n => n.isApproved)} likes={userLikes} comments={comments} />;
      case 'market': return <Market businesses={businesses.filter(b => b.isApproved)} favorites={favorites} likes={userLikes} reviews={reviews} onToggleFavorite={(id) => { if(!user) setShowAuthModal(true); else setFavorites(p => p.includes(id) ? p.filter(fid => fid !== id) : [...p, id]); }} onAddBusiness={(b) => handleSubmission('business', b)} isSubmitting={isSubmitting} user={user} userRegistry={userRegistry} onAuthRequired={() => setShowAuthModal(true)} onChatClick={(b) => {}} onView={(id) => { setSelectedItemId(id); setActivePage('market-detail'); }} />;
      case 'map': return <CampusMap />;
      case 'news': return <News newsItems={newsItems.filter(n => n.isApproved)} onAddNews={(n) => handleSubmission('news', n)} isSubmitting={isSubmitting} likes={userLikes} comments={comments} onLike={(id) => handleLike(id, 'news', newsItems.find(n => n.id === id)?.title || '')} onAddComment={(id, text) => handleAddComment(id, text, 'news', newsItems.find(n => n.id === id)?.title || '')} onView={(id) => { setSelectedItemId(id); incrementNewsViews(id); setActivePage('news-detail'); }} user={user} onAuthRequired={() => setShowAuthModal(true)} />;
      case 'pulse': return <Pulse pulseItems={pulseItems.filter(p => p.isApproved)} onAddPulse={(p) => handleSubmission('pulse', p)} isSubmitting={isSubmitting} likes={userLikes} comments={comments} onLike={(id) => handleLike(id, 'pulse', pulseItems.find(p => p.id === id)?.title || '')} onAddComment={(id, text) => handleAddComment(id, text, 'pulse', pulseItems.find(p => p.id === id)?.title || '')} onView={(id) => { setSelectedItemId(id); incrementPulseViews(id); setActivePage('pulse-detail'); }} user={user} onAuthRequired={() => setShowAuthModal(true)} onAddToCalendar={handleAddToCalendar} />;
      case 'resources': return <Resources resources={campusResources} onAddResource={(r) => setCampusResources(prev => [{ ...r, id: Date.now().toString(), createdAt: Date.now() }, ...prev])} user={user} />;
      case 'notifications': return <Notifications notifications={notifications.filter(n => n.userId === 'global' || (user && n.userId === user.uid))} onMarkAsRead={handleMarkNotifRead} onMarkAllAsRead={handleMarkAllNotifsRead} onClearAll={handleClearNotifs} onDelete={handleDeleteNotif} prefs={notifPrefs} onUpdatePrefs={setNotifPrefs} onRequestPermission={requestBrowserNotifPermission} />;
      case 'profile':
        if (!user) return null;
        return <Profile user={user} onUpdateProfile={(d) => { setUser(p => p ? {...p, ...d} : null); }} myBusinesses={businesses.filter(b => b.ownerId === user.uid)} favoriteBusinesses={businesses.filter(b => favorites.includes(b.id))} myNews={newsItems.filter(n => n.authorId === user.uid)} myPulse={pulseItems.filter(p => p.authorId === user.uid)} activities={activities} onLogout={() => { setUser(null); setActivePage('home'); }} onDeleteAccount={handleDeleteAccount} onDeleteBusiness={handleDeleteBusiness} onNavigateItem={(p, id) => { setSelectedItemId(id); setActivePage(p); }} onAddBusinessPhoto={handleAddBusinessPhoto} onRemoveBusinessPhoto={handleRemoveBusinessPhoto} onNavigate={setActivePage} />;
      case 'admin':
        if (!user || user.role !== UserRole.ADMIN) return <Home onNavigate={setActivePage} businesses={[]} pulseItems={[]} newsItems={[]} likes={{}} comments={{}} />;
        
        // Comprehensive lists for moderation
        const modItems = [
          ...businesses.map(b => ({ ...b, type: 'business' })),
          ...pulseItems.map(p => ({ ...p, type: 'pulse' })),
          ...newsItems.map(n => ({ ...n, type: 'news' }))
        ];

        const filteredModItems = modItems.filter(item => {
          if (modFilter === 'pending') return !item.isApproved && !item.isDeclined;
          if (modFilter === 'approved') return item.isApproved;
          if (modFilter === 'declined') return item.isDeclined;
          return false;
        }).sort((a, b) => b.createdAt - a.createdAt);

        const usersList = Object.values(userRegistry);

        return (
          <div className="space-y-12 animate-in fade-in duration-500">
             <div className="bg-indigo-950 rounded-[2.5rem] p-12 text-white shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div>
                  <h2 className="text-4xl font-black flex items-center tracking-tight"><ShieldCheck className="mr-4 text-indigo-400" size={36} /> Administration Portal</h2>
                  <p className="opacity-70 mt-2 font-medium text-lg">Manage campus content and student accounts</p>
                </div>
                <div className="flex bg-white/10 p-1.5 rounded-2xl">
                  <button onClick={() => setAdminTab('moderation')} className={`relative px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${adminTab === 'moderation' ? 'bg-white text-indigo-950 shadow-lg' : 'text-indigo-200 hover:text-white'}`}>
                    Moderation
                    {adminNotificationCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white w-5 h-5 flex items-center justify-center rounded-full border-2 border-indigo-950 text-[8px] animate-bounce">
                        {adminNotificationCount}
                      </span>
                    )}
                  </button>
                  <button onClick={() => setAdminTab('users')} className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${adminTab === 'users' ? 'bg-white text-indigo-950 shadow-lg' : 'text-indigo-200 hover:text-white'}`}>Users</button>
                </div>
             </div>

             {adminTab === 'moderation' ? (
                <div className="space-y-8">
                  {/* Moderation Filter Tabs */}
                  <div className="flex items-center space-x-4 border-b border-gray-100 dark:border-slate-800 pb-4">
                    {[
                      { id: 'pending', label: 'Pending Queue', color: 'indigo' },
                      { id: 'approved', label: 'Published', color: 'green' },
                      { id: 'declined', label: 'Rejected', color: 'red' }
                    ].map(tab => (
                      <button 
                        key={tab.id}
                        onClick={() => setModFilter(tab.id as any)}
                        className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${modFilter === tab.id ? `bg-${tab.color}-600 text-white shadow-lg` : 'text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                      >
                        {tab.label}
                        <span className="ml-2 opacity-60">
                          ({modItems.filter(i => tab.id === 'pending' ? (!i.isApproved && !i.isDeclined) : tab.id === 'approved' ? i.isApproved : i.isDeclined).length})
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                    {filteredModItems.map((item: any) => (
                      <div key={item.id} className={`bg-white dark:bg-slate-900 rounded-[2rem] border overflow-hidden shadow-sm flex flex-col md:flex-row group transition-all hover:shadow-xl ${modFilter === 'approved' ? 'border-green-100 dark:border-green-900/30' : modFilter === 'declined' ? 'border-red-100 dark:border-red-900/30' : 'border-gray-100 dark:border-slate-800'}`}>
                        {/* Image Preview Area */}
                        <div className="w-full md:w-72 h-64 md:h-auto relative bg-gray-100 dark:bg-slate-800 overflow-hidden">
                           {item.images && item.images[0] ? (
                             <img src={item.images[0]} className="w-full h-full object-cover" alt="Moderation preview" />
                           ) : (
                             <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
                               <ImageIcon size={48} />
                               <p className="text-[10px] font-black uppercase mt-2">No Image</p>
                             </div>
                           )}
                           <div className="absolute top-4 left-4 bg-indigo-600 text-white text-[8px] font-black uppercase px-2 py-1 rounded shadow-lg">
                             {item.type}
                           </div>
                        </div>

                        {/* Content Area */}
                        <div className="flex-1 p-8 flex flex-col">
                           <div className="flex justify-between items-start mb-4">
                             <div>
                               <h3 className="text-2xl font-black text-gray-900 leading-tight mb-2">
                                 {item.businessName || item.title}
                               </h3>
                               <div className="flex items-center space-x-4">
                                 <div className="flex items-center space-x-2">
                                   <img src={item.ownerPhoto || item.authorPhoto || `https://api.dicebear.com/7.x/adventurer/svg?seed=${item.ownerId || item.authorId}`} className="w-6 h-6 rounded-full border" />
                                   <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.ownerName || item.authorName}</span>
                                 </div>
                                 <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest flex items-center">
                                   <Clock size={12} className="mr-1" /> {new Date(item.createdAt).toLocaleString()}
                                 </span>
                               </div>
                             </div>
                             {modFilter !== 'pending' && (
                               <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full ${modFilter === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                 {modFilter === 'approved' ? 'Published' : 'Rejected'}
                               </span>
                             )}
                           </div>

                           <div className="flex-1">
                             <p className="text-gray-500 dark:text-slate-400 text-sm leading-relaxed mb-6 line-clamp-4">
                               {item.description || item.content}
                             </p>
                             {item.category && (
                               <div className="inline-flex items-center bg-gray-50 dark:bg-slate-800 px-3 py-1 rounded-lg text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">
                                 <BadgeCheck size={12} className="mr-1.5" /> Category: {item.category}
                               </div>
                             )}
                           </div>

                           <div className="mt-auto pt-6 border-t border-gray-50 dark:border-slate-800 flex items-center justify-between">
                              <div className="flex space-x-3">
                                {modFilter === 'pending' && (
                                  <>
                                    <button 
                                      onClick={() => handleModeration(item.id, item.type, 'approve')}
                                      className="bg-green-600 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-green-700 transition-all shadow-lg shadow-green-100 dark:shadow-none flex items-center"
                                    >
                                      <CheckCircle size={14} className="mr-2" /> Approve
                                    </button>
                                    <button 
                                      onClick={() => handleModeration(item.id, item.type, 'decline')}
                                      className="bg-red-50 text-red-600 px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all flex items-center"
                                    >
                                      <ShieldAlert size={14} className="mr-2" /> Decline
                                    </button>
                                  </>
                                )}
                                {modFilter !== 'pending' && (
                                  <button 
                                    onClick={() => handleModeration(item.id, item.type, 'revert')}
                                    className="bg-indigo-50 text-indigo-600 px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all flex items-center"
                                  >
                                    <RotateCcw size={14} className="mr-2" /> Revert to Pending
                                  </button>
                                )}
                              </div>
                              <button 
                                onClick={() => handleModeration(item.id, item.type, 'delete')}
                                className="p-3 text-gray-300 hover:text-red-600 dark:hover:text-red-400 transition-colors" 
                                title="Permanently Delete"
                              >
                                <Trash2 size={20} />
                              </button>
                           </div>
                        </div>
                      </div>
                    ))}

                    {filteredModItems.length === 0 && (
                      <div className="py-32 text-center bg-gray-50 dark:bg-slate-900/40 rounded-[3rem] border-4 border-dashed border-gray-100 dark:border-slate-800">
                         <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                            <CheckCircle size={40} className="text-green-500/40" />
                         </div>
                         <h4 className="text-xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-widest">Clear Queue</h4>
                         <p className="text-gray-400 font-bold italic">No items found in the {modFilter} filter.</p>
                      </div>
                    )}
                  </div>
                </div>
             ) : (
                <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
                   <div className="overflow-x-auto">
                      <table className="w-full text-left">
                         <thead><tr className="bg-gray-50 dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700"><th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Student Identity</th><th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Role</th><th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Joined</th><th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Account Status</th><th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th></tr></thead>
                         <tbody className="divide-y divide-gray-50 dark:divide-slate-800">
                            {usersList.map((usr: User) => (
                               <tr key={usr.email} className={`hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-all ${usr.isDeactivated ? 'opacity-50' : ''}`}><td className="px-8 py-6"><div className="flex items-center space-x-4"><div className="w-12 h-12 rounded-2xl overflow-hidden bg-indigo-50 dark:bg-slate-800 flex-shrink-0 border-2 border-white dark:border-slate-700 shadow-sm"><img src={usr.profilePhoto || `https://api.dicebear.com/7.x/adventurer/svg?seed=${usr.uid}`} className="w-full h-full object-cover" /></div><div><p className="font-black text-gray-900">{usr.fullName}</p><p className="text-xs text-gray-400 font-medium">{usr.email}</p></div></div></td><td className="px-8 py-6"><span className={`text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-widest ${usr.role === UserRole.ADMIN ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-500'}`}>{usr.role}</span></td><td className="px-8 py-6 text-sm text-gray-400 font-bold">{new Date(usr.createdAt).toLocaleDateString()}</td><td className="px-8 py-6"><div className="flex items-center"><div className={`w-2 h-2 rounded-full mr-2 ${usr.isDeactivated ? 'bg-red-500' : 'bg-green-500'}`}></div><span className={`text-[10px] font-black uppercase tracking-widest ${usr.isDeactivated ? 'text-red-600' : 'text-green-600'}`}>{usr.isDeactivated ? 'Deactivated' : 'Active'}</span></div></td><td className="px-8 py-6 text-right"><button onClick={() => handleToggleUserStatus(usr.email)} className={`p-3 rounded-xl transition-all ${usr.isDeactivated ? 'bg-green-50 dark:bg-green-900/30 text-green-600 hover:bg-green-600 hover:text-white' : 'bg-red-50 dark:bg-red-900/30 text-red-600 hover:bg-red-600 hover:text-white'}`} title={usr.isDeactivated ? "Activate Account" : "Deactivate Account"}><Power size={18} /></button></td></tr>
                            ))}
                         </tbody>
                      </table>
                   </div>
                </div>
             )}
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="antialiased text-gray-900 selection:bg-indigo-100 overflow-x-hidden">
      <Layout 
        activePage={activePage} 
        setActivePage={setActivePage} 
        searchQuery={globalSearch} 
        onSearchChange={setGlobalSearch} 
        user={user} 
        onLoginClick={() => setShowAuthModal(true)} 
        notificationCount={notifications.filter(n => !n.isRead && (n.userId === 'global' || (user && n.userId === user.uid))).length}
        adminNotificationCount={adminNotificationCount}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
      >
        {renderPage()}
      </Layout>

      {showAuthModal && (
        <div className="fixed inset-0 z-[170] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-indigo-950/40 backdrop-blur-xl" onClick={() => setShowAuthModal(false)}></div>
          
          <div className="relative bg-white dark:bg-slate-900 w-full max-md rounded-[2.5rem] p-8 sm:p-12 shadow-2xl animate-in zoom-in duration-300 overflow-hidden border border-white/50 dark:border-slate-800">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 dark:bg-indigo-900/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            
            <div className="relative z-10">
              <div className="text-center mb-10">
                <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-100 dark:shadow-none rotate-3">
                  <CompassIcon size={32} className="text-white" />
                </div>
                <h3 className="text-3xl font-black text-gray-900 tracking-tight">
                  {authMode === 'login' ? 'Welcome Back!' : 'Join the Campus'}
                </h3>
                <p className="text-gray-400 font-medium mt-2 text-sm">
                  {authMode === 'login' ? 'Your campus companion is ready.' : 'Create an account to start exploring.'}
                </p>
              </div>

              <div className="flex bg-gray-50 dark:bg-slate-800 p-1.5 rounded-2xl mb-8 relative">
                <div className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white dark:bg-slate-700 rounded-xl shadow-md transition-transform duration-500 ease-out ${authMode === 'signup' ? 'translate-x-full' : 'translate-x-0'}`}></div>
                <button 
                  onClick={() => setAuthMode('login')} 
                  className={`flex-1 py-3.5 rounded-xl text-xs font-black transition-all relative z-10 ${authMode === 'login' ? 'text-indigo-600' : 'text-gray-400'}`}
                >
                  SIGN IN
                </button>
                <button 
                  onClick={() => setAuthMode('signup')} 
                  className={`flex-1 py-3.5 rounded-xl text-xs font-black transition-all relative z-10 ${authMode === 'signup' ? 'text-indigo-600' : 'text-gray-400'}`}
                >
                  SIGN UP
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authMode === 'signup' && (
                  <div className="relative group">
                    <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-500 transition-colors" size={18} />
                    <input name="fullName" placeholder="Full Name" required className="w-full pl-14 pr-6 py-4 bg-gray-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-100 focus:bg-white dark:focus:bg-slate-700 rounded-2xl outline-none font-bold text-sm transition-all" />
                  </div>
                )}
                
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-500 transition-colors" size={18} />
                  <input name="email" type="email" placeholder="Email Address" required className="w-full pl-14 pr-6 py-4 bg-gray-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-100 focus:bg-white dark:focus:bg-slate-700 rounded-2xl outline-none font-bold text-sm transition-all" />
                </div>

                <div className="relative group">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-500 transition-colors" size={18} />
                  <input name="password" type="password" placeholder="Password" required className="w-full pl-14 pr-6 py-4 bg-gray-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-100 focus:bg-white dark:focus:bg-slate-700 rounded-2xl outline-none font-bold text-sm transition-all" />
                </div>

                {authMode === 'signup' && (
                  <div className="pt-2">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 ml-1">Choose your Avatar Identity</p>
                    <div className="flex space-x-3">
                      <label className="flex-1 cursor-pointer group">
                        <input type="radio" name="gender" value="male" className="hidden peer" defaultChecked />
                        <div className="flex flex-col items-center p-3 rounded-2xl border-2 border-gray-100 dark:border-slate-800 group-hover:border-indigo-100 peer-checked:border-indigo-600 peer-checked:bg-indigo-50/50 dark:peer-checked:bg-indigo-900/20 transition-all">
                          <span className="text-[10px] font-black uppercase text-gray-400 group-hover:text-indigo-600 peer-checked:text-indigo-600">Male</span>
                        </div>
                      </label>
                      <label className="flex-1 cursor-pointer group">
                        <input type="radio" name="gender" value="female" className="hidden peer" />
                        <div className="flex flex-col items-center p-3 rounded-2xl border-2 border-gray-100 dark:border-slate-800 group-hover:border-indigo-100 peer-checked:border-indigo-600 peer-checked:bg-indigo-50/50 dark:peer-checked:bg-indigo-900/20 transition-all">
                          <span className="text-[10px] font-black uppercase text-gray-400 group-hover:text-indigo-600 peer-checked:text-indigo-600">Female</span>
                        </div>
                      </label>
                    </div>
                  </div>
                )}

                <button 
                  type="submit" 
                  className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs mt-6 shadow-xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 hover:-translate-y-1 active:translate-y-0.5 transition-all"
                >
                  {authMode === 'login' ? 'Enter Compass' : 'Join Now'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {showSuccessModal.show && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-indigo-950/60 backdrop-blur-md" onClick={() => setShowSuccessModal({show: false, msg: ''})}></div>
          <div className="relative bg-white dark:bg-slate-900 p-10 sm:p-12 rounded-[3rem] text-center animate-in zoom-in max-w-xs w-full shadow-2xl">
            <div className="w-24 h-24 bg-green-50 dark:bg-green-900/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner border-4 border-white dark:border-slate-800">
              <CheckCircle size={48}/>
            </div>
            <h3 className="text-3xl font-black mb-3 text-gray-900">Brilliant!</h3>
            <p className="text-gray-400 mb-10 font-medium leading-relaxed">{showSuccessModal.msg}</p>
            <button 
              onClick={() => setShowSuccessModal({show: false, msg: ''})} 
              className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-black transition-all shadow-xl"
            >
              LET'S GO
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const CompassIcon = ({ size, className }: { size: number, className: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
  </svg>
);

export default App;
