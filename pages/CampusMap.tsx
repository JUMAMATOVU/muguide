
import React, { useState, useMemo } from 'react';
import { MOCK_BUILDINGS } from '../constants';
import { ExternalLink, Navigation, Search, MapPinOff } from 'lucide-react';

const CampusMap: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBuildings = useMemo(() => {
    return MOCK_BUILDINGS.filter(building =>
      building.buildingName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight">Campus Guide</h2>
          <p className="text-gray-500 font-medium">Find your way. Admin-verified building locations.</p>
        </div>
        
        <div className="relative w-full max-w-md">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search buildings or colleges..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-gray-100 rounded-2xl pl-12 pr-6 py-4 focus:ring-4 focus:ring-indigo-500/10 outline-none font-black text-gray-900 shadow-sm transition-all" 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredBuildings.map(building => (
          <div key={building.id} className="bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl transition-all group flex flex-col animate-in zoom-in duration-300">
            <div className="relative h-60 overflow-hidden">
              <img 
                src={building.image} 
                alt={building.buildingName}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
              <div className="absolute bottom-6 left-6 right-6">
                <h3 className="text-xl font-black text-white leading-tight">
                  {building.buildingName}
                </h3>
              </div>
            </div>
            <div className="p-8 flex flex-col flex-1">
              <p className="text-gray-500 text-xs font-bold mb-8 flex-1 leading-relaxed uppercase tracking-wider">
                Official building data verified by university administrators. Precise GPS markers for accurate navigation.
              </p>
              <a 
                href={building.googleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center space-x-3 w-full py-5 bg-gray-900 text-white rounded-2xl font-black hover:bg-black transition-all text-[10px] uppercase tracking-[0.2em] shadow-xl border-b-4 border-gray-700 active:border-b-0 active:translate-y-1"
              >
                <Navigation size={18} />
                <span>Navigate Now</span>
                <ExternalLink size={14} className="opacity-50" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {filteredBuildings.length === 0 && (
        <div className="py-32 text-center bg-gray-50 rounded-[3rem] border-4 border-dashed border-gray-100 animate-in fade-in zoom-in">
           <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm text-gray-200">
              <MapPinOff size={40} />
           </div>
           <h4 className="text-xl font-black text-gray-900 mb-2">Location Not Found</h4>
           <p className="text-gray-400 font-bold italic">No campus buildings match "{searchQuery}"</p>
           <button 
             onClick={() => setSearchQuery('')}
             className="mt-6 px-8 py-3 bg-indigo-50 text-indigo-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all"
           >
             Clear Search
           </button>
        </div>
      )}

      <div className="bg-indigo-50 border border-indigo-100 rounded-[2rem] p-8 flex items-start space-x-6">
        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center flex-shrink-0 text-indigo-600 shadow-sm">
          <Navigation size={24} />
        </div>
        <div>
          <h4 className="font-black text-indigo-900 text-lg">Official GPS Data</h4>
          <p className="text-sm text-indigo-800/70 mt-1 leading-relaxed font-bold">
            Building names and coordinates are verified by the Estates Department. For map corrections or missing landmarks, please contact support at mukguide100@gmail.com.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CampusMap;
