import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, CheckSquare, Bot, MessageSquare, Settings, ChevronLeft, ChevronRight, X, Calendar, BarChart3, FileText, Users, Puzzle } from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: FolderKanban, label: 'Projects', path: '/projects', disabled: true },
  { icon: CheckSquare, label: 'Tasks', path: '/tasks', disabled: true },
  { icon: Calendar, label: 'Calendar', path: '/calendar', disabled: true },
  { icon: MessageSquare, label: 'Messages', path: '/messages', disabled: true },
  { icon: Bot, label: 'AI Copilot', path: '/ai-copilot' },
  { icon: BarChart3, label: 'Reports', path: '/reports', disabled: true },
  { icon: FileText, label: 'Files', path: '/files', disabled: true },
  { icon: Users, label: 'Team', path: '/team', disabled: true },
  { icon: Puzzle, label: 'Integrations', path: '/integrations', disabled: true },
  { icon: Settings, label: 'Settings', path: '/settings', disabled: true },
];

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }) {
  const location = useLocation();

  const NavContent = () => (
    <>
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ori-cyan to-ori-blue flex items-center justify-center shrink-0">
            <span className="font-heading font-bold text-black text-sm">O</span>
          </div>
          {!collapsed && <span className="font-heading font-semibold text-base tracking-tight text-white truncate">ORI</span>}
        </div>
        <button
          onClick={onToggle}
          className="hidden lg:flex ml-auto w-6 h-6 items-center justify-center rounded-md hover:bg-white/5 text-slate-500 hover:text-white transition-all"
          data-testid="sidebar-toggle"
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
        <button onClick={onMobileClose} className="lg:hidden ml-auto text-slate-400 hover:text-white" data-testid="sidebar-mobile-close">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const isDisabled = item.disabled;
          return isDisabled ? (
            <div
              key={item.path}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 cursor-not-allowed ${collapsed ? 'justify-center' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="w-5 h-5 shrink-0" strokeWidth={1.5} />
              {!collapsed && <span className="text-sm truncate">{item.label}</span>}
              {!collapsed && <span className="ml-auto text-[9px] bg-white/5 text-slate-600 px-1.5 py-0.5 rounded">Soon</span>}
            </div>
          ) : (
            <Link
              key={item.path}
              to={item.path}
              onClick={onMobileClose}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 group ${collapsed ? 'justify-center' : ''} ${
                isActive
                  ? 'bg-white/[0.06] text-white border-r-2 border-ori-cyan'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
              title={collapsed ? item.label : undefined}
              data-testid={`sidebar-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <item.icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-ori-cyan' : 'group-hover:text-white'}`} strokeWidth={1.5} />
              {!collapsed && <span className="text-sm truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      {!collapsed && (
        <div className="p-3 border-t border-white/[0.06]">
          <div className="bg-ori-cyan/5 border border-ori-cyan/10 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1.5">
              <Bot className="w-4 h-4 text-ori-cyan" />
              <span className="text-xs font-medium text-white">AI Copilot</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">Ask anything about your workspace</p>
            <Link to="/ai-copilot" onClick={onMobileClose} className="mt-2 block text-center text-[11px] font-medium text-ori-cyan hover:text-ori-cyan-hover transition-colors" data-testid="sidebar-ai-quick-link">
              Open Copilot
            </Link>
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={`hidden lg:flex lg:flex-col fixed top-0 left-0 h-screen bg-ori-bg border-r border-white/[0.06] z-40 transition-all duration-300 ${collapsed ? 'w-[72px]' : 'w-64'}`} data-testid="sidebar">
        <NavContent />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onMobileClose} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-ori-bg border-r border-white/[0.06] flex flex-col animate-slide-in-left" data-testid="sidebar-mobile">
            <NavContent />
          </aside>
        </div>
      )}
    </>
  );
}
