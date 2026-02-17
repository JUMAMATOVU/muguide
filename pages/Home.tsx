
import React from 'react';
import { ArrowRight, ShoppingBag, MapPin, Newspaper, Camera, Send, Heart, MessageCircle, Eye } from 'lucide-react';
import { Business, PulseItem, NewsItem } from '../types';

interface HomeProps {
  onNavigate: (path: string) => void;
  businesses: Business[];
  pulseItems: PulseItem[];
  newsItems: NewsItem[];
  likes: Record<string, string[]>;
  comments: Record<string, any[]>;
}

const Home: React.FC<HomeProps> = ({ onNavigate, businesses, pulseItems, newsItems, likes, comments }) => {
  // Logic for "Most Interacted": Combined Likes + Comments
  const getInteractionCount = (id: string) => (likes[id]?.length || 0) + (comments[id]?.length || 0);

  const featuredBusiness = [...businesses].sort((a, b) => getInteractionCount(b.id) - getInteractionCount(a.id))[0];
  const featuredPulse = [...pulseItems].sort((a, b) => getInteractionCount(b.id) - getInteractionCount(a.id))[0];
  const latestNews = newsItems[0];

  return (
    <div className="space-y-10 sm:space-y-12 pb-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[2.5rem] sm:rounded-[3rem] bg-indigo-950 text-white p-8 sm:p-12 md:p-20 shadow-2xl">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-3xl sm:text-5xl md:text-7xl font-black leading-tight mb-6 sm:mb-8">
            The Ultimate <span className="text-indigo-400">Campus Hub.</span>
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-indigo-100 font-medium mb-8 sm:mb-10 max-w-lg leading-relaxed opacity-90">
            Find deals, news, and directions in one place. Built for students, by students.
          </p>
          <div className="flex flex-wrap gap-4 sm:gap-5">
            <button onClick={() => onNavigate('market')} className="w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-5 bg-white text-indigo-950 rounded-[1.5rem] sm:rounded-[2rem] font-black hover:scale-105 transition-all flex items-center justify-center shadow-lg text-sm sm:text-base">
              Market Deals <ArrowRight size={22} className="ml-3" />
            </button>
            <button onClick={() => onNavigate('map')} className="w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-5 bg-indigo-800/40 border border-indigo-700/50 rounded-[1.5rem] sm:rounded-[2rem] font-black hover:bg-indigo-700 transition-all text-sm sm:text-base">
              Campus Map
            </button>
          </div>
        </div>
        <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px]"></div>
      </section>

      {/* Featured Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Most Interacted Business */}
        {featuredBusiness && (
          <div onClick={() => onNavigate('market')} className="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col group">
            <span className="text-[10px] font-black uppercase tracking-widest text-orange-600 mb-4 bg-orange-50 px-3 py-1 rounded-full w-fit">Top Listing</span>
            <img src={featuredBusiness.images[0]} className="w-full h-40 object-cover rounded-[1.5rem] mb-6 group-hover:scale-105 transition-all" />
            <h4 className="text-lg sm:text-xl font-black text-gray-900">{featuredBusiness.businessName}</h4>
            <p className="text-xs sm:text-sm text-gray-500 mt-2 flex-1 leading-relaxed line-clamp-2">{featuredBusiness.description}</p>
            <div className="mt-6 flex items-center space-x-4 sm:space-x-6 text-gray-400 font-black text-[10px] uppercase tracking-wider">
              <span className="flex items-center"><Eye size={14} className="mr-1.5" /> {featuredBusiness.views}</span>
              <span className="flex items-center"><Heart size={14} className="mr-1.5" /> {likes[featuredBusiness.id]?.length || 0}</span>
              <span className="flex items-center"><MessageCircle size={14} className="mr-1.5" /> {featuredBusiness.reviewCount}</span>
            </div>
          </div>
        )}

        {/* Most Interacted Pulse */}
        {featuredPulse && (
          <div onClick={() => onNavigate('pulse')} className="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col group">
            <span className="text-[10px] font-black uppercase tracking-widest text-pink-600 mb-4 bg-pink-50 px-3 py-1 rounded-full w-fit">Trending Moment</span>
            <img src={featuredPulse.images[0]} className="w-full h-40 object-cover rounded-[1.5rem] mb-6 group-hover:scale-105 transition-all" />
            <h4 className="text-lg sm:text-xl font-black text-gray-900">{featuredPulse.title}</h4>
            <p className="text-xs sm:text-sm text-gray-500 mt-2 flex-1 leading-relaxed line-clamp-2">{featuredPulse.description}</p>
            <div className="mt-6 flex items-center space-x-4 sm:space-x-6 text-gray-400 font-black text-[10px] uppercase tracking-wider">
              <span className="flex items-center"><Eye size={14} className="mr-1.5" /> {featuredPulse.views}</span>
              <span className="flex items-center"><Heart size={14} className="mr-1.5" /> {likes[featuredPulse.id]?.length || 0}</span>
              <span className="flex items-center"><MessageCircle size={14} className="mr-1.5" /> {comments[featuredPulse.id]?.length || 0}</span>
            </div>
          </div>
        )}

        {/* Latest News */}
        {latestNews && (
          <div onClick={() => onNavigate('news')} className="sm:col-span-2 lg:col-span-1 bg-indigo-900 text-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl hover:scale-[1.02] transition-all cursor-pointer flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300 mb-4">Latest News</span>
            <h4 className="text-xl sm:text-2xl font-black leading-tight mb-4">{latestNews.title}</h4>
            <p className="text-xs sm:text-sm text-indigo-100 opacity-80 mb-8 line-clamp-3 leading-relaxed">{latestNews.content}</p>
            <div className="mt-auto flex items-center justify-between font-black text-[10px] uppercase tracking-wider">
               <div className="flex items-center space-x-3">
                 <span className="flex items-center"><Eye size={14} className="mr-1" /> {latestNews.views}</span>
                 <span className="flex items-center"><Heart size={14} className="mr-1" /> {likes[latestNews.id]?.length || 0}</span>
               </div>
               <ArrowRight size={20} />
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
