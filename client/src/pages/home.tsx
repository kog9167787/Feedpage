import { Link } from "wouter";
import {
  ArrowRight, MessageSquare, Zap, Target, Layout, ChevronRight,
  CheckCircle2, Star, Bug, Lightbulb, ThumbsUp, MessageCircle,
  BarChart3, Shield, TrendingUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  motion, useMotionValue, useSpring, useTransform,
  AnimatePresence, useInView
} from "framer-motion";
import { useRef, useEffect, useState, useCallback } from "react";

/* ─── Helpers ───────────────────────────────────────────────────── */

function useMouseSpotlight(ref: React.RefObject<HTMLElement>) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const xSpring = useSpring(x, { stiffness: 80, damping: 20 });
  const ySpring = useSpring(y, { stiffness: 80, damping: 20 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handler = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      x.set(e.clientX - rect.left);
      y.set(e.clientY - rect.top);
    };
    el.addEventListener("mousemove", handler);
    return () => el.removeEventListener("mousemove", handler);
  }, [ref, x, y]);

  return { xSpring, ySpring };
}

function useCounter(target: number, inView: boolean, duration = 1800) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const frame = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }, [inView, target, duration]);
  return count;
}

function RevealSection({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={className}>
      {children}
    </motion.div>
  );
}

/* ─── Dot-grid background ────────────────────────────────────────── */
function DotGrid() {
  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    />
  );
}

/* ─── Gradient-border wrapper ────────────────────────────────────── */
function GradientBorder({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative p-px rounded-2xl ${className}`}
      style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.5), rgba(99,102,241,0.2), rgba(6,182,212,0.3))" }}>
      <div className="rounded-2xl bg-[#0d0d14] h-full">{children}</div>
    </div>
  );
}

/* ─── Floating live-notification cards ───────────────────────────── */
interface NotifProps {
  icon: React.ReactNode;
  text: string;
  sub: string;
  delay: number;
  color: string;
  position: string;
}
function FloatingNotif({ icon, text, sub, delay, color, position }: NotifProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: position.includes("left") ? -30 : 30, y: 10 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ delay, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`absolute ${position} z-20 hidden xl:flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/[0.06] backdrop-blur-xl shadow-2xl`}
      style={{ boxShadow: `0 0 30px -5px ${color}33` }}
    >
      <div className="shrink-0">{icon}</div>
      <div>
        <p className="text-xs font-semibold text-white leading-none mb-0.5">{text}</p>
        <p className="text-[10px] text-slate-500">{sub}</p>
      </div>
    </motion.div>
  );
}

/* ─── Marquee ────────────────────────────────────────────────────── */
const MARQUEE_ITEMS = [
  "Feature Requests", "Bug Reports", "User Voting", "Founder Replies",
  "Real-time Updates", "User Identity", "Comments", "Status Tracking",
  "Embeddable Widget", "React Component",
];
function Marquee() {
  return (
    <div className="relative overflow-hidden py-4 border-y border-white/[0.05]">
      <div className="absolute left-0 top-0 bottom-0 w-20 z-10 pointer-events-none"
        style={{ background: "linear-gradient(90deg, #080810, transparent)" }} />
      <div className="absolute right-0 top-0 bottom-0 w-20 z-10 pointer-events-none"
        style={{ background: "linear-gradient(270deg, #080810, transparent)" }} />
      <motion.div
        animate={{ x: [0, -50 * MARQUEE_ITEMS.length] }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="flex gap-6 whitespace-nowrap"
      >
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
          <span key={i} className="flex items-center gap-2.5 text-xs font-medium text-slate-600 shrink-0">
            <span className="w-1 h-1 rounded-full bg-violet-500/60" />
            {item}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/* ─── Animated word-by-word headline ─────────────────────────────── */
function AnimatedHeadline() {
  const line1 = ["Your", "users", "are", "talking."];
  const line2 = ["Are", "you", "listening?"];
  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.07 } },
  };
  const wordVariants = {
    hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
  };
  return (
    <motion.h1
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="text-5xl sm:text-6xl md:text-[72px] font-bold tracking-[-0.03em] leading-[1.05] mb-6 max-w-4xl"
    >
      <div className="flex flex-wrap justify-center gap-x-4">
        {line1.map((w, i) => (
          <motion.span key={i} variants={wordVariants} className="text-white">{w}</motion.span>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-x-4 mt-1">
        {line2.map((w, i) => (
          <motion.span key={i} variants={wordVariants}
            className={i === line2.length - 1 ? "text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400" : "text-white"}>
            {w}
          </motion.span>
        ))}
      </div>
    </motion.h1>
  );
}

/* ─── Animated stat counter ─────────────────────────────────────── */
function StatCard({ value, suffix, label, delay }: { value: number; suffix?: string; label: string; delay: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const count = useCounter(value, inView);
  return (
    <RevealSection>
      <div ref={ref} className="text-center">
        <p className="text-4xl md:text-5xl font-bold text-white tabular-nums">
          {count}{suffix}
        </p>
        <p className="text-sm text-slate-500 mt-1">{label}</p>
      </div>
    </RevealSection>
  );
}

/* ─── Mini browser mockup ────────────────────────────────────────── */
const MOCK_FEEDBACKS = [
  { type: "feature", title: "Dark mode support", votes: 142, status: "in-progress" },
  { type: "bug", title: "Login fails on Safari", votes: 89, status: "new" },
  { type: "idea", title: "AI-powered summaries", votes: 201, status: "new" },
];
const typeStyle: Record<string, string> = {
  feature: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  bug: "bg-red-500/15 text-red-400 border-red-500/30",
  idea: "bg-amber-500/15 text-amber-400 border-amber-500/30",
};
const typeIcon: Record<string, React.ReactNode> = {
  feature: <Zap size={9} />,
  bug: <Bug size={9} />,
  idea: <Lightbulb size={9} />,
};

function MockBrowserWindow() {
  const [newEntry, setNewEntry] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setNewEntry(true), 2200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative w-full max-w-[580px] mx-auto">
      {/* Glow under the window */}
      <div className="absolute -inset-4 rounded-3xl bg-violet-500/10 blur-3xl" />
      <div className="absolute -inset-2 rounded-3xl bg-indigo-500/5 blur-xl" />

      <GradientBorder className="w-full">
        <div className="rounded-2xl overflow-hidden shadow-[0_40px_80px_rgba(0,0,0,0.6)]">
          {/* Chrome bar */}
          <div className="bg-[#111118] px-4 py-3 flex items-center gap-2.5 border-b border-white/[0.06]">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
              <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
              <div className="w-3 h-3 rounded-full bg-[#28c840]" />
            </div>
            <div className="flex-1 mx-4">
              <div className="bg-[#1a1a24] border border-white/[0.06] rounded-md px-3 py-1 text-[10px] text-slate-500 font-mono flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_2px_rgba(52,211,153,0.5)]" />
                app.loopback.dev / board / acme
              </div>
            </div>
          </div>

          {/* Board header */}
          <div className="bg-[#0d0d14] px-5 pt-4 pb-3 border-b border-white/[0.05] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-500/40">
                <MessageSquare size={11} className="text-white" />
              </div>
              <span className="text-sm font-bold text-white">Acme Feedback</span>
            </div>
            <div className="flex items-center gap-1">
              {["All", "Ideas", "Bugs"].map((t) => (
                <span key={t} className={`text-[9px] px-2 py-0.5 rounded-full font-semibold border transition-colors
                  ${t === "All" ? "bg-violet-500/20 text-violet-300 border-violet-500/30" : "text-slate-600 border-transparent hover:text-slate-400"}`}>
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Feedback list */}
          <div className="bg-[#0d0d14] px-4 py-3 space-y-2">
            {MOCK_FEEDBACKS.map((fb, i) => (
              <motion.div
                key={fb.title}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.15, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.05] transition-all duration-200 group cursor-default"
              >
                <div className="flex flex-col items-center gap-0.5 shrink-0">
                  <button className="p-1.5 rounded-lg text-slate-600 group-hover:text-violet-400 transition-colors">
                    <ThumbsUp size={11} />
                  </button>
                  <span className="text-[10px] font-bold text-slate-500">{fb.votes}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold border ${typeStyle[fb.type]}`}>
                      {typeIcon[fb.type]} <span className="capitalize">{fb.type}</span>
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-white/90 truncate">{fb.title}</p>
                </div>
                <span className={`shrink-0 text-[9px] font-semibold px-2 py-0.5 rounded-full
                  ${fb.status === "in-progress" ? "bg-amber-500/20 text-amber-400" : "bg-slate-700/50 text-slate-500"}`}>
                  {fb.status === "in-progress" ? "In Progress" : "New"}
                </span>
              </motion.div>
            ))}

            {/* New live entry sliding in */}
            <AnimatePresence>
              {newEntry && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-violet-500/10 border border-violet-500/30"
                >
                  <div className="flex flex-col items-center gap-0.5 shrink-0">
                    <ThumbsUp size={11} className="text-violet-400" />
                    <span className="text-[10px] font-bold text-violet-400">1</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold border bg-emerald-500/15 text-emerald-400 border-emerald-500/30">
                        <TrendingUp size={9} /> Feature
                      </span>
                      <span className="text-[9px] text-violet-400 font-medium animate-pulse">● Live</span>
                    </div>
                    <p className="text-xs font-semibold text-white/90">Notion-style docs integration</p>
                  </div>
                  <span className="shrink-0 text-[9px] font-semibold px-2 py-0.5 rounded-full bg-slate-700/50 text-slate-500">New</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </GradientBorder>
    </div>
  );
}

/* ─── Features ───────────────────────────────────────────────────── */
const FEATURES = [
  { icon: <Zap size={18} className="text-amber-400" />, bg: "from-amber-500/20 to-amber-600/5", border: "border-amber-500/20", title: "60-second setup", desc: "Create a project, share the link. No backend required." },
  { icon: <Layout size={18} className="text-violet-400" />, bg: "from-violet-500/20 to-violet-600/5", border: "border-violet-500/20", title: "Embed anywhere", desc: "Single React component or iframe. Integrates in your stack." },
  { icon: <BarChart3 size={18} className="text-blue-400" />, bg: "from-blue-500/20 to-blue-600/5", border: "border-blue-500/20", title: "Vote to prioritize", desc: "Users vote. Your roadmap reflects what actually matters." },
  { icon: <MessageCircle size={18} className="text-emerald-400" />, bg: "from-emerald-500/20 to-emerald-600/5", border: "border-emerald-500/20", title: "Threaded replies", desc: "Post as a Founder. Show users you hear them." },
  { icon: <Target size={18} className="text-pink-400" />, bg: "from-pink-500/20 to-pink-600/5", border: "border-pink-500/20", title: "Status tracking", desc: "New → In Progress → Done. Closes the feedback loop." },
  { icon: <Shield size={18} className="text-cyan-400" />, bg: "from-cyan-500/20 to-cyan-600/5", border: "border-cyan-500/20", title: "User identity", desc: "Pass user info via props. Every vote, attributed." },
];

const HOW_IT_WORKS = [
  { n: "01", title: "Create a project", desc: "One form. One click. You get a unique board slug instantly." },
  { n: "02", title: "Embed on your product", desc: "Drop an iframe or React component. Pass userId, name, avatar as props." },
  { n: "03", title: "Ship what matters", desc: "Filter by votes. Respond as a founder. Close the loop with status updates." },
];

/* ─── Main page ──────────────────────────────────────────────────── */
export default function Home() {
  const heroRef = useRef<HTMLElement>(null!);
  const { xSpring, ySpring } = useMouseSpotlight(heroRef);

  const spotlightBackground = useTransform(
    [xSpring, ySpring],
    ([x, y]: number[]) =>
      `radial-gradient(700px circle at ${x}px ${y}px, rgba(139, 92, 246, 0.09), transparent 60%)`
  );

  return (
    <div className="min-h-screen bg-[#080810] text-white overflow-x-hidden font-sans">

      {/* ── Nav ── */}
      <nav className="fixed top-0 left-0 right-0 z-50">
        <div className="absolute inset-0 border-b border-white/[0.05]"
          style={{ background: "rgba(8,8,16,0.75)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }} />
        <div className="relative max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <MessageSquare size={15} className="text-white" />
            </div>
            <span className="font-bold text-[17px] tracking-tight">LoopBack</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Link href="/board/acme-corp">
              <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white text-sm font-medium hidden sm:inline-flex h-9">Live Demo</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white text-sm font-medium hidden sm:inline-flex h-9">Dashboard</Button>
            </Link>
            <Link href="/dashboard">
              <div className="relative group">
                <div className="absolute -inset-0.5 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 opacity-70 group-hover:opacity-100 blur-sm transition-opacity" />
                <button className="relative flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#080810] text-sm font-semibold text-white border border-violet-500/30">
                  Get Started <ArrowRight size={13} />
                </button>
              </div>
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <motion.section
        ref={heroRef as any}
        className="relative min-h-[100dvh] flex flex-col items-center justify-center pt-20 pb-16 px-6 overflow-hidden"
      >
        {/* Layered backgrounds */}
        <DotGrid />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] rounded-full bg-violet-600/10 blur-[140px] pointer-events-none" />
        <div className="absolute top-32 left-[20%] w-[300px] h-[300px] rounded-full bg-indigo-600/10 blur-[100px] pointer-events-none" />
        <div className="absolute top-32 right-[20%] w-[250px] h-[250px] rounded-full bg-cyan-600/08 blur-[90px] pointer-events-none" />

        {/* Mouse spotlight */}
        <motion.div className="absolute inset-0 pointer-events-none" style={{ background: spotlightBackground }} />

        {/* Floating live notifications */}
        <FloatingNotif
          position="top-[30%] left-[4%]"
          icon={<div className="w-7 h-7 rounded-lg bg-violet-500/20 border border-violet-500/30 flex items-center justify-center"><ThumbsUp size={12} className="text-violet-400" /></div>}
          text="Dark mode got 12 new votes"
          sub="2 minutes ago · Acme Corp"
          delay={1.2}
          color="#8b5cf6"
        />
        <FloatingNotif
          position="top-[50%] left-[2%]"
          icon={<div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center"><CheckCircle2 size={12} className="text-emerald-400" /></div>}
          text="Bug fix shipped"
          sub="Status → Completed · DevTools"
          delay={1.6}
          color="#10b981"
        />
        <FloatingNotif
          position="top-[35%] right-[3%]"
          icon={<div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center"><MessageCircle size={12} className="text-amber-400" /></div>}
          text="Founder replied to Sarah"
          sub="Just now · DropFlow"
          delay={1.4}
          color="#f59e0b"
        />
        <FloatingNotif
          position="top-[55%] right-[2%]"
          icon={<div className="w-7 h-7 rounded-lg bg-blue-500/20 border border-blue-500/30 flex items-center justify-center"><Bug size={12} className="text-blue-400" /></div>}
          text="New bug report filed"
          sub="Mobile Safari · Pulse App"
          delay={1.8}
          color="#3b82f6"
        />

        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-8 group"
        >
          <div className="absolute -inset-px rounded-full bg-gradient-to-r from-violet-500/50 via-indigo-500/40 to-cyan-500/50 blur-sm group-hover:blur-none transition-all" />
          <div className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-[#0d0d18] border border-white/[0.1] text-xs font-semibold text-slate-300">
            <span className="flex h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_3px_rgba(167,139,250,0.6)]" />
            Built for founders who ship on feedback
            <ChevronRight size={11} className="text-slate-500" />
          </div>
        </motion.div>

        {/* Headline */}
        <AnimatedHeadline />

        {/* Sub-headline */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-lg text-slate-400 max-w-lg leading-relaxed mb-10 text-center"
        >
          Embeddable feedback boards with voting, comments, and user identity. Zero backend. Live in 60 seconds.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.78, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row items-center gap-3 mb-10"
        >
          <Link href="/dashboard">
            <div className="relative group">
              <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 opacity-80 group-hover:opacity-100 blur-sm transition-all duration-300 group-hover:blur-md" />
              <button className="relative flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold text-base shadow-xl shadow-violet-500/20">
                Start for free <ArrowRight size={16} />
              </button>
            </div>
          </Link>
          <Link href="/board/acme-corp">
            <button className="flex items-center gap-2 px-7 py-3.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 font-medium text-base transition-all duration-200 hover:border-white/20">
              View live demo
              <ChevronRight size={15} className="text-slate-500" />
            </button>
          </Link>
        </motion.div>

        {/* Trust strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
        >
          {[
            { icon: <CheckCircle2 size={13} className="text-emerald-400" />, text: "No credit card" },
            { icon: <CheckCircle2 size={13} className="text-emerald-400" />, text: "Free to start" },
            { icon: <CheckCircle2 size={13} className="text-emerald-400" />, text: "No backend needed" },
          ].map(({ icon, text }) => (
            <span key={text} className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              {icon} {text}
            </span>
          ))}
        </motion.div>

        {/* Product preview */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mt-20 w-full"
        >
          <MockBrowserWindow />
        </motion.div>
      </motion.section>

      {/* ── Marquee ── */}
      <Marquee />

      {/* ── Stats ── */}
      <section className="py-20 px-6 border-b border-white/[0.05]">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10">
          <StatCard value={60} suffix="s" label="Time to first board" delay={0} />
          <StatCard value={3} label="Feedback types built-in" delay={0.1} />
          <StatCard value={100} suffix="%" label="Data ownership" delay={0.2} />
          <StatCard value={0} label="Lines of backend to write" delay={0.3} />
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <RevealSection className="text-center mb-16">
            <p className="text-[11px] font-bold tracking-widest uppercase text-violet-400 mb-3">Everything built in</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-[-0.02em] text-white mb-4">
              Everything you need.<br />Nothing you don't.
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">A complete feedback loop in one product. No months of engineering. No DIY databases.</p>
          </RevealSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {FEATURES.map((f) => (
              <RevealSection key={f.title}>
                <motion.div
                  whileHover={{ y: -3, scale: 1.01 }}
                  transition={{ duration: 0.2 }}
                  className="relative p-px rounded-2xl group cursor-default"
                  style={{ background: "linear-gradient(145deg, rgba(255,255,255,0.05), rgba(255,255,255,0))" }}
                >
                  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: "linear-gradient(145deg, rgba(139,92,246,0.15), rgba(99,102,241,0.05))" }} />
                  <div className="relative p-6 rounded-2xl bg-white/[0.03] border border-white/[0.07] group-hover:border-white/[0.12] transition-colors">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${f.bg} border ${f.border} flex items-center justify-center mb-4`}>
                      {f.icon}
                    </div>
                    <h3 className="font-semibold text-white mb-2 text-[15px]">{f.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                  </div>
                </motion.div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-24 px-6 border-y border-white/[0.05] bg-white/[0.015]">
        <div className="max-w-5xl mx-auto">
          <RevealSection className="text-center mb-16">
            <p className="text-[11px] font-bold tracking-widest uppercase text-violet-400 mb-3">Simple by design</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-[-0.02em] text-white">Three steps. That's it.</h2>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="absolute top-6 left-[18%] right-[18%] h-px hidden md:block"
              style={{ background: "linear-gradient(90deg, transparent, rgba(139,92,246,0.3), rgba(99,102,241,0.3), transparent)" }} />
            {HOW_IT_WORKS.map((s) => (
              <RevealSection key={s.n}>
                <div className="flex flex-col items-center text-center">
                  <div className="relative mb-5">
                    <div className="absolute inset-0 rounded-2xl bg-violet-500/20 blur-md" />
                    <div className="relative w-12 h-12 rounded-2xl border border-violet-500/30 bg-[#0d0d18] flex items-center justify-center">
                      <span className="text-sm font-bold text-violet-400 font-mono">{s.n}</span>
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{s.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed max-w-xs">{s.desc}</p>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── Code block ── */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <RevealSection>
            <p className="text-[11px] font-bold tracking-widest uppercase text-violet-400 mb-3">Developer first</p>
            <h2 className="text-4xl font-bold tracking-[-0.02em] text-white mb-4">
              One line.<br />Infinite feedback.
            </h2>
            <p className="text-slate-500 leading-relaxed mb-8">Drop a single iframe into your app. Pass user context via props and every submission is attributed, tracked, and searchable — automatically.</p>
            <div className="space-y-3">
              {["Zero backend code to write", "Automatic user attribution", "Works in any tech stack"].map((t) => (
                <div key={t} className="flex items-center gap-2.5 text-sm text-slate-300">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={11} className="text-emerald-400" />
                  </div>
                  {t}
                </div>
              ))}
            </div>
          </RevealSection>

          <RevealSection>
            <div className="relative">
              <div className="absolute -inset-4 rounded-3xl bg-violet-500/6 blur-2xl" />
              <GradientBorder className="w-full">
                <div className="rounded-2xl overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06] bg-white/[0.03]">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                      <div className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                      <div className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                    </div>
                    <span className="ml-2 text-[10px] text-slate-600 font-mono">FeedbackPage.tsx</span>
                  </div>
                  <div className="p-6 font-mono text-sm leading-8 bg-[#0d0d14]">
                    <p className="text-slate-600 text-xs mb-1">{"// Add to any page in your app"}</p>
                    <p><span className="text-violet-400">{"<"}</span><span className="text-sky-400">iframe</span></p>
                    <p className="ml-6"><span className="text-emerald-400">src</span><span className="text-white">=</span><span className="text-amber-300">{"\"https://app.loopback.dev/board/acme\""}</span></p>
                    <p className="ml-6"><span className="text-emerald-400">userId</span><span className="text-white">{"={"}</span><span className="text-slate-300">user.id</span><span className="text-white">{"}"}</span></p>
                    <p className="ml-6"><span className="text-emerald-400">name</span><span className="text-white">{"={"}</span><span className="text-slate-300">user.name</span><span className="text-white">{"}"}</span></p>
                    <p className="ml-6"><span className="text-emerald-400">avatar</span><span className="text-white">{"={"}</span><span className="text-slate-300">user.avatar</span><span className="text-white">{"}"}</span></p>
                    <p><span className="text-violet-400">{"/>"}</span></p>
                  </div>
                </div>
              </GradientBorder>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-32 px-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 50% at 50% 120%, rgba(139,92,246,0.15), transparent)" }} />
        </div>
        <RevealSection className="max-w-xl mx-auto text-center relative">
          <div className="flex justify-center gap-0.5 mb-6">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={16} className="fill-amber-400 text-amber-400" />
            ))}
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-[-0.02em] text-white mb-4">
            Ready to actually<br />listen to your users?
          </h2>
          <p className="text-slate-500 text-lg mb-10">Set up your first feedback board in under a minute.</p>
          <Link href="/dashboard">
            <div className="relative group inline-block">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 opacity-70 blur-lg group-hover:opacity-100 group-hover:blur-xl transition-all duration-500" />
              <button className="relative flex items-center gap-2 px-10 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold text-lg shadow-2xl shadow-violet-500/30 group-hover:shadow-violet-500/50 transition-shadow">
                Create your first board
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </Link>
          <p className="text-xs text-slate-600 mt-5">Free forever. No credit card.</p>
        </RevealSection>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/[0.05] py-8 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <MessageSquare size={11} className="text-white" />
            </div>
            <span className="font-bold text-sm text-slate-500">LoopBack</span>
          </div>
          <p className="text-xs text-slate-700">Built for builders who ship things people love.</p>
          <div className="flex items-center gap-5 text-xs text-slate-600">
            <Link href="/dashboard"><span className="hover:text-slate-400 cursor-pointer transition-colors">Dashboard</span></Link>
            <Link href="/board/acme-corp"><span className="hover:text-slate-400 cursor-pointer transition-colors">Live Demo</span></Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
