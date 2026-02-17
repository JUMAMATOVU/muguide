import React, { useState } from "react";
import { Phone, MessageCircle, PlusCircle, X, Search } from "lucide-react";
import { User, CampusResource, UserRole } from "../types";

interface ResourcesProps {
  resources: CampusResource[];
  onAddResource: (resource: Omit<CampusResource, "id" | "createdAt">) => void;
  user: User | null;
}

const Resources: React.FC<ResourcesProps> = ({
  resources,
  onAddResource,
  user,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = resources.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.description.toLowerCase().includes(search.toLowerCase()),
  );

  const isAdmin = user?.role === UserRole.ADMIN;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    onAddResource({
      title: fd.get("title") as string,
      description: fd.get("desc") as string,
      whatsapp: (fd.get("whatsapp") as string) || undefined,
      phone: (fd.get("phone") as string) || undefined,
    });
    setShowAddModal(false);
  };

  return (
    <>
      <div className="space-y-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-4xl font-black text-gray-900">
              Campus Directory
            </h2>
            <p className="text-gray-500 font-medium">
              Verified services and support.
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center justify-center space-x-2 bg-indigo-600 text-white px-8 py-3.5 rounded-xl font-black shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all text-[10px] uppercase"
            >
              <PlusCircle size={18} />
              <span>Add Resource</span>
            </button>
          )}
        </div>

        <div className="relative max-w-lg">
          <Search
            className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search directory..."
            className="w-full bg-white border border-gray-100 rounded-xl pl-12 pr-6 py-3.5 focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-gray-900 shadow-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((res) => (
            <div
              key={res.id}
              className="bg-white p-8 rounded-xl border border-gray-100 shadow-sm hover:shadow-xl transition-all flex flex-col"
            >
              <h4 className="text-xl font-black text-gray-900 mb-2">
                {res.title}
              </h4>
              <p className="text-gray-500 font-medium text-xs leading-relaxed mb-8 flex-1">
                {res.description}
              </p>
              <div className="flex space-x-3 mt-auto">
                {res.phone && (
                  <a
                    href={`tel:${res.phone}`}
                    className="flex-1 flex items-center justify-center space-x-2 bg-gray-900 text-white py-3 rounded-xl font-black text-[9px] uppercase tracking-wider hover:bg-black transition-all"
                  >
                    <Phone size={14} />
                    <span>CALL</span>
                  </a>
                )}
                {res.whatsapp && (
                  <a
                    href={`https://wa.me/${res.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center space-x-2 bg-green-500 text-white py-3 rounded-xl font-black text-[9px] uppercase tracking-wider hover:bg-green-600 transition-all"
                  >
                    <MessageCircle size={14} />
                    <span>WHATSAPP</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {showAddModal && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-md"
              onClick={() => setShowAddModal(false)}
            ></div>
            <div className="relative bg-white w-full max-w-lg rounded-xl p-8 shadow-2xl animate-in zoom-in duration-300">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-gray-900">
                  Add Campus Resource
                </h3>
                <button
                  title="button"
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-gray-900"
                >
                  <X />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  name="title"
                  required
                  placeholder="Service Name"
                  className="w-full px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none font-bold text-sm"
                />
                <textarea
                  name="desc"
                  required
                  placeholder="What do they do?"
                  className="w-full px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none h-24 font-bold text-sm"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    name="phone"
                    placeholder="Phone"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-lg outline-none text-xs"
                  />
                  <input
                    name="whatsapp"
                    placeholder="WhatsApp"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-lg outline-none text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black hover:bg-indigo-700 transition-all uppercase tracking-widest text-[10px]"
                >
                  Add to Directory
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Resources;
