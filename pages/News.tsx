
import React, { useState, useRef, useMemo } from 'react';
import { Newspaper, Heart, MessageCircle, PlusCircle, X, Camera, Share2, Search, Eye, ArrowRight, Loader2, Send, AlertCircle, Calendar } from 'lucide-react';
import { User, NewsItem } from '../types';

interface NewsProps {
  newsItems: NewsItem[];
  onAddNews: (news: any) => void;
  isSubmitting: boolean;
  likes: Record<string, string[]>;
  comments: Record<string, any[]>;
  onLike: (id: string) => void;
  onAddComment: (id: string, text: string) => void;
  onView: (id: string) => void;
  user: User | null;
  onAuthRequired: () => void;
}

const News: React.FC<NewsProps> = ({ newsItems, onAddNews, isSubmitting, likes, comments, onLike, onAddComment, onView, user, onAuthRequired }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [pendingNews, setPendingNews] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filteredNews = useMemo(() => 
    newsItems.filter(n => n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.content.toLowerCase().includes(searchQuery.toLowerCase())), 
  [newsItems, searchQuery]);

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
    const newsData = { 
      title: fd.get('title'), 
      content: fd.get('content'), 
      images: [previewImage || `https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=1000&auto=format&fit=crop`] 
    };
    setPendingNews(newsData);
    setShowConfirmSubmit(true);
  };

  const confirmAndSubmit = () => {
    if (pendingNews) {
      onAddNews(pendingNews);
      setPendingNews(null);
      setPreviewImage(null);
      setShowAddModal(false);
      setShowConfirmSubmit(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp));
  };

  return (
    <div className="space-y-10 sm:space-y-12 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">Campus News</h2>
          <p className="text-sm sm:text-base text-gray-500 font-medium">Stories and verified campus updates.</p>
        </div>
        <button 
          onClick={() => user ? setShowAddModal(true) : onAuthRequired()} 
          className="flex items-center justify-center space-x-2 bg-gray-900 dark:bg-indigo-600 text-white px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl font-black shadow-xl hover:bg-black dark:hover:bg-indigo-700 transition-all uppercase tracking-widest text-[10px]"
        >
          <PlusCircle size={18} />
          <span>Post News</span>
        </button>
      </div>

      <div className="relative max-w-xl">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input 
          type="text" 
          placeholder="Search news articles..." 
          value={searchQuery} 
          onChange={(e) => setSearchQuery(e.target.value)} 
          className="w-full bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-xl pl-14 pr-6 py-3.5 sm:py-4 focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-gray-900 dark:text-white shadow-sm transition-all text-sm sm:text-base" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 pb-20">
        {filteredNews.map(news => {
          const itemLikes = likes[news.id] || [];
          const hasLiked = user && itemLikes.includes(user.uid);
          const itemComments = comments[news.id] || [];

          return (
            <div 
              key={news.id} 
              onClick={() => onView(news.id)} 
              className="bg-white dark:bg-slate-900 rounded-[2rem] overflow-hidden border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-2xl transition-all cursor-pointer flex flex-col group animate-in zoom-in duration-300"
            >
              <div className="relative h-56 sm:h-64 overflow-hidden">
                <img src={news.images[0]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute top-5 left-5 sm:top-6 sm:left-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[9px] sm:text-[10px] font-black uppercase text-indigo-600 tracking-widest shadow-xl">Verified</div>
              </div>
              <div className="p-6 sm:p-10 flex-1 flex flex-col">
                <div className="flex items-center space-x-4 mb-5 sm:mb-6">
                  <img src={news.authorPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${news.authorName}`} className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-white dark:border-slate-800 shadow-sm" />
                  <div className="flex flex-col">
                    <span className="text-[13px] sm:text-sm font-black text-gray-900 dark:text-white">{news.authorName}</span>
                    <div className="flex items-center text-[9px] sm:text-[10px] font-bold text-indigo-400 uppercase tracking-widest mt-0.5">
                      <Calendar size={12} className="mr-1.5" />
                      {formatDate(news.createdAt)}
                    </div>
                  </div>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white mb-3 sm:mb-4 leading-tight group-hover:text-indigo-600 transition-colors">{news.title}</h3>
                <p className="text-gray-500 dark:text-slate-400 font-medium text-xs sm:text-sm leading-relaxed mb-6 sm:mb-8 line-clamp-3 flex-1">{news.content}</p>
                <div className="mt-auto flex items-center justify-between pt-6 sm:pt-8 border-t border-gray-50 dark:border-slate-800">
                  <div className="flex items-center space-x-4 sm:space-x-6">
                    <div className={`flex items-center space-x-1.5 sm:space-x-2 ${hasLiked ? 'text-pink-600' : 'text-gray-400'}`}>
                      <Heart size={18} fill={hasLiked ? "currentColor" : "none"} />
                      <span className="text-[11px] sm:text-xs font-black">{itemLikes.length}</span>
                    </div>
                    <div className="flex items-center space-x-1.5 sm:space-x-2 text-gray-400">
                      <MessageCircle size={18} />
                      <span className="text-[11px] sm:text-xs font-black">{itemComments.length}</span>
                    </div>
                    <div className="flex items-center space-x-1.5 sm:space-x-2 text-gray-400">
                      <Eye size={18} />
                      <span className="text-[11px] sm:text-xs font-black">{news.views}</span>
                    </div>
                  </div>
                  <div className="flex items-center text-gray-300 group-hover:text-indigo-600 transition-colors font-black text-[9px] sm:text-[10px] uppercase space-x-1.5 sm:space-x-2">
                    <span>Full Story</span>
                    <ArrowRight size={14}/>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {filteredNews.length === 0 && (
           <div className="col-span-full py-24 sm:py-40 text-center">
             <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-200 dark:text-slate-700">
               <Newspaper size={36} />
             </div>
             <p className="text-gray-400 font-black italic text-sm sm:text-base">No news matches your search.</p>
           </div>
        )}
      </div>

      {/* Add News Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => setShowAddModal(false)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl p-6 sm:p-10 shadow-2xl animate-in zoom-in duration-300 max-h-[90vh] overflow-y-auto border border-gray-100 dark:border-slate-800">
            <div className="flex justify-between items-center mb-8">
               <h3 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">Post Campus News</h3>
               <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-900 dark:hover:text-white"><X size={28}/></button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div 
                onClick={() => fileRef.current?.click()}
                className="h-44 sm:h-56 border-4 border-dashed border-gray-100 dark:border-slate-800 rounded-[2rem] flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-800 hover:border-indigo-200 transition-all cursor-pointer overflow-hidden relative"
              >
                {previewImage ? (
                  <img src={previewImage} className="w-full h-full object-cover" alt="News preview" />
                ) : (
                  <>
                    <Camera className="text-gray-300 mb-2" size={40}/>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Featured Image</p>
                  </>
                )}
                <input ref={fileRef} type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">Headline</p>
                  <input 
                    name="title" 
                    required 
                    placeholder="Brief, catchy news headline..." 
                    className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800 rounded-2xl outline-none font-black text-sm sm:text-base focus:ring-4 focus:ring-indigo-500/10 transition-all border border-transparent focus:border-indigo-100" 
                  />
                </div>
                
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-2">Article Content</p>
                  <textarea 
                    name="content" 
                    required 
                    placeholder="Write the full story here. Be detailed and accurate..." 
                    className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800 rounded-2xl outline-none h-40 font-bold text-sm sm:text-base focus:ring-4 focus:ring-indigo-500/10 transition-all border border-transparent focus:border-indigo-100" 
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-sm sm:text-base uppercase tracking-[0.2em] shadow-2xl hover:bg-indigo-700 transition-all flex items-center justify-center disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : 'Review Post'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowConfirmSubmit(false)}></div>
          <div className="relative bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-2xl max-w-sm w-full text-center animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-6">
              <Newspaper size={32} />
            </div>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">Publish Article?</h3>
            <p className="text-sm text-gray-500 dark:text-slate-400 font-medium mb-8 leading-relaxed">
              Once submitted, your news article will be reviewed by campus moderators before going live.
            </p>
            <div className="space-y-3">
              <button 
                onClick={confirmAndSubmit} 
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 dark:shadow-none text-xs"
              >
                Confirm & Publish
              </button>
              <button 
                onClick={() => setShowConfirmSubmit(false)} 
                className="w-full bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-gray-200 dark:hover:bg-slate-700 transition-all text-xs"
              >
                Back to Edit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default News;
