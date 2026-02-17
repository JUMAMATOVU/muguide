
import React from 'react';
import { Star, MapPin, MessageCircle, Phone, Heart, Eye, ExternalLink, Quote, Share2, BadgeCheck } from 'lucide-react';
import { Business } from '../types';

interface BusinessCardProps {
  business: Business;
  likesCount?: number;
  isFavorite?: boolean;
  isVerified?: boolean;
  onToggleFavorite?: (id: string) => void;
  onClick: (business: Business) => void;
  onChatClick?: (business: Business) => void;
  reviewPreview?: string;
}

const BusinessCard: React.FC<BusinessCardProps> = ({ 
  business, 
  likesCount = 0, 
  isFavorite, 
  isVerified,
  onToggleFavorite, 
  onClick, 
  onChatClick, 
  reviewPreview 
}) => {
  const cleanNumber = business.whatsappNumber.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${cleanNumber}`;

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const shareData = {
      title: business.businessName,
      text: `Check out ${business.businessName} on Compass Finder: ${business.description.substring(0, 100)}...`,
      url: window.location.origin + '?page=market-detail&id=' + business.id,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
        alert('Link copied to clipboard!');
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  return (
    <div 
      className="bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-xl transition-all cursor-pointer group flex flex-col h-full relative"
      onClick={() => onClick(business)}
    >
      <div className="relative h-48">
        <img 
          src={business.images[0]} 
          alt={business.businessName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex space-x-2">
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleFavorite?.(business.id); }}
            className={`p-2 rounded-lg backdrop-blur-md shadow-lg transition-all ${isFavorite ? 'bg-pink-600 text-white' : 'bg-white/90 text-gray-400 hover:text-pink-500'}`}
          >
            <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>
        <div className="absolute top-3 right-3 flex space-x-2">
           <div className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center space-x-1 text-sm font-bold text-gray-900 shadow-sm">
             <Star size={14} className="text-yellow-500 fill-yellow-500" />
             <span>{business.rating || 'N/A'}</span>
           </div>
        </div>
        <div className="absolute bottom-3 left-3 bg-indigo-600 text-white text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded shadow-lg">
          {business.category}
        </div>
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center space-x-2">
          <h3 className="text-lg font-black text-gray-900 group-hover:text-indigo-600 transition-colors">
            {business.businessName}
          </h3>
          {isVerified && (
            <div className="text-amber-500" title="Verified Seller">
              <BadgeCheck size={18} fill="currentColor" className="text-amber-500" />
            </div>
          )}
        </div>
        <p className="text-xs text-gray-400 font-bold mt-1 flex items-center mb-3 uppercase tracking-tighter">
          <MapPin size={12} className="mr-1" />
          {business.locationText}
        </p>

        {reviewPreview && (
          <div className="mb-4 p-3 bg-indigo-50/50 rounded-xl border-l-2 border-indigo-400 relative">
            <Quote size={10} className="absolute top-2 right-2 text-indigo-200" />
            <p className="text-[10px] leading-relaxed text-gray-600 font-medium line-clamp-2 italic">
              "{reviewPreview}"
            </p>
          </div>
        )}
        
        <div className="mt-auto pt-4 border-t border-gray-50 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 text-[10px] text-gray-400 font-black uppercase tracking-tight">
              <span className="flex items-center"><Eye size={12} className="mr-1" /> {business.views}</span>
              <span className="flex items-center"><Heart size={12} className="mr-1" /> {likesCount}</span>
            </div>
            <div className="flex space-x-2">
              <button 
                onClick={handleShare}
                className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all transform active:scale-90 shadow-sm"
                title="Share Listing"
              >
                <Share2 size={14} />
              </button>
              <a 
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-600 hover:text-white transition-all transform active:scale-90 shadow-sm"
                title="Contact on WhatsApp"
              >
                <Phone size={14} />
              </a>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onChatClick?.(business);
                }}
                className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white transition-all transform active:scale-90 shadow-sm"
                title="Chat in-app"
              >
                <MessageCircle size={14} />
              </button>
            </div>
          </div>
          
          <button 
            onClick={(e) => { e.stopPropagation(); onClick(business); }}
            className="w-full py-2.5 bg-gray-50 text-gray-900 rounded-lg text-[9px] font-black uppercase tracking-[0.2em] flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all border border-gray-100 group-hover:border-transparent shadow-sm"
          >
            <ExternalLink size={12} className="mr-2" />
            View Profile
          </button>
        </div>
      </div>
    </div>
  );
};

export default BusinessCard;
