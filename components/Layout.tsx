import React, { useState, useMemo } from "react";
import { NAVIGATION_ITEMS } from "../constants";
import {
  Bell,
  Search,
  User as UserIcon,
  Menu,
  X,
  LogIn,
  ShieldCheck,
  Moon,
  Sun,
} from "lucide-react";
import { User, UserRole } from "../types";

interface LayoutProps {
  children: React.ReactNode;
  activePage: string;
  setActivePage: (page: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  user: User | null;
  onLoginClick: () => void;
  notificationCount?: number;
  adminNotificationCount?: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  activePage,
  setActivePage,
  searchQuery,
  onSearchChange,
  user,
  onLoginClick,
  notificationCount = 0,
  adminNotificationCount = 0,
  darkMode,
  onToggleDarkMode,
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const isLoggedIn = !!user;

  const dynamicNavItems = useMemo(() => {
    const items = [...NAVIGATION_ITEMS];
    if (user?.role === UserRole.ADMIN) {
      items.push({
        name: "Admin Portal",
        icon: <ShieldCheck size={20} />,
        path: "admin",
      });
    }
    return items;
  }, [user]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#fdfdfd] overflow-x-hidden transition-colors duration-300">
      {/* Mobile Header */}
      <header className="md:hidden glass-effect fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-100 transition-colors">
        <button onClick={() => setIsSidebarOpen(true)}>
          <Menu className="text-gray-900" size={28} />
        </button>
        <h1 className="text-lg sm:text-xl font-black tracking-[0.1em] text-gray-900 uppercase">
          COMPASS
        </h1>
        <div className="flex items-center space-x-4">
          <button onClick={onToggleDarkMode} className="text-gray-900 p-1">
            {darkMode ? <Sun size={24} /> : <Moon size={24} />}
          </button>
          <div className="relative">
            <button onClick={() => setActivePage("notifications")}>
              <Bell className="text-gray-900" size={26} />
              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                  {notificationCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-[120] md:hidden backdrop-blur-md transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed inset-y-0 left-0 w-72 bg-white border-r border-gray-100 z-[130] transform transition-transform duration-500 md:translate-x-0
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}
      >
        <div className="flex flex-col h-full">
          <div className="p-8 sm:p-10 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-900 rounded-lg shadow-xl"></div>
              <h1 className="text-xl font-black tracking-tighter text-gray-900 uppercase">
                COMPASS
              </h1>
            </div>
            <button
              className="md:hidden text-gray-900"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X size={28} />
            </button>
          </div>

          <nav className="flex-1 px-4 sm:px-6 space-y-2 overflow-y-auto">
            {dynamicNavItems.map((item) => {
              const baseRoute = item.path;
              const isActive = activePage.startsWith(baseRoute);
              const isNotif = baseRoute === "notifications";
              const isAdmin = baseRoute === "admin";
              return (
                <button
                  key={item.path}
                  onClick={() => {
                    setActivePage(item.path);
                    setIsSidebarOpen(false);
                    onSearchChange("");
                  }}
                  className={`w-full flex items-center justify-between px-5 py-3.5 sm:px-6 sm:py-4 rounded-xl transition-all group ${isActive ? "bg-gray-900 text-white shadow-xl" : isAdmin ? "bg-indigo-50 text-indigo-600 hover:bg-indigo-100" : "text-gray-900 hover:bg-gray-50"}`}
                >
                  <div className="flex items-center space-x-4">
                    <span
                      className={
                        isActive
                          ? "text-white"
                          : isAdmin
                            ? "text-indigo-600"
                            : "text-gray-400 group-hover:text-gray-900 transition-colors"
                      }
                    >
                      {item.icon}
                    </span>
                    <span className="font-black text-[10px] tracking-[0.1em] uppercase">
                      {item.name}
                    </span>
                  </div>
                  {isNotif && notificationCount > 0 && !isActive && (
                    <span className="bg-indigo-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full">
                      {notificationCount}
                    </span>
                  )}
                  {isAdmin && adminNotificationCount > 0 && (
                    <span className="bg-red-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full animate-pulse ring-2 ring-red-100">
                      {adminNotificationCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="p-6 sm:p-8 border-t border-gray-50">
            {isLoggedIn ? (
              <button
                onClick={() => {
                  setActivePage("profile");
                  onSearchChange("");
                }}
                className="w-full flex items-center space-x-3 text-gray-900 px-4 py-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all border border-gray-100 overflow-hidden text-left"
              >
                <div className="w-10 h-10 rounded-full border-2 border-white shadow-sm overflow-hidden flex-shrink-0 bg-indigo-100 flex items-center justify-center">
                  {user.profilePhoto ? (
                    <img
                      src={user.profilePhoto}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserIcon size={16} className="text-indigo-600" />
                  )}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="text-xs font-black truncate">{user.fullName}</p>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">
                    {user.role}
                  </p>
                </div>
              </button>
            ) : (
              <button
                onClick={onLoginClick}
                className="w-full flex items-center justify-center space-x-3 bg-gray-900 text-white px-5 py-4 rounded-xl hover:bg-black transition-all shadow-lg"
              >
                <LogIn size={18} />
                <span className="font-black text-[10px] uppercase tracking-[0.1em]">
                  SIGN IN
                </span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:pl-72 pt-[72px] md:pt-0 transition-colors">
        <header className="hidden md:flex items-center justify-between px-8 lg:px-12 py-6 sticky top-0 z-[90] bg-[#fdfdfd]/80 backdrop-blur-md border-b border-gray-100 transition-colors">
          <div className="relative w-full max-w-md">
            <Search
              className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search content through all tabs..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-white border border-gray-100 rounded-xl pl-12 pr-6 py-3.5 focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-gray-900 shadow-sm transition-all"
            />
          </div>
          <div className="flex items-center space-x-6 lg:space-x-8">
            <button
              onClick={onToggleDarkMode}
              className="p-3 rounded-xl bg-white border border-gray-100 text-gray-900 hover:bg-gray-50 shadow-sm transition-all"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun size={24} /> : <Moon size={24} />}
            </button>
            <button
              onClick={() => setActivePage("notifications")}
              className={`p-3 rounded-xl relative transition-all ${activePage === "notifications" ? "bg-indigo-600 text-white shadow-xl" : "bg-white border border-gray-100 text-gray-900 hover:bg-gray-50 shadow-sm"}`}
            >
              <Bell size={24} />
              {notificationCount > 0 && (
                <span className="absolute top-1 right-1 w-5 h-5 bg-indigo-600 text-white text-[9px] font-black rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                  {notificationCount}
                </span>
              )}
            </button>
            {!isLoggedIn && (
              <button
                onClick={onLoginClick}
                className="bg-gray-900 text-white px-6 lg:px-8 py-3.5 rounded-xl font-black text-[10px] uppercase tracking-[0.15em] hover:bg-black transition-all shadow-md"
              >
                SIGN IN
              </button>
            )}
            {isLoggedIn && user.role === UserRole.ADMIN && (
              <button
                onClick={() => setActivePage("admin")}
                className={`relative px-5 lg:px-6 py-3.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${activePage === "admin" ? "bg-indigo-600 text-white shadow-lg" : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"}`}
              >
                <ShieldCheck size={16} className="inline mr-2" /> Admin Portal
                {adminNotificationCount > 0 && (
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white shadow-lg animate-bounce">
                    {adminNotificationCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </header>

        <div className="p-4 sm:p-8 lg:p-12 max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
};

export default Layout;
