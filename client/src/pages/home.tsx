import { Link } from "wouter";
import { ArrowRight, MessageSquare, Zap, Target, Layout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <header className="w-full px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
            <MessageSquare size={16} />
          </div>
          <span className="font-bold text-xl tracking-tight">LoopBack</span>
        </div>
        <Link href="/dashboard">
          <Button variant="ghost" className="font-medium hover-elevate">
            Dashboard
          </Button>
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 max-w-4xl mx-auto py-20 lg:py-32">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm font-medium mb-8 border border-border/50 shadow-sm"
        >
          <span className="flex h-2 w-2 rounded-full bg-blue-500"></span>
          Spin up a feedback page in seconds
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-6 leading-tight"
        >
          Stop guessing. <br className="hidden md:block"/>
          Start <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">listening.</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed"
        >
          A beautiful, embeddable feedback board for your product. Collect feature requests, bug reports, and ideas directly from your users without writing a single line of backend code.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
        >
          <Link href="/dashboard" className="w-full sm:w-auto">
            <Button size="lg" className="w-full text-base h-12 px-8 rounded-xl shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 active:translate-y-0">
              Get Started <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
          <Button size="lg" variant="outline" className="w-full sm:w-auto text-base h-12 px-8 rounded-xl bg-background">
            View Demo
          </Button>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-left"
        >
          <div className="p-6 rounded-2xl bg-card border shadow-sm">
            <Zap className="w-8 h-8 text-amber-500 mb-4" />
            <h3 className="font-semibold text-lg mb-2">Setup in seconds</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">Create a project, get your unique slug, and share the link. It's really that simple.</p>
          </div>
          <div className="p-6 rounded-2xl bg-card border shadow-sm">
            <Layout className="w-8 h-8 text-blue-500 mb-4" />
            <h3 className="font-semibold text-lg mb-2">Embed anywhere</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">Drop an iframe into your app or notion doc and collect feedback where your users already are.</p>
          </div>
          <div className="p-6 rounded-2xl bg-card border shadow-sm">
            <Target className="w-8 h-8 text-emerald-500 mb-4" />
            <h3 className="font-semibold text-lg mb-2">Prioritize perfectly</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">Sort bugs from features. Move items from new to in-progress to completed effortlessly.</p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
