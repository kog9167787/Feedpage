import { Link } from "wouter";
import { ArrowRight, MessageSquare, Zap, Target, Layout, ChevronRight, CheckCircle2, Star, Bug, Lightbulb, ThumbsUp, MessageCircle, BarChart3, Shield, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

function RevealSection({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const MOCK_FEEDBACKS = [
  { id: 1, type: "feature", title: "Dark mode support", description: "Would love a dark theme option for late-night sessions.", votes: 142, comments: 8, status: "in-progress" },
  { id: 2, type: "bug", title: "Login fails on mobile Safari", description: "Users on iPhone can't complete OAuth flow.", votes: 89, comments: 12, status: "new" },
  { id: 3, type: "idea", title: "AI-powered summaries", description: "Weekly digest of top feedback trends sent to my email.", votes: 201, comments: 21, status: "new" },
];

const typeColors: Record<string, string> = {
  feature: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  bug: "bg-red-500/15 text-red-400 border-red-500/30",
  idea: "bg-amber-500/15 text-amber-400 border-amber-500/30",
};

const typeIcons: Record<string, React.ReactNode> = {
  feature: <Zap size={10} />,
  bug: <Bug size={10} />,
  idea: <Lightbulb size={10} />,
};

const statusColors: Record<string, string> = {
  new: "bg-slate-500/20 text-slate-400",
  "in-progress": "bg-amber-500/20 text-amber-400",
  completed: "bg-emerald-500/20 text-emerald-400",
};

function MockFeedbackCard({ feedback, delay }: { feedback: typeof MOCK_FEEDBACKS[0]; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.04] border border-white/[0.07] hover:bg-white/[0.07] transition-colors"
    >
      <div className="flex flex-col items-center gap-0.5 pt-0.5">
        <button className="flex flex-col items-center p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-violet-400 transition-colors">
          <ThumbsUp size={12} />
          <span className="text-[10px] font-bold mt-0.5">{feedback.votes}</span>
        </button>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
          <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold border ${typeColors[feedback.type]}`}>
            {typeIcons[feedback.type]}
            <span className="capitalize">{feedback.type}</span>
          </span>
          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-medium ${statusColors[feedback.status]}`}>
            {feedback.status === "in-progress" ? "In Progress" : feedback.status === "new" ? "New" : "Completed"}
          </span>
        </div>
        <p className="text-sm font-semibold text-white/90 leading-snug">{feedback.title}</p>
        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{feedback.description}</p>
        <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-600">
          <span className="flex items-center gap-1"><MessageCircle size={10} /> {feedback.comments} comments</span>
        </div>
      </div>
    </motion.div>
  );
}

function MockBrowserWindow() {
  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div className="absolute -inset-3 rounded-3xl bg-violet-500/10 blur-2xl" />
      <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/60 bg-[#0d0d12]">
        {/* Browser chrome */}
        <div className="bg-[#111118] px-4 py-3 flex items-center gap-2 border-b border-white/[0.06]">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-amber-500/70" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
          </div>
          <div className="flex-1 mx-4">
            <div className="bg-white/[0.06] rounded-md px-3 py-1 text-[11px] text-slate-500 font-mono flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              loopback.app/board/acme-corp
            </div>
          </div>
        </div>
        {/* Board content */}
        <div className="p-4 space-y-2.5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-lg bg-violet-500 flex items-center justify-center">
              <MessageSquare size={12} className="text-white" />
            </div>
            <span className="text-sm font-bold text-white">Acme Corp Feedback</span>
            <div className="ml-auto flex gap-1.5">
              {["All", "Ideas", "Bugs", "Features"].map((t) => (
                <span key={t} className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${t === "All" ? "bg-violet-500/30 text-violet-300 border border-violet-500/30" : "text-slate-500 hover:text-slate-300"}`}>{t}</span>
              ))}
            </div>
          </div>
          {MOCK_FEEDBACKS.map((fb, i) => (
            <MockFeedbackCard key={fb.id} feedback={fb} delay={0.3 + i * 0.12} />
          ))}
        </div>
      </div>
    </div>
  );
}

const FEATURES = [
  {
    icon: <Zap size={20} className="text-amber-400" />,
    bg: "bg-amber-500/10 border-amber-500/20",
    title: "Up and running in 60 seconds",
    desc: "Create a project, share your unique link. Zero config, zero backend. Works instantly.",
  },
  {
    icon: <Layout size={20} className="text-violet-400" />,
    bg: "bg-violet-500/10 border-violet-500/20",
    title: "React component or iframe",
    desc: "Drop in a single React component or iframe. Pass user data via props. Done.",
  },
  {
    icon: <BarChart3 size={20} className="text-blue-400" />,
    bg: "bg-blue-500/10 border-blue-500/20",
    title: "Smart prioritization",
    desc: "Let your users vote. The most wanted features bubble up. You focus on what matters.",
  },
  {
    icon: <MessageCircle size={20} className="text-emerald-400" />,
    bg: "bg-emerald-500/10 border-emerald-500/20",
    title: "Threaded conversations",
    desc: "Reply to feedback with a 'Founder' badge. Show users you're listening and responsive.",
  },
  {
    icon: <Target size={20} className="text-pink-400" />,
    bg: "bg-pink-500/10 border-pink-500/20",
    title: "Track every status",
    desc: "Move items from New → In Progress → Completed. Users see the journey their idea took.",
  },
  {
    icon: <Shield size={20} className="text-cyan-400" />,
    bg: "bg-cyan-500/10 border-cyan-500/20",
    title: "User identity built-in",
    desc: "Pass userId, name, avatar from your app. Every piece of feedback is attributed automatically.",
  },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Create a project", desc: "Sign in to LoopBack and create a project in 10 seconds. You get a unique project slug instantly." },
  { step: "02", title: "Embed on your app", desc: "Drop in an iframe or our React component. Pass your user's info via props — we handle the rest." },
  { step: "03", title: "Collect & act", desc: "Watch feedback pour in. Prioritize by votes, respond with founder replies, ship what your users want." },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#080810] text-white overflow-x-hidden font-sans">

      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="absolute inset-0 bg-[#080810]/80 backdrop-blur-xl -z-10 border-b border-white/[0.05]" style={{ left: '-100vw', right: '-100vw' }} />
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <MessageSquare size={15} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">LoopBack</span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white font-medium hidden sm:inline-flex">
              Dashboard
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button size="sm" className="bg-violet-600 hover:bg-violet-500 text-white border-0 shadow-lg shadow-violet-500/20 font-medium rounded-lg">
              Get Started <ArrowRight size={14} className="ml-1" />
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-36 pb-20 px-6 flex flex-col items-center text-center">
        {/* Gradient orbs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />
        <div className="absolute top-20 left-1/4 w-[400px] h-[300px] rounded-full bg-indigo-600/10 blur-[100px] pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-[300px] h-[250px] rounded-full bg-pink-600/08 blur-[100px] pointer-events-none" />

        <motion.div
          custom={0}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.1] text-xs font-medium text-slate-300 mb-8"
        >
          <span className="flex h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_6px_2px_rgba(167,139,250,0.5)]" />
          Built for indie hackers and growing teams
          <ChevronRight size={12} className="text-slate-500" />
        </motion.div>

        <motion.h1
          custom={1}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.05] mb-6 max-w-4xl"
        >
          Your users are talking.
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400">
            Are you listening?
          </span>
        </motion.h1>

        <motion.p
          custom={2}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="text-lg text-slate-400 max-w-xl leading-relaxed mb-10"
        >
          Spin up a beautiful, embeddable feedback board in under a minute. Collect bugs, feature requests, and ideas — with votes, comments, and user identity built right in.
        </motion.p>

        <motion.div
          custom={3}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="flex flex-col sm:flex-row items-center gap-3"
        >
          <Link href="/dashboard">
            <Button className="bg-violet-600 hover:bg-violet-500 text-white border-0 h-12 px-7 text-base rounded-xl shadow-xl shadow-violet-500/25 font-semibold">
              Start collecting feedback
              <ArrowRight size={16} className="ml-2" />
            </Button>
          </Link>
          <Link href="/board/acme-corp">
            <Button variant="outline" className="h-12 px-7 text-base rounded-xl border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 font-medium">
              See live demo
            </Button>
          </Link>
        </motion.div>

        <motion.div
          custom={4}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="flex items-center gap-6 mt-10 text-sm text-slate-500"
        >
          {["Free to get started", "No backend needed", "Ships in 60 seconds"].map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-emerald-500" />
              {t}
            </span>
          ))}
        </motion.div>

        {/* Product Preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mt-20 w-full max-w-2xl"
        >
          <MockBrowserWindow />
        </motion.div>
      </section>

      {/* Social proof numbers */}
      <RevealSection>
        <section className="py-16 px-6 border-y border-white/[0.06]">
          <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "< 60s", label: "Time to first board" },
              { value: "3 types", label: "Bug, Feature, Idea" },
              { value: "∞", label: "Feedbacks, no limits" },
              { value: "100%", label: "Data ownership" },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-3xl md:text-4xl font-bold text-white mb-1">{s.value}</p>
                <p className="text-sm text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
        </section>
      </RevealSection>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <RevealSection className="text-center mb-16">
            <p className="text-xs font-semibold tracking-widest uppercase text-violet-400 mb-3">Everything included</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">
              Everything you need,<br />nothing you don't.
            </h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">
              A complete feedback system out of the box. No janky DIY solutions. No months of engineering time.
            </p>
          </RevealSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <RevealSection key={f.title}>
                <motion.div
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                  className="relative p-6 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.14] hover:bg-white/[0.05] transition-all duration-300"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border mb-4 ${f.bg}`}>
                    {f.icon}
                  </div>
                  <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                </motion.div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 bg-white/[0.02] border-y border-white/[0.05]">
        <div className="max-w-5xl mx-auto">
          <RevealSection className="text-center mb-16">
            <p className="text-xs font-semibold tracking-widest uppercase text-violet-400 mb-3">Simple by design</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">
              How it works
            </h2>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((step, i) => (
              <RevealSection key={step.step}>
                <div className="relative">
                  {i < HOW_IT_WORKS.length - 1 && (
                    <div className="absolute top-6 left-[calc(50%+3rem)] right-0 h-px bg-gradient-to-r from-white/10 to-transparent hidden md:block" />
                  )}
                  <div className="flex flex-col items-center md:items-start text-center md:text-left">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600/20 to-indigo-600/20 border border-violet-500/30 flex items-center justify-center mb-4">
                      <span className="text-sm font-bold text-violet-400">{step.step}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* Code embed preview */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <RevealSection>
              <p className="text-xs font-semibold tracking-widest uppercase text-violet-400 mb-3">Developer friendly</p>
              <h2 className="text-4xl font-bold tracking-tight text-white mb-4">
                One iframe.<br />Infinite feedback.
              </h2>
              <p className="text-slate-400 leading-relaxed mb-6">
                Drop a single line into your app. Pass your authenticated user's information so every submission is attributed and trackable. That's all your team needs to write.
              </p>
              <div className="space-y-3">
                {["Zero backend code to write", "Auto-attributes to real users", "Works in any stack"].map((item) => (
                  <div key={item} className="flex items-center gap-2.5 text-sm text-slate-300">
                    <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </RevealSection>

            <RevealSection>
              <div className="relative">
                <div className="absolute -inset-2 rounded-2xl bg-violet-500/5 blur-xl" />
                <div className="relative bg-[#0d0d14] border border-white/[0.08] rounded-2xl overflow-hidden shadow-2xl">
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06] bg-white/[0.03]">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
                    <span className="ml-2 text-xs text-slate-600 font-mono">FeedbackPage.tsx</span>
                  </div>
                  <div className="p-5 font-mono text-sm leading-relaxed">
                    <div className="text-slate-600">{"// Embed it anywhere in your React app"}</div>
                    <div className="mt-2">
                      <span className="text-violet-400">{"<"}</span>
                      <span className="text-blue-400">iframe</span>
                    </div>
                    <div className="ml-4 text-slate-400">
                      <div><span className="text-emerald-400">src</span><span className="text-white">{"={"}</span><span className="text-amber-300">{"`"}</span></div>
                      <div className="ml-4 text-amber-300">{"https://loopback.app/board/"}</div>
                      <div className="ml-4"><span className="text-violet-300">{"${projectSlug}"}</span><span className="text-amber-300">{"`"}</span><span className="text-white">{"}"}</span></div>
                      <div className="mt-1"><span className="text-emerald-400">userId</span><span className="text-white">{"={"}</span><span className="text-slate-300">user.id</span><span className="text-white">{"}"}</span></div>
                      <div><span className="text-emerald-400">name</span><span className="text-white">{"={"}</span><span className="text-slate-300">user.name</span><span className="text-white">{"}"}</span></div>
                      <div><span className="text-emerald-400">avatar</span><span className="text-white">{"={"}</span><span className="text-slate-300">user.avatar</span><span className="text-white">{"}"}</span></div>
                    </div>
                    <div>
                      <span className="text-violet-400">{"/>"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 px-6 relative">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[300px] rounded-full bg-violet-600/10 blur-[100px]" />
        </div>
        <RevealSection className="max-w-2xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-1.5 mb-6">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={16} className="fill-amber-400 text-amber-400" />
            ))}
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">
            Ready to stop guessing<br />and start building?
          </h2>
          <p className="text-slate-400 text-lg mb-10">
            Join founders who ship features users actually want. Set up your first feedback board in under a minute.
          </p>
          <Link href="/dashboard">
            <Button className="bg-violet-600 hover:bg-violet-500 text-white border-0 h-14 px-10 text-lg rounded-xl shadow-2xl shadow-violet-500/30 font-semibold">
              Create your first board
              <ArrowRight size={18} className="ml-2" />
            </Button>
          </Link>
          <p className="text-xs text-slate-600 mt-4">No credit card required. Free forever.</p>
        </RevealSection>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-8 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <MessageSquare size={11} className="text-white" />
            </div>
            <span className="font-bold text-sm text-slate-400">LoopBack</span>
          </div>
          <p className="text-xs text-slate-600">Built for builders who build things people love.</p>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <Link href="/dashboard"><span className="hover:text-slate-400 cursor-pointer transition-colors">Dashboard</span></Link>
            <Link href="/board/acme-corp"><span className="hover:text-slate-400 cursor-pointer transition-colors">Demo</span></Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
