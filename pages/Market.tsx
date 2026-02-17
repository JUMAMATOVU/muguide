import React, { useState, useRef } from "react";
import { CATEGORIES } from "../constants";
import {
  Search,
  Filter,
  PlusCircle,
  X,
  Camera,
  Loader2,
  MapPin,
  Eye,
  Clock,
  AlertCircle,
  Images,
  BarChart3,
  Star,
  Heart,
  MessageCircle,
  TrendingUp,
} from "lucide-react";
import BusinessCard from "../components/BusinessCard";
import { Business, User, Review, UserRole } from "../types";

interface MarketProps {
  businesses: Business[]; //Taking in objects
  favorites: string[]; //Taking in ids for the
  likes: Record<string, string[]>;
  reviews: Record<string, Review[]>;
  onToggleFavorite: (id: string) => void;
  onAddBusiness: (bus: any) => void;
  isSubmitting: boolean;
  user: User | null;
  userRegistry: Record<string, User>;
  onAuthRequired: () => void;
  onChatClick: (business: Business) => void;
  onView: (id: string) => void;
}

const Market: React.FC<MarketProps> = ({
  businesses,
  favorites,
  likes,
  reviews,
  onToggleFavorite,
  onAddBusiness,
  isSubmitting,
  user,
  userRegistry,
  onAuthRequired,
  onChatClick,
  onView,
}) => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState<Business | null>(null);
  const [pendingBusiness, setPendingBusiness] = useState<any>(null);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredBusinesses = businesses.filter((b) => {
    const matchesCategory =
      selectedCategory === "All" || b.category === selectedCategory;
    const matchesSearch =
      b.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getTopReviewSnippet = (businessId: string) => {
    const bReviews = reviews[businessId] || [];
    if (bReviews.length === 0) return undefined;
    const sorted = [...bReviews].sort((a, b) => {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.createdAt - a.createdAt;
    });
    return sorted[0].comment;
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (previewImages.length + files.length > 10) {
      alert("You can only upload up to 10 images.");
      return;
    }

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImages((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setPreviewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmitForm = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (previewImages.length === 0) {
      alert("Please add at least one image.");
      return;
    }
    const fd = new FormData(e.currentTarget);
    setPendingBusiness({
      businessName: fd.get("name"),
      description: fd.get("desc"),
      category: fd.get("category"),
      locationText: fd.get("location"),
      whatsappNumber: fd.get("whatsapp"),
      images: previewImages,
    });
    setShowConfirmSubmit(true);
  };

  const confirmAndSubmit = () => {
    if (pendingBusiness) {
      onAddBusiness(pendingBusiness);
      setPendingBusiness(null);
      setPreviewImages([]);
      setShowAddModal(false);
      setShowConfirmSubmit(false);
    }
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">
            Student Market
          </h2>
          <p className="text-sm sm:text-base text-gray-500 font-medium">
            Buy, sell, and support local student entrepreneurs.
          </p>
        </div>
        <div className="flex flex-col items-stretch md:items-end">
          <button
            onClick={() => (user ? setShowAddModal(true) : onAuthRequired())}
            className={`flex items-center justify-center space-x-2 px-6 sm:px-8 py-4 rounded-xl font-black shadow-xl transition-all uppercase tracking-widest text-[10px] bg-gray-900 text-white hover:bg-black`}
          >
            <PlusCircle size={20} />
            <span>Post Listing</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center">
        <div className="relative w-full max-w-lg">
          <Search
            className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search products or services..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-gray-100 rounded-xl pl-14 pr-6 sm:pr-8 py-3.5 sm:py-4 focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-gray-900 shadow-sm text-sm sm:text-base"
          />
        </div>

        <div className="flex items-center space-x-3 overflow-x-auto pb-4 lg:pb-0 scrollbar-hide w-full lg:w-auto">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${selectedCategory === category ? "bg-indigo-600 text-white shadow-xl" : "bg-white text-gray-900 border border-gray-100 hover:border-gray-900 shadow-sm"}`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8 pb-20">
        {filteredBusinesses.map((business) => {
          const owner = (Object.values(userRegistry) as User[]).find(
            (u) => u.uid === business.ownerId,
          );
          const isVerified = owner?.role === UserRole.ADMIN;

          return (
            <BusinessCard
              key={business.id}
              business={business}
              likesCount={likes[business.id]?.length || 0}
              isFavorite={favorites.includes(business.id)}
              isVerified={isVerified}
              onToggleFavorite={onToggleFavorite}
              onChatClick={(b) => {
                onChatClick(b);
              }}
              onClick={(b) => onView(b.id)}
              reviewPreview={getTopReviewSnippet(business.id)}
            />
          );
        })}
        {filteredBusinesses.length === 0 && (
          <div className="py-24 sm:py-40 text-center text-gray-400 font-black col-span-full">
            No listings found matching your search.
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setShowAddModal(false)}
          ></div>
          <div className="relative bg-white w-full max-w-xl rounded-2xl p-6 sm:p-10 shadow-2xl animate-in zoom-in max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6 sm:mb-8">
              <h3 className="text-2xl sm:text-3xl font-black text-gray-900">
                Post Your Business
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-900"
              >
                <X size={28} />
              </button>
            </div>
            <form
              onSubmit={handleSubmitForm}
              className="space-y-5 sm:space-y-6"
            >
              <div className="space-y-4">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="h-36 sm:h-44 border-2 border-dashed border-gray-100 rounded-xl flex flex-col items-center justify-center bg-gray-50 hover:border-indigo-200 transition-all cursor-pointer overflow-hidden relative"
                >
                  <Camera className="text-gray-300 mb-2" size={32} />
                  <p className="text-[10px] font-black text-gray-400 uppercase">
                    Add Listing Images (Up to 10)
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                  />
                </div>

                {previewImages.length > 0 && (
                  <div className="flex space-x-2 overflow-x-auto pb-4 scrollbar-hide">
                    {previewImages.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 rounded-2xl overflow-hidden border border-gray-100 shadow-md"
                      >
                        <img src={img} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded-full hover:bg-black transition-all"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <input
                  name="name"
                  required
                  placeholder="Business / Product Name"
                  className="w-full px-6 sm:px-8 py-4 sm:py-5 bg-gray-50 border-none rounded-xl outline-none font-black text-sm sm:text-base focus:ring-2 focus:ring-indigo-500"
                />
                <textarea
                  name="desc"
                  required
                  placeholder="Tell students what you offer..."
                  className="w-full px-6 sm:px-8 py-4 sm:py-5 bg-gray-50 border-none rounded-xl outline-none h-24 sm:h-32 font-bold text-sm sm:text-base focus:ring-2 focus:ring-indigo-500"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <select
                    name="category"
                    required
                    className="px-5 py-4 bg-gray-50 rounded-xl outline-none font-bold text-sm sm:text-base"
                  >
                    {CATEGORIES.filter((c) => c !== "All").map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    name="location"
                    required
                    placeholder="Location (e.g. Hall C)"
                    className="px-5 py-4 bg-gray-50 border-none rounded-xl outline-none font-bold text-sm sm:text-base"
                  />
                </div>
                <input
                  name="whatsapp"
                  required
                  placeholder="WhatsApp (e.g. 256700000000)"
                  className="w-full px-6 sm:px-8 py-4 sm:py-5 bg-gray-50 border-none rounded-xl outline-none font-black text-sm sm:text-base focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gray-900 text-white py-4 sm:py-6 rounded-xl font-black text-lg sm:text-xl hover:bg-black transition-all shadow-2xl flex items-center justify-center uppercase tracking-widest disabled:opacity-50"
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
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowConfirmSubmit(false)}
          ></div>
          <div className="relative bg-white p-8 sm:p-10 rounded-[2rem] border border-gray-100 shadow-2xl max-w-sm w-full text-center animate-in zoom-in duration-300">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle size={32} />
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-gray-900 mb-3">
              Post Listing?
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 font-medium mb-8 leading-relaxed">
              Are you sure you want to post this listing? It will be sent to
              administrators for verification.
            </p>
            <div className="space-y-3">
              <button
                onClick={confirmAndSubmit}
                className="w-full bg-indigo-600 text-white py-4 sm:py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 text-[10px] sm:text-xs"
              >
                Confirm Submission
              </button>
              <button
                onClick={() => setShowConfirmSubmit(false)}
                className="w-full bg-gray-50 text-gray-500 py-4 sm:py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-gray-100 transition-all text-[10px] sm:text-xs"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Market;
