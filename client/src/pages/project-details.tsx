import { useRoute, Link } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardLayout } from "@/components/layout";
import { useProject } from "@/hooks/use-projects";
import { useFeedbacks } from "@/hooks/use-feedbacks";
import { FeedbackCard } from "@/components/feedback-card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Copy, Code, Inbox, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function ProjectDetails() {
  const [, params] = useRoute("/dashboard/project/:id");
  const projectId = params?.id;
  const { data: project, isLoading: isProjectLoading } = useProject(projectId);
  const { data: feedbacks, isLoading: isFeedbacksLoading } = useFeedbacks(projectId);
  const { toast } = useToast();
  const [filter, setFilter] = useState<string>("all");

  if (isProjectLoading) {
    return <DashboardLayout><div className="flex justify-center p-12"><div className="animate-pulse w-8 h-8 rounded-full bg-primary/20"></div></div></DashboardLayout>;
  }

  if (!project) {
    return <DashboardLayout><div className="text-center p-12 text-muted-foreground">Project not found</div></DashboardLayout>;
  }

  const publicUrl = `${window.location.origin}/board/${project.slug}`;
  const iframeCode = `<iframe src="${publicUrl}" width="100%" height="600" style="border:none; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);"></iframe>`;

  const copyToClipboard = (text: string, description: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description });
  };

  const filteredFeedbacks = feedbacks?.filter(f => filter === "all" ? true : f.status === filter) || [];

  return (
    <DashboardLayout>
      <div className="mb-6">
        <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mb-4 transition-colors">
          <ArrowLeft size={14} /> Back to Projects
        </Link>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
            <p className="text-muted-foreground mt-1 text-sm flex items-center gap-2">
              <span className="bg-secondary px-2 py-0.5 rounded font-mono text-xs">/{project.slug}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href={`/board/${project.slug}`} target="_blank">
              <Button variant="outline" className="rounded-lg shadow-sm bg-background">
                <ExternalLink size={16} className="mr-2" /> View Public Board
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <Tabs defaultValue="feedbacks" className="space-y-6">
        <TabsList className="bg-muted/50 p-1 rounded-lg">
          <TabsTrigger value="feedbacks" className="rounded-md px-6">Feedbacks</TabsTrigger>
          <TabsTrigger value="embed" className="rounded-md px-6">Embed & Share</TabsTrigger>
        </TabsList>

        <TabsContent value="feedbacks" className="space-y-6 animate-in fade-in-50 duration-500">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-2 px-2 sm:mx-0 sm:px-0 scrollbar-hide">
            {['all', 'new', 'in-progress', 'completed'].map((status) => (
              <Button
                key={status}
                variant={filter === status ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setFilter(status)}
                className={`rounded-full capitalize ${filter === status ? 'shadow-sm font-medium' : 'text-muted-foreground'}`}
              >
                {status}
                {status === 'all' && feedbacks && <span className="ml-1.5 text-xs opacity-60">({feedbacks.length})</span>}
                {status !== 'all' && feedbacks && <span className="ml-1.5 text-xs opacity-60">({feedbacks.filter(f => f.status === status).length})</span>}
              </Button>
            ))}
          </div>

          {isFeedbacksLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => <div key={i} className="h-24 bg-card border rounded-xl animate-pulse"></div>)}
            </div>
          ) : filteredFeedbacks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-card/50 border border-dashed rounded-2xl">
              <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
                <Inbox className="text-muted-foreground" size={24} />
              </div>
              <h3 className="text-lg font-medium mb-1">No feedbacks found</h3>
              <p className="text-muted-foreground text-sm">When users submit feedback on your public board, it will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredFeedbacks.map((feedback) => (
                <FeedbackCard key={feedback.id} feedback={feedback} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="embed" className="animate-in fade-in-50 duration-500 space-y-6">
          <Card className="border-border/60 shadow-sm rounded-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <ExternalLink className="text-muted-foreground" size={20} /> Public Link
              </CardTitle>
              <CardDescription>Share this direct link with your users or link it from your app navigation.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <code className="flex-1 bg-muted p-3 rounded-lg text-sm truncate font-mono border">
                  {publicUrl}
                </code>
                <Button onClick={() => copyToClipboard(publicUrl, "Link copied to clipboard")} variant="secondary" className="rounded-lg shadow-sm">
                  <Copy size={16} className="mr-2" /> Copy
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm rounded-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Code className="text-muted-foreground" size={20} /> Embed via Iframe
              </CardTitle>
              <CardDescription>Drop this snippet directly into your HTML, Notion doc, or CMS to embed the board.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <pre className="bg-[#1c1c1c] text-[#d4d4d4] p-4 rounded-lg text-sm overflow-x-auto border font-mono">
                  <code>{iframeCode}</code>
                </pre>
                <Button 
                  size="sm"
                  onClick={() => copyToClipboard(iframeCode, "Iframe code copied to clipboard")} 
                  className="absolute top-3 right-3 rounded-md bg-white/10 hover:bg-white/20 text-white border-0 shadow-none"
                >
                  <Copy size={14} className="mr-1.5" /> Copy Code
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
