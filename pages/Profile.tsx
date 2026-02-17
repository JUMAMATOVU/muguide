import React, { useState, useRef } from "react";
import {
  Camera,
  Edit3,
  Check,
  X,
  ShoppingBag,
  Newspaper,
  Image as ImageIcon,
  ExternalLink,
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertCircle,
  LayoutDashboard,
  Plus,
  ChevronRight,
  BarChart3,
  Trash2,
  Heart,
  MessageCircle,
  Activity as ActivityIcon,
  Star,
  Eye,
  ShieldCheck,
  TrendingUp,
  BadgeCheck,
  Rocket,
  MapPin,
  Award,
  GraduationCap,
  Calendar,
  Save,
} from "lucide-react";
import { User, Business, NewsItem, PulseItem, Activity } from "../types";

interface ProfileProps {
  user: User;
  onUpdateProfile: (newData: {
    fullName?: string;
    email?: string;
    profilePhoto?: string;
    course?: string;
    yearOfCourse?: string;
  }) => void;
  myBusinesses: Business[];
  favoriteBusinesses: Business[];
  myNews: NewsItem[];
  myPulse: PulseItem[];
  activities: Activity[];
  onLogout: () => void;
  onDeleteAccount: () => void;
  onDeleteBusiness?: (id: string) => void;
  onNavigateItem: (type: string, id: string) => void;
  onAddBusinessPhoto?: (businessId: string, photo: string) => void;
  onRemoveBusinessPhoto?: (businessId: string, photoIndex: number) => void;
  onNavigate: (path: string) => void;
}

const Profile: React.FC<ProfileProps> = ({
  user,
  onUpdateProfile,
  myBusinesses,
  favoriteBusinesses,
  myNews,
  myPulse,
  activities,
  onLogout,
  onDeleteAccount,
  onDeleteBusiness,
  onNavigateItem,
  onAddBusinessPhoto,
  onRemoveBusinessPhoto,
  onNavigate,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "listings" | "posts" | "activity" | "favorites"
  >("listings");
  const [editForm, setEditForm] = useState({
    fullName: user.fullName,
    email: user.email,
    course: user.course || "",
    yearOfCourse: user.yearOfCourse || "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addPhotoRef = useRef<HTMLInputElement>(null);
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(
    null,
  );
  const [businessToDelete, setBusinessToDelete] = useState<string | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () =>
        onUpdateProfile({ profilePhoto: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const handleAddBusinessPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0 && selectedBusinessId && onAddBusinessPhoto) {
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          onAddBusinessPhoto(selectedBusinessId, reader.result as string);
        };
        reader.readAsDataURL(file as File);
      });
      setTimeout(() => setSelectedBusinessId(null), 100);
    }
  };

  const confirmSaveProfile = () => {
    onUpdateProfile(editForm);
    setIsEditing(false);
  };

  const renderStatusBadge = (item: any) => {
    if (item.isApproved)
      return (
        <span className="flex items-center text-[9px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded uppercase tracking-widest">
          <CheckCircle2 size={10} className="mr-1" /> Live
        </span>
      );
    if (item.isDeclined)
      return (
        <span className="flex items-center text-[9px] font-black text-red-600 bg-red-50 px-2 py-0.5 rounded uppercase tracking-widest">
          <ShieldAlert size={10} className="mr-1" /> Declined
        </span>
      );
    return (
      <span className="flex items-center text-[9px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded uppercase tracking-widest">
        <Clock size={10} className="mr-1" /> Pending
      </span>
    );
  };

  const isBusinessOwner = myBusinesses.length > 0;

  if (showDashboard) {
    const totalViews = myBusinesses.reduce((acc, b) => acc + (b.views || 0), 0);
    const avgRating =
      myBusinesses.length > 0
        ? (
            myBusinesses.reduce((acc, b) => acc + (b.rating || 0), 0) /
            myBusinesses.length
          ).toFixed(1)
        : 0;
    const totalReviews = myBusinesses.reduce(
      (acc, b) => acc + (b.reviewCount || 0),
      0,
    );

    return (
      <div className="max-w-5xl mx-auto space-y-10 sm:space-y-12 pb-20 animate-in fade-in slide-in-from-right-4 duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <button
              onClick={() => setShowDashboard(false)}
              className="text-indigo-600 font-black text-[10px] uppercase tracking-widest mb-2 flex items-center hover:translate-x-[-4px] transition-transform"
            >
              ← Back to Profile
            </button>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900">
              Dashboard
            </h2>
          </div>
          {isBusinessOwner && (
            <div className="bg-indigo-600 p-6 rounded-[2rem] text-white shadow-2xl shadow-indigo-100 flex items-center space-x-5 sm:space-x-6">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                <BarChart3 size={24} />
              </div>
              <div>
                <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest opacity-70">
                  Portfolio Reach
                </p>
                <p className="text-xl sm:text-2xl font-black">
                  {totalViews} Views
                </p>
              </div>
            </div>
          )}
        </div>

        {isBusinessOwner ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <div className="bg-white p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-gray-100 shadow-sm">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                  Impact
                </p>
                <div className="flex items-baseline space-x-2">
                  <p className="text-2xl sm:text-3xl font-black text-gray-900">
                    {totalReviews}
                  </p>
                  <p className="text-xs font-bold text-gray-400">Reviews</p>
                </div>
              </div>
              <div className="bg-white p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-gray-100 shadow-sm">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                  Quality
                </p>
                <div className="flex items-center space-x-2">
                  <p className="text-2xl sm:text-3xl font-black text-gray-900">
                    {avgRating}
                  </p>
                  <Star className="text-yellow-500 fill-yellow-500" size={20} />
                </div>
              </div>
              <div className="bg-white p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-gray-100 shadow-sm">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                  Listings
                </p>
                <p className="text-2xl sm:text-3xl font-black text-green-600">
                  {myBusinesses.filter((b) => b.isApproved).length}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl sm:text-2xl font-black text-gray-900">
                  Active Presences
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:gap-8">
                {myBusinesses.map((bus) => (
                  <div
                    key={bus.id}
                    className="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col gap-6 sm:gap-8 group"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center space-x-4 sm:space-x-6">
                        <div className="relative">
                          <img
                            src={bus.images[0]}
                            className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl sm:rounded-3xl object-cover shadow-lg"
                          />
                          <div className="absolute -top-2 -right-2 sm:-top-3 sm:-right-3 bg-white p-1.5 sm:p-2 rounded-full shadow-xl text-indigo-600">
                            <ImageIcon size={14} />
                          </div>
                        </div>
                        <div>
                          <h4 className="font-black text-gray-900 text-lg sm:text-xl group-hover:text-indigo-600 transition-colors">
                            {bus.businessName}
                          </h4>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-1.5 sm:mt-2">
                            {renderStatusBadge(bus)}
                            <span className="text-[9px] sm:text-[10px] font-black text-gray-300 uppercase tracking-widest">
                              Added{" "}
                              {new Date(bus.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setSelectedBusinessId(bus.id);
                            addPhotoRef.current?.click();
                          }}
                          className="flex-1 sm:flex-none px-4 sm:px-6 py-2.5 sm:py-3 bg-indigo-600 text-white rounded-xl sm:rounded-2xl font-black text-[9px] sm:text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg flex items-center justify-center"
                        >
                          <Plus size={16} className="mr-2" />
                          Add Photos
                        </button>
                        <button
                          onClick={() =>
                            onNavigateItem("market-detail", bus.id)
                          }
                          className="p-2.5 sm:p-3 bg-indigo-50 text-indigo-600 rounded-xl sm:rounded-2xl hover:bg-indigo-600 hover:text-white transition-all"
                        >
                          <ExternalLink size={18} />
                        </button>
                        <button
                          onClick={() => setBusinessToDelete(bus.id)}
                          className="p-2.5 sm:p-3 bg-red-50 text-red-600 rounded-xl sm:rounded-2xl hover:bg-red-600 hover:text-white transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white rounded-[2.5rem] p-10 sm:p-16 text-center border border-gray-100 shadow-sm flex flex-col items-center animate-in zoom-in duration-500">
            <div className="w-24 h-24 sm:w-32 sm:h-32 bg-indigo-50 text-indigo-600 rounded-[2rem] sm:rounded-[2.5rem] flex items-center justify-center mb-6 sm:mb-8 shadow-inner">
              <Rocket size={48} className="animate-bounce" />
            </div>
            <h3 className="text-2xl sm:text-4xl font-black text-gray-900 mb-4">
              Start Your Journey
            </h3>
            <p className="text-gray-500 font-medium text-sm sm:text-lg max-w-md mx-auto mb-8 sm:mb-10 leading-relaxed">
              You haven't listed a business yet. Reach thousands of students by
              creating your professional profile today.
            </p>
            <button
              onClick={() => {
                setShowDashboard(false);
                onNavigate("market");
              }}
              className="w-full sm:w-auto px-10 sm:px-12 py-4 sm:py-5 bg-indigo-600 text-white rounded-2xl font-black text-[11px] sm:text-[12px] uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl"
            >
              Launch Your Listing
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10 sm:space-y-12 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 md:p-14 border border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-50/50 rounded-full -translate-y-1/2 translate-x-1/2 -z-0"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start space-y-8 md:space-y-0 md:space-x-10 lg:space-x-14">
          <div className="relative group">
            <div
              className={`w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-full border-[6px] sm:border-[8px] p-1 shadow-2xl overflow-hidden bg-gray-100 flex items-center justify-center transition-all ${isBusinessOwner ? "border-amber-400 animate-pulse-slow" : "border-white"}`}
            >
              <img
                src={
                  user.profilePhoto ||
                  `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.uid}`
                }
                className="w-full h-full rounded-full object-cover transition-transform group-hover:scale-110"
              />
              {isBusinessOwner && (
                <div className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-amber-500 text-white p-1.5 sm:p-2 rounded-full shadow-2xl border-[3px] sm:border-4 border-white z-20">
                  <BadgeCheck size={18} />
                </div>
              )}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-1 right-1 sm:bottom-2 sm:right-2 p-2.5 sm:p-4 bg-indigo-600 text-white rounded-xl sm:rounded-2xl shadow-2xl hover:scale-110 active:scale-95 transition-all border-4 border-white z-20"
            >
              <Camera size={18} />
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handlePhotoUpload}
              />
            </button>
          </div>

          <div className="flex-1 text-center md:text-left pt-2 sm:pt-6">
            {isEditing ? (
              <div className="space-y-6 max-w-md mx-auto md:mx-0">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">
                      Full Identity
                    </p>
                    <input
                      value={editForm.fullName}
                      onChange={(e) =>
                        setEditForm({ ...editForm, fullName: e.target.value })
                      }
                      placeholder="Your Name"
                      className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-black text-lg focus:ring-4 focus:ring-indigo-500/10 transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">
                        Academic Course (Optional)
                      </p>
                      <input
                        value={editForm.course}
                        onChange={(e) =>
                          setEditForm({ ...editForm, course: e.target.value })
                        }
                        placeholder="e.g. Computer Science"
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-black text-sm focus:ring-4 focus:ring-indigo-500/10 transition-all"
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">
                        Year (Optional)
                      </p>
                      <input
                        value={editForm.yearOfCourse}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            yearOfCourse: e.target.value,
                          })
                        }
                        placeholder="e.g. Year 2"
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-black text-sm focus:ring-4 focus:ring-indigo-500/10 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 pt-4">
                  <button
                    onClick={confirmSaveProfile}
                    className="flex-1 flex items-center justify-center space-x-2 bg-indigo-600 text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-indigo-700 transition-all active:scale-95"
                  >
                    <Save size={16} />
                    <span>Save Changes</span>
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-4 bg-gray-100 text-gray-500 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col md:flex-row items-center md:items-start md:space-x-4 mb-3">
                  <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-gray-900 tracking-tight">
                    {user.fullName}
                  </h2>
                  <div className="flex items-center space-x-2 mt-3 md:mt-2">
                    {isBusinessOwner && (
                      <span className="flex items-center bg-gradient-to-r from-amber-500 to-orange-600 text-white px-3 sm:px-4 py-1.5 rounded-full text-[8px] sm:text-[10px] font-black uppercase tracking-widest shadow-lg shadow-amber-200">
                        <Award size={14} className="mr-1.5 sm:mr-2" /> Verified
                      </span>
                    )}
                    <button
                      onClick={() => {
                        setEditForm({
                          fullName: user.fullName,
                          email: user.email,
                          course: user.course || "",
                          yearOfCourse: user.yearOfCourse || "",
                        });
                        setIsEditing(true);
                      }}
                      className="p-2 sm:p-3 text-gray-300 hover:text-indigo-600 transition-colors bg-gray-50 rounded-xl"
                      title="Edit Profile"
                    >
                      <Edit3 size={16} />
                    </button>
                  </div>
                </div>

                <div className="space-y-1 mb-8">
                  <p className="text-sm sm:text-base text-gray-400 font-medium flex items-center justify-center md:justify-start">
                    <ShieldCheck size={18} className="mr-2 text-green-500" />{" "}
                    {user.email}
                  </p>
                  {(user.course || user.yearOfCourse) && (
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-2">
                      {user.course && (
                        <div className="flex items-center text-xs font-black text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full uppercase tracking-widest">
                          <GraduationCap size={14} className="mr-1.5" />
                          {user.course}
                        </div>
                      )}
                      {user.yearOfCourse && (
                        <div className="flex items-center text-xs font-black text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full uppercase tracking-widest">
                          <Calendar size={14} className="mr-1.5" />
                          {user.yearOfCourse}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-4 sm:gap-8 max-w-sm mx-auto md:mx-0 border-t border-gray-50 pt-6 sm:pt-0 sm:border-0">
                  <div className="text-center md:text-left">
                    <p className="text-2xl sm:text-3xl font-black text-gray-900">
                      {myBusinesses.length}
                    </p>
                    <p className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      Listings
                    </p>
                  </div>
                  <div className="text-center md:text-left border-l border-gray-100 pl-4 sm:pl-8">
                    <p className="text-2xl sm:text-3xl font-black text-gray-900">
                      {myNews.length + myPulse.length}
                    </p>
                    <p className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      Posts
                    </p>
                  </div>
                  <div className="text-center md:text-left border-l border-gray-100 pl-4 sm:pl-8">
                    <p className="text-2xl sm:text-3xl font-black text-indigo-600">
                      {activities.length}
                    </p>
                    <p className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      Actions
                    </p>
                  </div>
                </div>

                <div className="mt-8 sm:mt-12 flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
                  <button
                    onClick={() => setShowDashboard(true)}
                    className="px-6 sm:px-10 py-4 sm:py-5 bg-gray-900 text-white rounded-xl sm:rounded-[1.5rem] font-black text-[10px] sm:text-[12px] uppercase tracking-[0.1em] hover:bg-black transition-all shadow-xl flex items-center justify-center"
                  >
                    <LayoutDashboard size={18} className="mr-2 sm:mr-3" />
                    Dashboard
                  </button>
                  <div className="flex space-x-3">
                    <button
                      onClick={onLogout}
                      className="flex-1 px-6 sm:px-10 py-4 sm:py-5 bg-white text-gray-900 border border-gray-100 rounded-xl sm:rounded-[1.5rem] font-black text-[10px] sm:text-[12px] uppercase tracking-widest shadow-lg"
                    >
                      Sign Out
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="p-4 sm:p-5 bg-red-50 text-red-600 rounded-xl sm:rounded-[1.5rem] hover:bg-red-600 hover:text-white transition-all border border-red-100"
                      title="Delete Account"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 px-4 sm:px-0">
        <button
          onClick={() => setActiveTab("listings")}
          className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === "listings" ? "bg-indigo-600 text-white shadow-lg" : "bg-white text-gray-400 hover:text-gray-900 border border-gray-100"}`}
        >
          My Listings
        </button>
        <button
          onClick={() => setActiveTab("posts")}
          className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === "posts" ? "bg-indigo-600 text-white shadow-lg" : "bg-white text-gray-400 hover:text-gray-900 border border-gray-100"}`}
        >
          My Posts
        </button>
        <button
          onClick={() => setActiveTab("favorites")}
          className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === "favorites" ? "bg-indigo-600 text-white shadow-lg" : "bg-white text-gray-400 hover:text-gray-900 border border-gray-100"}`}
        >
          Favorites
        </button>
        <button
          onClick={() => setActiveTab("activity")}
          className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === "activity" ? "bg-indigo-600 text-white shadow-lg" : "bg-white text-gray-400 hover:text-gray-900 border border-gray-100"}`}
        >
          Recent Activity
        </button>
      </div>

      <div className="space-y-6">
        {activeTab === "listings" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {myBusinesses.length > 0 ? (
              myBusinesses.map((bus) => (
                <div
                  key={bus.id}
                  onClick={() => onNavigateItem("market-detail", bus.id)}
                  className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm group hover:shadow-xl transition-all cursor-pointer"
                >
                  <img
                    src={bus.images[0]}
                    className="w-full h-40 object-cover rounded-2xl mb-4 group-hover:scale-105 transition-all"
                  />
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-black text-gray-900 text-lg">
                      {bus.businessName}
                    </h4>
                    {renderStatusBadge(bus)}
                  </div>
                  <p className="text-xs text-gray-500 font-medium line-clamp-2">
                    {bus.description}
                  </p>
                </div>
              ))
            ) : (
              <div className="col-span-full py-20 text-center bg-gray-50 rounded-[2.5rem] border-4 border-dashed border-gray-100">
                <ShoppingBag size={48} className="mx-auto text-gray-200 mb-4" />
                <p className="text-gray-400 font-black italic">
                  No business listings yet.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "posts" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...myNews, ...myPulse].map((post) => (
              // FIX: Correctly check for property existence on the union type NewsItem | PulseItem using the 'in' operator to avoid type errors
              <div
                key={post.id}
                onClick={() =>
                  onNavigateItem("type" in post ? "pulse" : "news", post.id)
                }
                className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm group hover:shadow-xl transition-all cursor-pointer"
              >
                <div className="relative mb-4">
                  <img
                    src={post.images[0]}
                    className="w-full h-40 object-cover rounded-2xl group-hover:scale-105 transition-all"
                  />
                  {/* FIX: Use 'in' operator to check if 'type' exists on post before accessing it */}
                  <span className="absolute top-2 left-2 bg-indigo-600 text-white text-[8px] font-black uppercase px-2 py-1 rounded">
                    {"type" in post ? post.type : "news"}
                  </span>
                </div>
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-black text-gray-900 text-lg truncate flex-1 mr-2">
                    {post.title}
                  </h4>
                  {renderStatusBadge(post)}
                </div>
                {/* FIX: Correctly access 'content' for NewsItem or 'description' for PulseItem using the 'in' operator as a type guard */}
                <p className="text-xs text-gray-500 font-medium line-clamp-2">
                  {"content" in post ? post.content : post.description}
                </p>
              </div>
            ))}
            {[...myNews, ...myPulse].length === 0 && (
              <div className="col-span-full py-20 text-center bg-gray-50 rounded-[2.5rem] border-4 border-dashed border-gray-100">
                <Newspaper size={48} className="mx-auto text-gray-200 mb-4" />
                <p className="text-gray-400 font-black italic">
                  You haven't posted any updates yet.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "favorites" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {favoriteBusinesses.length > 0 ? (
              favoriteBusinesses.map((bus) => (
                <div
                  key={bus.id}
                  onClick={() => onNavigateItem("market-detail", bus.id)}
                  className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm group hover:shadow-xl transition-all cursor-pointer"
                >
                  <img
                    src={bus.images[0]}
                    className="w-full h-40 object-cover rounded-2xl mb-4 group-hover:scale-105 transition-all"
                  />
                  <h4 className="font-black text-gray-900 text-lg mb-2">
                    {bus.businessName}
                  </h4>
                  <div className="flex items-center text-xs font-black text-gray-400 space-x-3 uppercase">
                    <span className="flex items-center">
                      <Star
                        size={12}
                        className="mr-1 text-yellow-500 fill-yellow-500"
                      />{" "}
                      {bus.rating}
                    </span>
                    <span className="flex items-center">
                      <Heart
                        size={12}
                        className="mr-1 text-pink-500 fill-pink-500"
                      />{" "}
                      {bus.reviewCount} Reviews
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-20 text-center bg-gray-50 rounded-[2.5rem] border-4 border-dashed border-gray-100">
                <Heart size={48} className="mx-auto text-gray-200 mb-4" />
                <p className="text-gray-400 font-black italic">
                  Your favorite items will appear here.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "activity" && (
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
            {activities.length > 0 ? (
              <div className="divide-y divide-gray-50">
                {activities.map((act) => (
                  <div
                    key={act.id}
                    className="p-6 flex items-center space-x-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                      <ActivityIcon size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        You{" "}
                        <span className="font-black text-indigo-600 uppercase text-[10px] tracking-widest">
                          {act.type}ed
                        </span>{" "}
                        a {act.itemType}:{" "}
                        <span className="font-black italic">{act.title}</span>
                      </p>
                      <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">
                        {new Date(act.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        onNavigateItem(
                          act.itemType === "pulse"
                            ? "pulse"
                            : act.itemType === "news"
                              ? "news"
                              : "market-detail",
                          act.itemId,
                        )
                      }
                      className="p-2 text-gray-300 hover:text-indigo-600 transition-colors"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-20 text-center bg-gray-50">
                <p className="text-gray-400 font-black italic uppercase tracking-widest text-[10px]">
                  No recent activity recorded.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setShowDeleteConfirm(false)}
          ></div>
          <div className="relative bg-white w-full max-w-sm rounded-[2.5rem] p-8 sm:p-12 text-center animate-in zoom-in duration-300 shadow-2xl">
            <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <AlertCircle size={40} />
            </div>
            <h3 className="text-2xl font-black mb-2 text-gray-900">
              Permanent Action
            </h3>
            <p className="text-gray-500 mb-10 font-medium leading-relaxed">
              This will permanently delete your account, your business listings,
              and all your posts. This action cannot be undone.
            </p>
            <div className="space-y-4">
              <button
                onClick={onDeleteAccount}
                className="w-full bg-red-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-red-100 hover:bg-red-700 transition-all"
              >
                Yes, Delete Everything
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="w-full bg-gray-100 text-gray-500 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-gray-200 transition-all"
              >
                No, Keep My Account
              </button>
            </div>
          </div>
        </div>
      )}

      {businessToDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setBusinessToDelete(null)}
          ></div>
          <div className="relative bg-white w-full max-w-sm rounded-[2rem] p-8 text-center animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trash2 size={32} />
            </div>
            <h3 className="text-xl font-black mb-2">Remove Listing?</h3>
            <p className="text-gray-500 mb-8 font-medium">
              Are you sure you want to remove this business listing? All its
              reviews and data will be lost.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  onDeleteBusiness?.(businessToDelete);
                  setBusinessToDelete(null);
                }}
                className="flex-1 bg-red-600 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-700 transition-all"
              >
                Confirm Delete
              </button>
              <button
                onClick={() => setBusinessToDelete(null)}
                className="flex-1 bg-gray-100 text-gray-500 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden inputs for adding photos to existing business */}
      <input
        ref={addPhotoRef}
        type="file"
        className="hidden"
        accept="image/*"
        multiple
        onChange={handleAddBusinessPhotos}
      />
    </div>
  );
};

export default Profile;
