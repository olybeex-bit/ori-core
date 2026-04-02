import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import { Link } from 'react-router-dom';
import {
  FolderKanban, CheckSquare, TrendingUp, Bot, Clock, MessageSquare,
  ArrowUpRight, ArrowRight, ChevronRight, Sparkles, Activity, FileText,
  Calendar, Users, AlertTriangle, Zap
} from 'lucide-react';

const priorityColors = {
  high: 'bg-red-500/10 text-red-400 border-red-500/20',
  medium: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  low: 'bg-green-500/10 text-green-400 border-green-500/20',
};

const statusColors = {
  active: 'bg-ori-cyan/10 text-ori-cyan',
  planning: 'bg-violet-500/10 text-violet-400',
  review: 'bg-yellow-500/10 text-yellow-400',
  completed: 'bg-green-500/10 text-green-400',
  todo: 'bg-slate-500/10 text-slate-400',
  in_progress: 'bg-ori-blue/10 text-ori-blue-hover',
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [metricsRes, projectsRes, tasksRes, activityRes] = await Promise.all([
          api.get('/dashboard/metrics'),
          api.get('/dashboard/projects'),
          api.get('/dashboard/tasks'),
          api.get('/dashboard/activity'),
        ]);
        setMetrics(metricsRes.data);
        setProjects(projectsRes.data);
        setTasks(tasksRes.data);
        setActivity(activityRes.data);
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const metricCards = metrics ? [
    { label: 'Active Projects', value: metrics.active_projects, icon: FolderKanban, change: '+3 this week', positive: true },
    { label: 'Tasks Due Today', value: metrics.tasks_due_today, icon: CheckSquare, change: '5 completed', positive: true },
    { label: 'Productivity Score', value: `${metrics.productivity_score}%`, icon: TrendingUp, change: '+12% vs last week', positive: true },
    { label: 'AI Recommendations', value: metrics.ai_recommendations, icon: Bot, change: '4 new today', positive: true },
    { label: 'Pending Approvals', value: metrics.pending_approvals, icon: Clock, change: '2 urgent', positive: false },
    { label: 'Unread Messages', value: metrics.unread_messages, icon: MessageSquare, change: '3 mentions', positive: false },
  ] : [];

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in" data-testid="dashboard-loading">
        <div className="skeleton h-10 w-64 mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton h-28 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 skeleton h-72 rounded-xl" />
          <div className="skeleton h-72 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in" data-testid="dashboard-page">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl tracking-tight font-medium text-white">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-slate-400">Here&apos;s what&apos;s happening across your workspace today.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/ai-copilot" className="inline-flex items-center gap-2 bg-ori-cyan/10 border border-ori-cyan/20 text-ori-cyan text-sm font-medium px-4 py-2 rounded-full hover:bg-ori-cyan/15 transition-all" data-testid="dashboard-ai-btn">
            <Sparkles className="w-4 h-4" /> AI Summary
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="metrics-grid">
        {metricCards.map((m, i) => (
          <div key={i} className="bg-ori-card border border-white/[0.06] rounded-xl p-5 card-hover group" style={{animationDelay: `${i * 0.05}s`}}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{m.label}</p>
                <p className="mt-2 font-heading text-2xl font-semibold text-white">{m.value}</p>
                <p className={`mt-1.5 text-xs ${m.positive ? 'text-green-400' : 'text-yellow-400'}`}>
                  {m.change}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-white/[0.04] flex items-center justify-center group-hover:bg-ori-cyan/10 transition-colors">
                <m.icon className="w-5 h-5 text-slate-500 group-hover:text-ori-cyan transition-colors" strokeWidth={1.5} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Summary */}
        <div className="lg:col-span-2 bg-ori-card border border-ori-cyan/10 rounded-xl p-6" data-testid="ai-summary-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-ori-cyan/10 flex items-center justify-center">
                <Bot className="w-4 h-4 text-ori-cyan" />
              </div>
              <div>
                <h3 className="font-heading text-sm font-medium text-white">AI Daily Brief</h3>
                <p className="text-[11px] text-slate-500">Powered by GPT-5.2</p>
              </div>
            </div>
            <Link to="/ai-copilot" className="text-xs text-ori-cyan hover:text-ori-cyan-hover transition-colors flex items-center gap-1" data-testid="ai-summary-link">
              Open Copilot <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-3 bg-white/[0.02] border border-white/[0.04] rounded-lg p-3">
              <Zap className="w-4 h-4 text-ori-cyan mt-0.5 shrink-0" />
              <div>
                <p className="text-sm text-white font-medium">3 projects need attention</p>
                <p className="text-xs text-slate-400 mt-0.5">Church Rollout is behind schedule. Workflow Engine is 88% complete. Consider re-prioritizing tasks.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-white/[0.02] border border-white/[0.04] rounded-lg p-3">
              <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm text-white font-medium">Risk detected: Integration testing deadline</p>
                <p className="text-xs text-slate-400 mt-0.5">The ORI Church Rollout has 2 tasks at risk due to integration testing. Recommend assigning additional resources.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-white/[0.02] border border-white/[0.04] rounded-lg p-3">
              <TrendingUp className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm text-white font-medium">Team productivity is up 12%</p>
                <p className="text-xs text-slate-400 mt-0.5">Your team completed 34 tasks this week, up from 30 last week. Top contributors: Sarah Chen, Marcus Rivera.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-ori-card border border-white/[0.06] rounded-xl p-6" data-testid="quick-actions-card">
          <h3 className="font-heading text-sm font-medium text-white mb-4">Quick Actions</h3>
          <div className="space-y-2">
            {[
              { icon: FolderKanban, label: 'Create Project', color: 'text-ori-cyan' },
              { icon: CheckSquare, label: 'Add Task', color: 'text-ori-blue-hover' },
              { icon: MessageSquare, label: 'Send Message', color: 'text-violet-400' },
              { icon: Calendar, label: 'Schedule Meeting', color: 'text-yellow-400' },
              { icon: FileText, label: 'Generate Report', color: 'text-green-400' },
              { icon: Bot, label: 'Ask AI Copilot', color: 'text-ori-cyan' },
            ].map((action, i) => (
              <button key={i} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/[0.04] transition-all group text-left" data-testid={`quick-action-${i}`}>
                <action.icon className={`w-4 h-4 ${action.color}`} strokeWidth={1.5} />
                <span className="text-sm text-slate-300 group-hover:text-white transition-colors">{action.label}</span>
                <ArrowRight className="w-3 h-3 text-slate-600 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Projects & Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <div className="bg-ori-card border border-white/[0.06] rounded-xl p-6" data-testid="recent-projects">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-sm font-medium text-white">Recent Projects</h3>
            <span className="text-xs text-slate-500">{projects.length} projects</span>
          </div>
          <div className="space-y-3">
            {projects.slice(0, 5).map((p, i) => (
              <div key={i} className="flex items-center gap-3 group cursor-pointer hover:bg-white/[0.02] -mx-2 px-2 py-2 rounded-lg transition-all">
                <div className="w-9 h-9 rounded-lg bg-white/[0.04] flex items-center justify-center shrink-0">
                  <FolderKanban className="w-4 h-4 text-slate-500" strokeWidth={1.5} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate group-hover:text-ori-cyan transition-colors">{p.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${statusColors[p.status] || 'bg-slate-500/10 text-slate-400'}`}>
                      {p.status}
                    </span>
                    <span className="text-[10px] text-slate-600">Due {p.due_date}</span>
                  </div>
                </div>
                <div className="w-16 shrink-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-slate-500">{p.progress}%</span>
                  </div>
                  <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
                    <div className="h-full bg-ori-cyan rounded-full transition-all" style={{width: `${p.progress}%`}} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tasks Overview */}
        <div className="bg-ori-card border border-white/[0.06] rounded-xl p-6" data-testid="tasks-overview">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-sm font-medium text-white">Tasks Overview</h3>
            <span className="text-xs text-slate-500">{tasks.length} tasks</span>
          </div>
          <div className="space-y-2.5">
            {tasks.slice(0, 6).map((t, i) => (
              <div key={i} className="flex items-center gap-3 group cursor-pointer hover:bg-white/[0.02] -mx-2 px-2 py-2 rounded-lg transition-all">
                <div className={`w-2 h-2 rounded-full shrink-0 ${t.priority === 'high' ? 'bg-red-400' : t.priority === 'medium' ? 'bg-yellow-400' : 'bg-green-400'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate group-hover:text-ori-cyan transition-colors">{t.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-slate-500">{t.assignee}</span>
                    <span className="text-[10px] text-slate-600">&#183;</span>
                    <span className="text-[10px] text-slate-600">{t.due_date}</span>
                  </div>
                </div>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${statusColors[t.status] || 'bg-slate-500/10 text-slate-400'}`}>
                  {t.status?.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Feed & Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity */}
        <div className="lg:col-span-2 bg-ori-card border border-white/[0.06] rounded-xl p-6" data-testid="activity-feed">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-sm font-medium text-white">Recent Activity</h3>
            <Activity className="w-4 h-4 text-slate-500" />
          </div>
          <div className="space-y-0">
            {activity.map((a, i) => (
              <div key={i} className="flex items-start gap-3 py-3 border-b border-white/[0.03] last:border-0">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                  a.type === 'ai' ? 'bg-ori-cyan/10' : a.type === 'approval' ? 'bg-green-500/10' : 'bg-white/[0.04]'
                }`}>
                  {a.type === 'ai' ? <Bot className="w-3.5 h-3.5 text-ori-cyan" /> :
                   a.type === 'task' ? <CheckSquare className="w-3.5 h-3.5 text-slate-400" /> :
                   a.type === 'project' ? <FolderKanban className="w-3.5 h-3.5 text-slate-400" /> :
                   a.type === 'file' ? <FileText className="w-3.5 h-3.5 text-slate-400" /> :
                   a.type === 'approval' ? <ArrowUpRight className="w-3.5 h-3.5 text-green-400" /> :
                   <Users className="w-3.5 h-3.5 text-slate-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-300">
                    <span className="text-white font-medium">{a.user}</span>{' '}
                    {a.action}{' '}
                    <span className="text-ori-cyan">{a.target}</span>
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Calendar Preview */}
        <div className="bg-ori-card border border-white/[0.06] rounded-xl p-6" data-testid="calendar-preview">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-sm font-medium text-white">Upcoming</h3>
            <Calendar className="w-4 h-4 text-slate-500" />
          </div>
          <div className="space-y-3">
            {[
              { title: 'Team Stand-up', time: '9:00 AM', color: 'border-l-ori-cyan' },
              { title: 'Project Review', time: '11:30 AM', color: 'border-l-ori-blue' },
              { title: 'AI Sprint Planning', time: '2:00 PM', color: 'border-l-violet-400' },
              { title: 'Client Demo', time: '4:00 PM', color: 'border-l-yellow-400' },
              { title: '1:1 with Sarah', time: '5:30 PM', color: 'border-l-green-400' },
            ].map((event, i) => (
              <div key={i} className={`border-l-2 ${event.color} pl-3 py-1`}>
                <p className="text-sm text-white">{event.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{event.time} &middot; Today</p>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-white/[0.06]">
            <p className="text-xs text-slate-500">5 events scheduled for today</p>
          </div>
        </div>
      </div>
    </div>
  );
}
