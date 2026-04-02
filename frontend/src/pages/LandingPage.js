import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, BarChart3, Users, Shield, Bot, Layers, ChevronRight, Star, Check } from 'lucide-react';

const HERO_BG = "https://images.unsplash.com/photo-1773999088224-30bc9c891205?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA0MTJ8MHwxfHNlYXJjaHwyfHxkYXJrJTIwYmx1ZSUyMGdsb3dpbmclMjB0ZWNobm9sb2d5JTIwYWJzdHJhY3R8ZW58MHx8fHwxNzc1MTIzMTI1fDA&ixlib=rb-4.1.0&q=85";

const features = [
  { icon: Bot, title: "AI Copilot", desc: "Intelligent assistant that summarizes activity, suggests priorities, and automates workflows across your entire organization." },
  { icon: Layers, title: "Unified Workspace", desc: "Projects, tasks, communication, and files in one seamless platform. No more context switching between tools." },
  { icon: BarChart3, title: "Smart Analytics", desc: "Real-time performance dashboards with AI-powered insights that surface what matters most to leadership." },
  { icon: Users, title: "Team Intelligence", desc: "Understand team capacity, collaboration patterns, and productivity trends with automated reporting." },
  { icon: Shield, title: "Enterprise Security", desc: "SOC 2 compliant infrastructure with role-based access, audit trails, and end-to-end encryption." },
  { icon: Zap, title: "Workflow Engine", desc: "Build automated workflows with drag-and-drop simplicity. Connect triggers, actions, and conditions visually." },
];

const metrics = [
  { value: "2,400+", label: "Organizations" },
  { value: "94%", label: "Productivity Gain" },
  { value: "12M+", label: "Tasks Completed" },
  { value: "99.99%", label: "Uptime" },
];

const testimonials = [
  { name: "Rachel Kim", role: "VP Operations, Nexus Corp", quote: "ORI transformed how our 200-person team operates. The AI insights alone saved us 30 hours per week.", rating: 5 },
  { name: "David Okafor", role: "Senior Pastor, Grace Church", quote: "Managing 12 church campuses used to be chaos. ORI gives us one source of truth with intelligent automation.", rating: 5 },
  { name: "Maria Santos", role: "COO, TechForward", quote: "The dashboard is extraordinary. We went from 6 tools to one platform. Our board loves the executive reports.", rating: 5 },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ori-bg text-white overflow-x-hidden" data-testid="landing-page">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 glass-strong" data-testid="landing-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ori-cyan to-ori-blue flex items-center justify-center">
              <span className="font-heading font-bold text-black text-sm">O</span>
            </div>
            <span className="font-heading font-semibold text-lg tracking-tight">ORI</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-slate-400 hover:text-white transition-colors">Features</a>
            <a href="#metrics" className="text-sm text-slate-400 hover:text-white transition-colors">Results</a>
            <a href="#testimonials" className="text-sm text-slate-400 hover:text-white transition-colors">Customers</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-slate-300 hover:text-white transition-colors px-4 py-2" data-testid="nav-login-btn">
              Sign in
            </Link>
            <Link to="/register" className="text-sm font-medium bg-ori-cyan text-black px-5 py-2 rounded-full hover:bg-ori-cyan-hover transition-all hover:shadow-[0_0_20px_rgba(0,229,255,0.3)]" data-testid="nav-register-btn">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 overflow-hidden" data-testid="hero-section">
        <div className="absolute inset-0 z-0">
          <img src={HERO_BG} alt="" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-ori-bg/60 via-ori-bg/80 to-ori-bg" />
        </div>
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-ori-cyan/5 rounded-full blur-[120px]" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 mb-8 animate-fade-in-up">
            <div className="w-1.5 h-1.5 rounded-full bg-ori-cyan animate-pulse" />
            <span className="text-xs font-medium text-slate-300 tracking-wide">AI-POWERED OPERATIONS PLATFORM</span>
          </div>
          
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl tracking-tight font-light text-white max-w-4xl mx-auto leading-[1.1] animate-fade-in-up delay-100" style={{opacity: 0}}>
            Run your organization on{' '}
            <span className="gradient-text font-medium">intelligence</span>
          </h1>
          
          <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200" style={{opacity: 0}}>
            ORI unifies projects, communication, and AI into one executive workspace. 
            Make faster decisions, automate workflows, and lead with clarity.
          </p>
          
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-300" style={{opacity: 0}}>
            <Link to="/register" className="inline-flex items-center gap-2 bg-ori-cyan text-black font-medium px-7 py-3 rounded-full hover:bg-ori-cyan-hover transition-all hover:shadow-[0_0_30px_rgba(0,229,255,0.3)] text-sm" data-testid="hero-cta-btn">
              Start free trial <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/login" className="inline-flex items-center gap-2 bg-white/5 border border-white/10 text-white font-medium px-7 py-3 rounded-full hover:bg-white/10 transition-all text-sm" data-testid="hero-demo-btn">
              View demo <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Dashboard Preview */}
          <div className="mt-16 relative max-w-5xl mx-auto animate-fade-in-up delay-400" style={{opacity: 0}}>
            <div className="rounded-xl border border-white/10 bg-ori-card/80 p-1 shadow-2xl shadow-black/40">
              <div className="rounded-lg bg-ori-bg/60 p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500/60" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                  <div className="w-3 h-3 rounded-full bg-green-500/60" />
                  <span className="ml-3 text-xs text-slate-500 font-mono">ORI Dashboard</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: 'Active Projects', value: '24', change: '+3' },
                    { label: 'Tasks Due', value: '18', change: '-5' },
                    { label: 'Productivity', value: '87%', change: '+12%' },
                    { label: 'AI Insights', value: '12', change: 'new' },
                  ].map((m, i) => (
                    <div key={i} className="bg-white/[0.03] border border-white/[0.06] rounded-lg p-3">
                      <p className="text-xs text-slate-500 mb-1">{m.label}</p>
                      <p className="text-xl font-heading font-semibold text-white">{m.value}</p>
                      <span className="text-xs text-ori-cyan">{m.change}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2 bg-white/[0.03] border border-white/[0.06] rounded-lg p-3 h-32">
                    <p className="text-xs text-slate-500 mb-2">Weekly Performance</p>
                    <div className="flex items-end gap-1 h-16">
                      {[40, 65, 45, 80, 60, 90, 75].map((h, i) => (
                        <div key={i} className="flex-1 rounded-sm bg-gradient-to-t from-ori-cyan/20 to-ori-cyan/60" style={{height: `${h}%`}} />
                      ))}
                    </div>
                  </div>
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-lg p-3 h-32">
                    <p className="text-xs text-slate-500 mb-2">AI Summary</p>
                    <div className="space-y-1.5">
                      <div className="skeleton h-2.5 w-full" />
                      <div className="skeleton h-2.5 w-4/5" />
                      <div className="skeleton h-2.5 w-3/5" />
                    </div>
                    <div className="mt-3 flex items-center gap-1.5">
                      <Bot className="w-3 h-3 text-ori-cyan" />
                      <span className="text-[10px] text-ori-cyan">3 recommendations ready</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-12 bg-ori-cyan/10 blur-[40px] rounded-full" />
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section id="metrics" className="py-16 sm:py-20 border-t border-white/[0.04]" data-testid="metrics-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {metrics.map((m, i) => (
              <div key={i} className="text-center animate-fade-in-up" style={{opacity: 0, animationDelay: `${i * 0.1}s`}}>
                <p className="font-heading text-3xl sm:text-4xl font-semibold gradient-text">{m.value}</p>
                <p className="mt-2 text-sm text-slate-400">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 sm:py-28" data-testid="features-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-xs uppercase tracking-[0.2em] font-bold text-ori-cyan mb-4">CAPABILITIES</p>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium text-white">
              Everything your organization needs
            </h2>
            <p className="mt-4 text-base text-slate-400 max-w-2xl mx-auto">
              A unified platform where operations, collaboration, and artificial intelligence converge.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="group bg-ori-card border border-white/[0.06] rounded-xl p-6 card-hover animate-fade-in-up" style={{opacity: 0, animationDelay: `${i * 0.1}s`}}>
                <div className="w-10 h-10 rounded-lg bg-ori-cyan/10 flex items-center justify-center mb-4 group-hover:bg-ori-cyan/20 transition-colors">
                  <f.icon className="w-5 h-5 text-ori-cyan" strokeWidth={1.5} />
                </div>
                <h3 className="font-heading text-lg font-medium text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Copilot Showcase */}
      <section className="py-20 sm:py-28 border-t border-white/[0.04]" data-testid="ai-showcase-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] font-bold text-ori-cyan mb-4">AI COPILOT</p>
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium text-white">
                Your intelligent operations partner
              </h2>
              <p className="mt-4 text-base text-slate-400 leading-relaxed">
                ORI&apos;s AI Copilot understands your entire workspace. It reads projects, tasks, messages, and reports 
                to deliver actionable intelligence exactly when you need it.
              </p>
              <ul className="mt-8 space-y-4">
                {["Summarize any project or conversation instantly", "Surface risks and blockers before they escalate", "Generate executive reports with one command", "Recommend workflow automations based on patterns"].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="mt-0.5 w-5 h-5 rounded-full bg-ori-cyan/10 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-ori-cyan" />
                    </div>
                    <span className="text-sm text-slate-300">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Link to="/register" className="inline-flex items-center gap-2 text-sm font-medium text-ori-cyan hover:text-ori-cyan-hover transition-colors">
                  Try AI Copilot <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="bg-ori-card border border-white/[0.06] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Bot className="w-5 h-5 text-ori-cyan" />
                <span className="text-sm font-heading font-medium text-white">ORI Copilot</span>
                <span className="ml-auto text-[10px] text-ori-cyan bg-ori-cyan/10 px-2 py-0.5 rounded-full">GPT-5.2</span>
              </div>
              <div className="space-y-3">
                <div className="flex justify-end">
                  <div className="bg-ori-cyan/10 border border-ori-cyan/20 rounded-lg rounded-br-sm px-3 py-2 max-w-[80%]">
                    <p className="text-sm text-white">Summarize this week&apos;s progress on the Church Rollout project</p>
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-white/[0.04] border border-white/[0.06] rounded-lg rounded-bl-sm px-3 py-2 max-w-[85%]">
                    <p className="text-sm text-slate-300 leading-relaxed">
                      <strong className="text-ori-cyan">Church Rollout</strong> is at 72% completion. 
                      3 tasks were finished this week, 2 are in review. Key highlight: staging deploy ahead of schedule. 
                      <strong className="text-ori-cyan">Risk:</strong> Integration testing needs attention before the Friday deadline.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 sm:py-28 border-t border-white/[0.04]" data-testid="testimonials-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-xs uppercase tracking-[0.2em] font-bold text-ori-cyan mb-4">CUSTOMERS</p>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium text-white">
              Trusted by forward-thinking teams
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-ori-card border border-white/[0.06] rounded-xl p-6 card-hover">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({length: t.rating}).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed mb-6">&ldquo;{t.quote}&rdquo;</p>
                <div>
                  <p className="text-sm font-medium text-white">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28" data-testid="cta-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-2xl border border-white/[0.06] bg-gradient-to-br from-ori-card to-ori-elevated p-10 sm:p-16 text-center overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-ori-cyan/8 blur-[80px] rounded-full" />
            <div className="relative z-10">
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium text-white">
                Ready to lead with intelligence?
              </h2>
              <p className="mt-4 text-base text-slate-400 max-w-xl mx-auto">
                Join thousands of organizations using ORI to transform their operations and unlock AI-powered productivity.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/register" className="inline-flex items-center gap-2 bg-ori-cyan text-black font-medium px-7 py-3 rounded-full hover:bg-ori-cyan-hover transition-all hover:shadow-[0_0_30px_rgba(0,229,255,0.3)] text-sm" data-testid="cta-start-btn">
                  Start free trial <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.04] py-12" data-testid="landing-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-ori-cyan to-ori-blue flex items-center justify-center">
                <span className="font-heading font-bold text-black text-xs">O</span>
              </div>
              <span className="font-heading font-semibold text-sm tracking-tight">ORI</span>
            </div>
            <div className="flex items-center gap-6">
              <a href="#features" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">Features</a>
              <a href="#metrics" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">Results</a>
              <a href="#testimonials" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">Customers</a>
              <span className="text-xs text-slate-600">Privacy</span>
              <span className="text-xs text-slate-600">Terms</span>
            </div>
            <p className="text-xs text-slate-600">&copy; 2026 ORI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
