import React, { useState, useRef, useMemo } from "react";
import {
  Calendar,
  Camera,
  Heart,
  MessageCircle,
  PlusCircle,
  Share2,
  X,
  Clock,
  Search,
  Filter,
  Loader2,
  Eye,
  CalendarDays,
  AlertCircle,
  TrendingUp,
  ChevronRight,
  Plus,
} from "lucide-react";
import { User, PulseItem } from "../types";

interface PulseProps {
  pulseItems: PulseItem[];
  comments: Record<string, any[]>;
  likes: Record<string, string[]>;
  onLike: (id: string) => void;
  onAddComment: (id: string, text: string) => void;
  onAddPulse: (pulse: any) => void;
  onView: (id: string) => void;
  onAddToCalendar?: (
    title: string,
    description: string,
    dateStr?: string,
  ) => void;
  isSubmitting: boolean;
  user: User | null;
  onAuthRequired: () => void;
}

const Pulse: React.FC<PulseProps> = ({
  pulseItems,
  comments,
  likes,
  onLike,
  onAddComment,
  onAddPulse,
  onView,
  onAddToCalendar,
  isSubmitting,
  user,
  onAuthRequired,
}) => {
  const [activeTab, setActiveTab] = useState<"events" | "posts">("events");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [pendingSubmission, setPendingSubmission] = useState<any>(null);
  const [submissionType, setSubmissionType] = useState<"photo" | "event">(
    "photo",
  );
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [eventFilter, setEventFilter] = useState<"Upcoming" | "Today" | "Past">(
    "Upcoming",
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getLocalDateString = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}${m}${d}`;
  };

  const filteredItems = useMemo(() => {
    let base = pulseItems.filter(
      (item) =>
        (activeTab === "events"
          ? item.type === "event"
          : item.type === "photo") &&
        (item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase())),
    );

    if (activeTab === "events") {
      const today = new Date();
      const todayStr = getLocalDateString(today);

      base = base.filter((item) => {
        if (!item.eventDate) return false;
        const eDateStr = item.eventDate.substring(0, 8);

        if (eventFilter === "Today") return eDateStr === todayStr;
        if (eventFilter === "Upcoming") return eDateStr > todayStr;
        if (eventFilter === "Past") return eDateStr < todayStr;
        return true;
      });

      if (eventFilter === "Past") {
        base.sort((a, b) =>
          (b.eventDate || "").localeCompare(a.eventDate || ""),
        );
      } else {
        base.sort((a, b) =>
          (a.eventDate || "").localeCompare(b.eventDate || ""),
        );
      }
    } else {
      base.sort((a, b) => b.createdAt - a.createdAt);
    }
    return base;
  }, [pulseItems, activeTab, searchQuery, eventFilter]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    let eventDateStr = undefined;
    if (submissionType === "event") {
      const date = (fd.get("date") as string).replace(/-/g, "");
      const time = (fd.get("time") as string).replace(/:/g, "");
      if (date && time) eventDateStr = `${date}T${time}00Z`;
    }
    setPendingSubmission({
      type: submissionType,
      title: fd.get("title"),
      description: fd.get("desc"),
      eventDate: eventDateStr,
      images: [
        previewImage || `https://picsum.photos/seed/${Math.random()}/600/400`,
      ],
    });
    setShowConfirmSubmit(true);
  };

  const confirmAndSubmit = () => {
    if (pendingSubmission) {
      onAddPulse(pendingSubmission);
      setShowAddModal(false);
      setShowConfirmSubmit(false);
      setPreviewImage(null);
      setPendingSubmission(null);
    }
  };

  return (
    <>
      <div className="space-y-10 sm:space-y-12 animate-in fade-in duration-500">
        <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm max-w-sm mx-auto">
          <button
            onClick={() => setActiveTab("events")}
            className={`flex-1 py-3.5 sm:py-4 rounded-xl font-black text-[9px] sm:text-[10px] uppercase tracking-[0.2em] transition-all ${activeTab === "events" ? "bg-indigo-600 text-white shadow-xl" : "text-gray-400 hover:bg-gray-50"}`}
          >
            Events
          </button>
          <button
            onClick={() => setActiveTab("posts")}
            className={`flex-1 py-3.5 sm:py-4 rounded-xl font-black text-[9px] sm:text-[10px] uppercase tracking-[0.2em] transition-all ${activeTab === "posts" ? "bg-indigo-600 text-white shadow-xl" : "text-gray-400 hover:bg-gray-50"}`}
          >
            Posts
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 items-center justify-between">
          <div className="relative w-full max-w-md">
            <Search
              className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder={`Search Campus ${activeTab === "events" ? "Events" : "Stories"}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-gray-100 rounded-[1.2rem] sm:rounded-[1.5rem] pl-14 pr-8 py-3.5 sm:py-4.5 outline-none font-black shadow-sm focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm sm:text-base"
            />
          </div>

          {activeTab === "events" && (
            <div className="flex bg-gray-50 p-1.5 rounded-2xl w-full sm:w-auto">
              {["Upcoming", "Today", "Past"].map((f) => (
                <button
                  key={f}
                  onClick={() => setEventFilter(f as any)}
                  className={`flex-1 sm:flex-none px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl text-[8px] sm:text-[9px] font-black uppercase tracking-widest transition-all ${eventFilter === f ? "bg-white text-indigo-600 shadow-sm" : "text-gray-400"}`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 pb-20">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => onView(item.id)}
              className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden group hover:shadow-2xl transition-all flex flex-col cursor-pointer animate-in zoom-in duration-300"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={item.images[0]}
                  className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700"
                />
                {item.type === "event" && (
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl shadow-xl flex flex-col items-center min-w-[50px] sm:min-w-[60px]">
                    <span className="text-[9px] sm:text-[10px] font-black text-indigo-600 uppercase">
                      {item.eventDate
                        ? new Date(
                            item.eventDate.substring(0, 4) +
                              "-" +
                              item.eventDate.substring(4, 6) +
                              "-" +
                              item.eventDate.substring(6, 8),
                          ).toLocaleDateString("en-US", { month: "short" })
                        : "TBD"}
                    </span>
                    <span className="text-lg sm:text-xl font-black text-gray-900 leading-none">
                      {item.eventDate ? item.eventDate.substring(6, 8) : "??"}
                    </span>
                  </div>
                )}
                {item.type === "event" && onAddToCalendar && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCalendar(
                        item.title,
                        item.description,
                        item.eventDate,
                      );
                    }}
                    className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-xl text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all transform active:scale-90"
                    title="Add to Calendar"
                  >
                    <Calendar size={18} />
                  </button>
                )}
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col">
                <div className="flex items-center space-x-3 mb-4">
                  <img
                    src={
                      item.authorPhoto ||
                      `https://api.dicebear.com/7.x/adventurer/svg?seed=${item.authorId}`
                    }
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-gray-100"
                  />
                  <span className="text-[11px] sm:text-xs font-black text-gray-900">
                    {item.authorName}
                  </span>
                </div>
                <h4 className="text-xl sm:text-2xl font-black mb-2 sm:mb-3 leading-tight group-hover:text-indigo-600 transition-colors">
                  {item.title}
                </h4>
                <p className="text-gray-500 font-medium text-xs sm:text-sm mb-6 sm:mb-8 line-clamp-2 flex-1 leading-relaxed">
                  {item.description}
                </p>
                <div className="flex items-center justify-between pt-5 sm:pt-6 border-t border-gray-50 text-gray-400">
                  <div className="flex items-center space-x-4 sm:space-x-6">
                    <span className="flex items-center text-[11px] sm:text-xs font-black">
                      <Heart size={14} className="mr-1.5 sm:mr-2" />{" "}
                      {likes[item.id]?.length || 0}
                    </span>
                    <span className="flex items-center text-[11px] sm:text-xs font-black">
                      <MessageCircle size={14} className="mr-1.5 sm:mr-2" />{" "}
                      {comments[item.id]?.length || 0}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 sm:space-x-1.5 font-black text-[9px] sm:text-[10px] uppercase group-hover:text-indigo-600 transition-colors">
                    <span>Details</span>
                    <ChevronRight size={14} />
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filteredItems.length === 0 && (
            <div className="col-span-full py-24 sm:py-40 text-center">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-200">
                <Search size={36} />
              </div>
              <p className="text-gray-400 font-black italic text-sm sm:text-base">
                No {activeTab} match your criteria.
              </p>
            </div>
          )}
        </div>

        <button
          onClick={() => (user ? setShowAddModal(true) : onAuthRequired())}
          className="fixed bottom-6 right-6 sm:bottom-10 sm:right-10 w-16 h-16 sm:w-20 sm:h-20 bg-gray-900 text-white rounded-[1.5rem] sm:rounded-[2rem] flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all z-[60] border-2 sm:border-4 border-white group"
        >
          <PlusCircle
            size={32}
            className="group-hover:rotate-90 transition-transform duration-300"
          />
        </button>

        {showAddModal && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-md"
              onClick={() => setShowAddModal(false)}
            ></div>
            <div className="relative bg-white w-full max-w-xl rounded-3xl p-6 sm:p-10 shadow-2xl animate-in zoom-in duration-300 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl sm:text-3xl font-black text-gray-900">
                  Share with Campus
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-gray-900"
                >
                  <X size={28} />
                </button>
              </div>

              <div className="flex bg-gray-50 p-1.5 rounded-2xl mb-8">
                <button
                  onClick={() => setSubmissionType("photo")}
                  className={`flex-1 py-3 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all ${submissionType === "photo" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-400"}`}
                >
                  Moment / Photo
                </button>
                <button
                  onClick={() => setSubmissionType("event")}
                  className={`flex-1 py-3 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all ${submissionType === "event" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-400"}`}
                >
                  Organize Event
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-6">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="h-40 sm:h-48 border-4 border-dashed border-gray-100 rounded-[2rem] flex flex-col items-center justify-center bg-gray-50 hover:border-indigo-200 transition-all cursor-pointer overflow-hidden relative"
                >
                  {previewImage ? (
                    <img
                      src={previewImage}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <>
                      <Camera className="text-gray-300 mb-2" size={36} />
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                        Select Visual Content
                      </p>
                    </>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </div>

                <div className="space-y-4">
                  <input
                    name="title"
                    required
                    placeholder={
                      submissionType === "event" ? "Event Title" : "Post Title"
                    }
                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none font-black text-sm sm:text-base focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  />
                  <textarea
                    name="desc"
                    required
                    placeholder={
                      submissionType === "event"
                        ? "Event details, location, and requirements..."
                        : "What's happening?"
                    }
                    className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none h-28 font-bold text-sm sm:text-base focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  />

                  {submissionType === "event" && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest pl-2">
                          Start Date
                        </p>
                        <input
                          name="date"
                          type="date"
                          required
                          className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none font-bold text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest pl-2">
                          Start Time
                        </p>
                        <input
                          name="time"
                          type="time"
                          required
                          className="w-full px-4 py-3 bg-gray-50 rounded-xl outline-none font-bold text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black text-sm sm:text-base uppercase tracking-[0.2em] shadow-2xl hover:bg-black transition-all flex items-center justify-center disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <Loader2 className="animate-spin mr-2" />
                  ) : (
                    "Submit for Review"
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {showConfirmSubmit && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowConfirmSubmit(false)}
            ></div>
            <div className="relative bg-white p-8 rounded-[2rem] border border-gray-100 shadow-2xl max-w-sm w-full text-center animate-in zoom-in duration-300">
              <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle size={32} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">
                Publish Content?
              </h3>
              <p className="text-sm text-gray-500 font-medium mb-8 leading-relaxed">
                Your post will be visible to the entire campus community once
                approved by our moderation team.
              </p>
              <div className="space-y-3">
                <button
                  onClick={confirmAndSubmit}
                  className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 text-xs"
                >
                  Confirm & Send
                </button>
                <button
                  onClick={() => setShowConfirmSubmit(false)}
                  className="w-full bg-gray-100 text-gray-500 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-gray-200 transition-all text-xs"
                >
                  Back to Edit
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Pulse;
