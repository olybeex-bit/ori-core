import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Search, Bell, Plus, Menu, LogOut, User, ChevronDown, Bot } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function TopBar({ onMenuToggle }) {
  const { user, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="h-16 border-b border-white/[0.06] bg-ori-bg/80 backdrop-blur-xl sticky top-0 z-30 flex items-center px-4 sm:px-6 lg:px-8 gap-4" data-testid="topbar">
      <button onClick={onMenuToggle} className="lg:hidden text-slate-400 hover:text-white transition-colors" data-testid="mobile-menu-btn">
        <Menu className="w-5 h-5" />
      </button>

      {/* Search */}
      <div className={`flex-1 max-w-md relative transition-all duration-300 ${searchFocused ? 'max-w-lg' : ''}`}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search anything..."
          className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder:text-slate-600 focus:border-ori-cyan/30 focus:bg-white/[0.06] focus:ring-0 outline-none transition-all"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          data-testid="global-search"
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-600 bg-white/[0.04] px-1.5 py-0.5 rounded border border-white/[0.06]">/</kbd>
      </div>

      <div className="flex items-center gap-2">
        {/* AI Button */}
        <Link to="/ai-copilot" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ori-cyan/10 border border-ori-cyan/20 text-ori-cyan text-xs font-medium hover:bg-ori-cyan/15 transition-all" data-testid="topbar-ai-btn">
          <Bot className="w-3.5 h-3.5" />
          AI
        </Link>

        {/* Quick Create */}
        <button className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.08] transition-all" data-testid="quick-create-btn">
          <Plus className="w-4 h-4" />
        </button>

        {/* Notifications */}
        <button className="relative w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.08] transition-all" data-testid="notifications-btn">
          <Bell className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-ori-cyan rounded-full text-[9px] text-black font-bold flex items-center justify-center">3</span>
        </button>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-lg hover:bg-white/[0.04] transition-all"
            data-testid="profile-dropdown-btn"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-ori-cyan/40 to-ori-blue/40 flex items-center justify-center border border-white/10">
              <span className="text-xs font-medium text-white">{user?.name?.[0] || 'U'}</span>
            </div>
            <span className="hidden sm:block text-sm text-slate-300 max-w-[100px] truncate">{user?.name || 'User'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-ori-card border border-white/[0.08] rounded-xl shadow-2xl shadow-black/40 py-1.5 animate-fade-in" data-testid="profile-dropdown">
              <div className="px-3 py-2 border-b border-white/[0.06]">
                <p className="text-sm font-medium text-white">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
              <button className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/[0.04] transition-all" data-testid="profile-btn">
                <User className="w-4 h-4" /> Profile
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-all"
                data-testid="logout-btn"
              >
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
