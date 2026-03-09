import { useRoute } from "wouter";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send, Bug, Zap, Lightbulb, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { useProjectBySlug } from "@/hooks/use-projects";
import { useFeedbacks, useCreateFeedback } from "@/hooks/use-feedbacks";
import { FeedbackCard } from "@/components/feedback-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const submitSchema = z.object({
  title: z.string().min(5, "Title needs to be descriptive (at least 5 chars)"),
  description: z.string().min(10, "Please provide more details (at least 10 chars)"),
  type: z.enum(["bug", "feature", "idea"], { required_error: "Please select a type" }),
});

type SubmitForm = z.infer<typeof submitSchema>;

export default function PublicBoard() {
  const [, params] = useRoute("/board/:slug");
  const slug = params?.slug;
  
  // MOCK USER: In a real integration, this would be passed via query params or an SDK
  // We'll simulate this so you can see it working
  const [externalUser] = useState({
    id: "user_123",
    name: "John Doe",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=John",
    email: "john@example.com"
  });

  const { data: project, isLoading: isProjectLoading, error: projectError } = useProjectBySlug(slug);
  const { data: feedbacks, isLoading: isFeedbacksLoading } = useFeedbacks(project?.id, externalUser.id);
  const { mutate: createFeedback, isPending } = useCreateFeedback(project?.id || 0);
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<string>("all");

  const form = useForm<SubmitForm>({
    resolver: zodResolver(submitSchema),
    defaultValues: { title: "", description: "", type: "idea" },
  });

  if (isProjectLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><div className="animate-pulse w-8 h-8 rounded-full bg-primary/20"></div></div>;
  }

  if (projectError || !project) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-center">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <MessageSquare className="text-muted-foreground" size={24} />
        </div>
        <h1 className="text-2xl font-bold mb-2">Board not found</h1>
        <p className="text-muted-foreground">The feedback board you're looking for doesn't exist.</p>
      </div>
    );
  }

  const onSubmit = (data: SubmitForm) => {
    if (!project?.id) return;
    createFeedback({
      ...data,
      externalUserId: externalUser.id,
      externalUserName: externalUser.name,
      externalUserEmail: externalUser.email,
      externalUserAvatar: externalUser.avatar
    }, {
      onSuccess: () => {
        toast({ title: "Feedback submitted!", description: "Thank you for your input." });
        form.reset();
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    });
  };

  const filteredFeedbacks = feedbacks?.filter(f => activeTab === "all" ? true : f.type === activeTab) || [];

  return (
    <div className="min-h-screen bg-[#FDFDFD] font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40 shadow-sm/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold shadow-sm">
              {project.name.charAt(0).toUpperCase()}
            </div>
            <h1 className="font-semibold text-lg tracking-tight">{project.name} Feedback</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold">{externalUser.name}</p>
              <p className="text-[10px] text-muted-foreground">{externalUser.email}</p>
            </div>
            <img src={externalUser.avatar} className="w-8 h-8 rounded-full border" alt="" />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Left Column: Submission Form */}
          <div className="lg:col-span-4 lg:order-2">
            <div className="bg-white border rounded-2xl shadow-sm p-6 sticky top-24">
              <h2 className="text-lg font-semibold mb-1">Submit Feedback</h2>
              <p className="text-sm text-muted-foreground mb-6">Help us improve by sharing your ideas and reporting issues.</p>
              
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-3">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Feedback Type</Label>
                  <RadioGroup 
                    defaultValue="idea" 
                    onValueChange={(v) => form.setValue("type", v as any)}
                    className="grid grid-cols-3 gap-2"
                  >
                    <div>
                      <RadioGroupItem value="idea" id="idea" className="peer sr-only" />
                      <Label
                        htmlFor="idea"
                        className="flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-transparent p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-amber-500 peer-data-[state=checked]:bg-amber-50 cursor-pointer transition-all"
                      >
                        <Lightbulb className="mb-2 h-5 w-5 text-amber-500" />
                        <span className="text-xs font-medium">Idea</span>
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="feature" id="feature" className="peer sr-only" />
                      <Label
                        htmlFor="feature"
                        className="flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-transparent p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-blue-500 peer-data-[state=checked]:bg-blue-50 cursor-pointer transition-all"
                      >
                        <Zap className="mb-2 h-5 w-5 text-blue-500" />
                        <span className="text-xs font-medium">Feature</span>
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="bug" id="bug" className="peer sr-only" />
                      <Label
                        htmlFor="bug"
                        className="flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-transparent p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-destructive peer-data-[state=checked]:bg-destructive/10 cursor-pointer transition-all"
                      >
                        <Bug className="mb-2 h-5 w-5 text-destructive" />
                        <span className="text-xs font-medium">Bug</span>
                      </Label>
                    </div>
                  </RadioGroup>
                  {form.formState.errors.type && <p className="text-xs text-destructive">{form.formState.errors.type.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title" className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Title</Label>
                  <Input 
                    id="title" 
                    placeholder="Short, descriptive title" 
                    className="rounded-lg bg-secondary/30 focus-visible:bg-transparent transition-colors"
                    {...form.register("title")}
                  />
                  {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Details</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Provide more context..." 
                    className="min-h-[120px] resize-none rounded-lg bg-secondary/30 focus-visible:bg-transparent transition-colors"
                    {...form.register("description")}
                  />
                  {form.formState.errors.description && <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>}
                </div>

                <Button type="submit" disabled={isPending} className="w-full h-11 rounded-xl font-medium shadow-sm hover:shadow-md transition-all">
                  {isPending ? "Submitting..." : <><Send size={16} className="mr-2" /> Submit Feedback</>}
                </Button>
              </form>
            </div>
          </div>

          {/* Right Column: Feedback List */}
          <div className="lg:col-span-8 lg:order-1 space-y-6">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
              {['all', 'idea', 'feature', 'bug'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200
                    ${activeTab === tab 
                      ? 'bg-foreground text-background shadow-sm' 
                      : 'bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground'
                    }`}
                >
                  <span className="capitalize">{tab}</span>
                  {tab === 'all' && feedbacks && <span className="ml-1.5 opacity-70">({feedbacks.length})</span>}
                  {tab !== 'all' && feedbacks && <span className="ml-1.5 opacity-70">({feedbacks.filter(f => f.type === tab).length})</span>}
                </button>
              ))}
            </div>

            {isFeedbacksLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <div key={i} className="h-32 bg-white border rounded-xl animate-pulse"></div>) /* Replace with skeletons */}
              </div>
            ) : filteredFeedbacks.length === 0 ? (
              <div className="py-24 text-center">
                <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="text-muted-foreground" size={24} />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-1">It's quiet here</h3>
                <p className="text-muted-foreground text-sm">Be the first to share feedback for {project.name}.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence>
                  {filteredFeedbacks.map((feedback) => (
                    <FeedbackCard key={feedback.id} feedback={feedback} isBoardView={true} externalUser={externalUser} />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
          
        </div>
      </main>
      
      <div className="py-8 text-center border-t mt-12 bg-white">
        <p className="text-xs text-muted-foreground">Powered by <a href="/" className="font-semibold hover:text-primary transition-colors">LoopBack</a></p>
      </div>
    </div>
  );
}
