import { Link } from "wouter";
import {
  ArrowRight, MessageSquare, ChevronRight,
  Zap, Layout, Target, MessageCircle, BarChart3, Shield,
  ThumbsUp, Bug, Lightbulb, TrendingUp, CheckCircle2
} from "lucide-react";
import {
  motion, useMotionValue, useSpring, useTransform, useInView
} from "framer-motion";
import { useRef, useEffect, useState } from "react";

/* ── Smooth tilt card on hover ──────────────────────────────────── */
function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [4, -4]), { stiffness: 200, damping: 30 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-4, 4]), { stiffness: 200, damping: 30 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ── Scroll reveal ──────────────────────────────────────────────── */
function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ── Feedback board preview ─────────────────────────────────────── */
const FEEDBACKS = [
  { type: "feature", label: "Feature", icon: Zap, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20", title: "Dark mode support", desc: "Would love a dark theme option for late-night sessions.", votes: 142, status: "In Progress", statusColor: "text-amber-400 bg-amber-500/10" },
  { type: "bug", label: "Bug", icon: Bug, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", title: "Login fails on Safari mobile", desc: "OAuth flow breaks for iPhone users after the last update.", votes: 89, status: "New", statusColor: "text-zinc-400 bg-zinc-800" },
  { type: "idea", label: "Idea", icon: Lightbulb, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20", title: "AI-powered weekly digest", desc: "Summarise top feedback trends and email to the founder.", votes: 201, status: "New", statusColor: "text-zinc-400 bg-zinc-800" },
];

function ProductPreview() {
  const [activeFilter, setActiveFilter] = useState("All");
  const filters = ["All", "Ideas", "Bugs", "Features"];

  const filtered = FEEDBACKS.filter(f =>
    activeFilter === "All" ||
    (activeFilter === "Ideas" && f.type === "idea") ||
    (activeFilter === "Bugs" && f.type === "bug") ||
    (activeFilter === "Features" && f.type === "feature")
  );

  return (
    <TiltCard className="w-full max-w-[620px] mx-auto">
      <div className="rounded-2xl overflow-hidden border border-zinc-800/80 shadow-[0_40px_100px_rgba(0,0,0,0.7)] bg-zinc-950">
        {/* Chrome */}
        <div className="bg-zinc-900 border-b border-zinc-800 px-4 py-3 flex items-center gap-3">
          <div className="flex gap-1.5">
            {["#ef4444", "#f59e0b", "#22c55e"].map((c) => (
              <div key={c} className="w-3 h-3 rounded-full" style={{ backgroundColor: c, opacity: 0.75 }} />
            ))}
          </div>
          <div className="flex-1 mx-3">
            <div className="bg-zinc-800 border border-zinc-700/50 rounded-md px-3 py-1 text-[11px] text-zinc-500 font-mono flex items-center gap-2 w-full max-w-[280px] mx-auto">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 shadow-[0_0_6px_rgba(52,211,153,0.7)]" />
              app.loopback.dev/board/acme
            </div>
          </div>
        </div>

        {/* Board header */}
        <div className="px-5 py-4 border-b border-zinc-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <MessageSquare size={13} className="text-white" />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-white leading-none">Acme Feedback</p>
              <p className="text-[10px] text-zinc-600 mt-0.5">{FEEDBACKS.length} items</p>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-lg p-0.5">
            {filters.map((f) => (
              <button key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-semibold transition-all duration-150 ${activeFilter === f ? "bg-zinc-700 text-white shadow-sm" : "text-zinc-600 hover:text-zinc-400"}`}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Items */}
        <div className="px-4 py-3 space-y-2 min-h-[220px]">
          {filtered.map((fb, i) => {
            const Icon = fb.icon;
            return (
              <motion.div
                key={fb.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="group flex items-start gap-3 px-3.5 py-3 rounded-xl bg-zinc-900/50 border border-zinc-800/50 hover:border-zinc-700/70 hover:bg-zinc-900 transition-all duration-200 cursor-default"
              >
                {/* Vote column */}
                <div className="flex flex-col items-center gap-0.5 pt-0.5 shrink-0">
                  <button className="p-1.5 rounded-lg text-zinc-600 hover:text-violet-400 hover:bg-violet-500/10 transition-all duration-150">
                    <ThumbsUp size={12} />
                  </button>
                  <span className="text-[11px] font-bold text-zinc-500">{fb.votes}</span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold border ${fb.bg} ${fb.color}`}>
                      <Icon size={8} /> {fb.label}
                    </span>
                    <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-semibold ${fb.statusColor}`}>
                      {fb.status}
                    </span>
                  </div>
                  <p className="text-[13px] font-semibold text-zinc-100 leading-snug">{fb.title}</p>
                  <p className="text-[11px] text-zinc-600 mt-0.5 truncate">{fb.desc}</p>
                </div>

                <ChevronRight size={13} className="shrink-0 text-zinc-700 group-hover:text-zinc-500 mt-1.5 transition-colors" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </TiltCard>
  );
}

/* ── Features ───────────────────────────────────────────────────── */
const FEATURES = [
  { icon: Zap, color: "text-amber-400", bg: "bg-amber-400/8", title: "60-second setup", desc: "Create a project, paste a link. No backend, no config files, no waiting." },
  { icon: Layout, color: "text-violet-400", bg: "bg-violet-400/8", title: "Embed anywhere", desc: "One React component or iframe. Pass userId, name, avatar. Done." },
  { icon: BarChart3, color: "text-blue-400", bg: "bg-blue-400/8", title: "Vote-driven roadmap", desc: "Users vote on what matters. Your roadmap writes itself." },
  { icon: MessageCircle, color: "text-emerald-400", bg: "bg-emerald-400/8", title: "Founder replies", desc: "Respond with a 'Founder' badge. Show users they're heard." },
  { icon: Target, color: "text-pink-400", bg: "bg-pink-400/8", title: "Status tracking", desc: "New → In Progress → Done. Close the loop on every piece of feedback." },
  { icon: Shield, color: "text-cyan-400", bg: "bg-cyan-400/8", title: "User identity", desc: "Every submission tied to a real user. No anonymous noise." },
];

/* ── Main ───────────────────────────────────────────────────────── */
export default function Home() {
  return (
    <div className="min-h-screen bg-[#09090b] text-white font-sans antialiased overflow-x-hidden">

      {/* ── Nav ── */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-zinc-800/60"
        style={{ background: "rgba(9,9,11,0.85)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)" }}>
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center shadow-md shadow-violet-500/30">
              <MessageSquare size={13} className="text-white" />
            </div>
            <span className="font-semibold text-[15px] text-white tracking-tight">LoopBack</span>
          </div>
          <nav className="hidden sm:flex items-center gap-1">
            <Link href="/board/acme-corp">
              <button className="px-3 py-1.5 text-[13px] text-zinc-400 hover:text-white transition-colors rounded-md hover:bg-zinc-800/50">
                Demo
              </button>
            </Link>
            <Link href="/dashboard">
              <button className="px-3 py-1.5 text-[13px] text-zinc-400 hover:text-white transition-colors rounded-md hover:bg-zinc-800/50">
                Dashboard
              </button>
            </Link>
            <Link href="/dashboard">
              <button className="ml-2 flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-white text-black text-[13px] font-semibold hover:bg-zinc-100 transition-colors shadow-sm">
                Get Started <ArrowRight size={13} />
              </button>
            </Link>
          </nav>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative pt-36 pb-24 px-6 flex flex-col items-center text-center">
        {/* Subtle gradient blob */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(ellipse at center, rgba(124,58,237,0.12) 0%, transparent 70%)" }} />

        {/* Label */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/80 text-[11px] font-medium text-zinc-400"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 shadow-[0_0_6px_2px_rgba(167,139,250,0.5)]" />
          Feedback infrastructure for B2B founders
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="text-[52px] sm:text-[64px] md:text-[76px] font-bold tracking-[-0.04em] leading-[1.0] mb-6 max-w-3xl"
        >
          Stop shipping
          <br />
          <span className="text-zinc-500">guess features.</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className="text-[52px] sm:text-[64px] md:text-[76px] font-bold tracking-[-0.04em] leading-[1.0] mb-8 max-w-3xl -mt-1">
            Ship what users{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">
              want.
            </span>
          </h2>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="text-[17px] text-zinc-500 max-w-md leading-relaxed mb-10"
        >
          A beautiful, embeddable feedback board for your product. Collect bugs, feature requests, and ideas — with voting, comments, and user identity built in.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-3 mb-12"
        >
          <Link href="/dashboard">
            <button className="group flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-[15px] transition-all duration-200 shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30">
              Start for free
              <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </Link>
          <Link href="/board/acme-corp">
            <button className="flex items-center gap-1.5 px-6 py-3 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900/50 hover:bg-zinc-900 text-zinc-300 hover:text-white font-medium text-[15px] transition-all duration-200">
              View demo
              <ChevronRight size={14} className="text-zinc-600" />
            </button>
          </Link>
        </motion.div>

        {/* Trust row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.45 }}
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mb-20"
        >
          {["No credit card", "Free to start", "Zero backend setup"].map((t) => (
            <span key={t} className="flex items-center gap-1.5 text-[12px] text-zinc-600">
              <CheckCircle2 size={12} className="text-zinc-700" />
              {t}
            </span>
          ))}
        </motion.div>

        {/* Product preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full perspective-[1200px]"
        >
          <ProductPreview />
        </motion.div>
      </section>

      {/* ── Thin divider / stat strip ── */}
      <Reveal>
        <div className="border-y border-zinc-800/60 bg-zinc-900/20">
          <div className="max-w-3xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { val: "< 60s", label: "Time to first board" },
              { val: "3", label: "Feedback categories" },
              { val: "100%", label: "User attribution" },
              { val: "0", label: "Backend lines to write" },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-2xl md:text-3xl font-bold text-white mb-0.5 tabular-nums">{s.val}</p>
                <p className="text-[12px] text-zinc-600">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ── Features ── */}
      <section className="py-28 px-6">
        <div className="max-w-5xl mx-auto">
          <Reveal className="mb-16">
            <p className="text-[11px] font-bold tracking-widest uppercase text-violet-500 mb-3">Platform</p>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <h2 className="text-[36px] md:text-[44px] font-bold tracking-[-0.03em] text-white leading-tight">
                Everything you need.<br />
                <span className="text-zinc-600">Nothing you don't.</span>
              </h2>
              <p className="text-[14px] text-zinc-500 max-w-xs leading-relaxed shrink-0">
                A complete feedback loop, shipped as a product. Not a weekend side project.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-zinc-800/40 border border-zinc-800/40 rounded-2xl overflow-hidden">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <Reveal key={f.title} delay={i * 0.05}>
                  <motion.div
                    whileHover={{ backgroundColor: "rgba(255,255,255,0.025)" }}
                    transition={{ duration: 0.2 }}
                    className="group p-6 bg-[#09090b] cursor-default"
                  >
                    <div className={`w-9 h-9 rounded-xl ${f.bg} flex items-center justify-center mb-4`}>
                      <Icon size={16} className={f.color} />
                    </div>
                    <h3 className="text-[14px] font-semibold text-white mb-2 group-hover:text-white transition-colors">{f.title}</h3>
                    <p className="text-[13px] text-zinc-600 leading-relaxed group-hover:text-zinc-500 transition-colors">{f.desc}</p>
                  </motion.div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Code section ── */}
      <section className="py-28 px-6 border-y border-zinc-800/60 bg-zinc-900/20">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <Reveal>
            <p className="text-[11px] font-bold tracking-widest uppercase text-violet-500 mb-3">Integration</p>
            <h2 className="text-[36px] md:text-[44px] font-bold tracking-[-0.03em] text-white leading-tight mb-4">
              One iframe.<br />
              <span className="text-zinc-600">All the feedback.</span>
            </h2>
            <p className="text-[14px] text-zinc-500 leading-relaxed mb-8">
              Drop a single embed into your app. Pass your user's identity as props. Every submission is attributed, searchable, and sorted by votes automatically.
            </p>
            <div className="space-y-3">
              {[
                "Zero backend code required",
                "Works in any stack — React, Vue, plain HTML",
                "User attribution out of the box",
              ].map((t) => (
                <div key={t} className="flex items-center gap-2.5 text-[13px] text-zinc-400">
                  <CheckCircle2 size={14} className="text-violet-500 shrink-0" />
                  {t}
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 shadow-2xl">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800 bg-zinc-900">
                <div className="flex gap-1.5">
                  {["#ef4444", "#f59e0b", "#22c55e"].map((c) => (
                    <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c, opacity: 0.7 }} />
                  ))}
                </div>
                <span className="ml-2 text-[11px] text-zinc-600 font-mono">embed.tsx</span>
              </div>
              <div className="p-6 font-mono text-[13px] leading-7">
                <div className="text-zinc-600 text-[12px] mb-2">{"// Anywhere in your React app"}</div>
                <div><span className="text-violet-400">{"<"}</span><span className="text-sky-400">LoopBackBoard</span></div>
                <div className="ml-5">
                  <div><span className="text-emerald-400">projectSlug</span><span className="text-zinc-400">=</span><span className="text-amber-300">"acme-corp"</span></div>
                  <div><span className="text-emerald-400">userId</span><span className="text-zinc-400">{"={"}</span><span className="text-zinc-300">user.id</span><span className="text-zinc-400">{"}"}</span></div>
                  <div><span className="text-emerald-400">name</span><span className="text-zinc-400">{"={"}</span><span className="text-zinc-300">user.name</span><span className="text-zinc-400">{"}"}</span></div>
                  <div><span className="text-emerald-400">avatar</span><span className="text-zinc-400">{"={"}</span><span className="text-zinc-300">user.avatarUrl</span><span className="text-zinc-400">{"}"}</span></div>
                </div>
                <div><span className="text-violet-400">{"/>"}</span></div>
                <div className="mt-4 pt-4 border-t border-zinc-800">
                  <div className="text-zinc-600 text-[12px] mb-2">{"// Or use a plain iframe"}</div>
                  <div><span className="text-violet-400">{"<"}</span><span className="text-sky-400">iframe</span></div>
                  <div className="ml-5"><span className="text-emerald-400">src</span><span className="text-zinc-400">=</span><span className="text-amber-300">"https://app.loopback.dev/board/acme"</span></div>
                  <div><span className="text-violet-400">{"/>"}</span></div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-36 px-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 60% 50% at 50% 100%, rgba(124,58,237,0.12), transparent)" }} />
        <Reveal className="max-w-lg mx-auto text-center relative">
          <h2 className="text-[40px] md:text-[52px] font-bold tracking-[-0.03em] leading-[1.05] text-white mb-4">
            Your users know<br />
            what to build next.
          </h2>
          <p className="text-[15px] text-zinc-500 mb-10 leading-relaxed">
            Give them a voice. Set up your first feedback board in under a minute.
          </p>
          <Link href="/dashboard">
            <button className="group inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-black font-bold text-[16px] hover:bg-zinc-100 transition-all duration-200 shadow-xl shadow-black/30">
              Create your first board
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </Link>
          <p className="text-[12px] text-zinc-700 mt-4">Free forever. No credit card required.</p>
        </Reveal>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-zinc-800/60 py-8 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-violet-600 flex items-center justify-center">
              <MessageSquare size={10} className="text-white" />
            </div>
            <span className="text-[13px] font-semibold text-zinc-500">LoopBack</span>
          </div>
          <p className="text-[12px] text-zinc-700">Built for founders who ship things people love.</p>
          <div className="flex items-center gap-4 text-[12px] text-zinc-600">
            <Link href="/dashboard"><span className="hover:text-zinc-400 cursor-pointer transition-colors">Dashboard</span></Link>
            <Link href="/board/acme-corp"><span className="hover:text-zinc-400 cursor-pointer transition-colors">Demo</span></Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
