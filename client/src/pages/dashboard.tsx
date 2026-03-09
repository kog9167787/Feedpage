import { useState } from "react";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Settings, ExternalLink, Activity, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

import { DashboardLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { useProjects, useCreateProject } from "@/hooks/use-projects";
import { useToast } from "@/hooks/use-toast";

const createProjectSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z.string().min(2, "Slug must be at least 2 characters").regex(/^[a-z0-9-]+$/, "Only lowercase letters, numbers, and hyphens allowed"),
});

type CreateProjectForm = z.infer<typeof createProjectSchema>;

export default function Dashboard() {
  const { data: projects, isLoading } = useProjects();
  const { mutate: createProject, isPending } = useCreateProject();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const form = useForm<CreateProjectForm>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: "", slug: "" },
  });

  // Auto-generate slug from name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    form.setValue("name", e.target.value);
    if (!form.formState.dirtyFields.slug) {
      const generatedSlug = e.target.value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      form.setValue("slug", generatedSlug);
    }
  };

  const onSubmit = (data: CreateProjectForm) => {
    createProject(data, {
      onSuccess: () => {
        toast({ title: "Success", description: "Project created successfully." });
        setOpen(false);
        form.reset();
      },
      onError: (error) => {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      }
    });
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground mt-1 text-sm">Manage your feedback boards across all products.</p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl shadow-sm">
              <Plus className="w-4 h-4 mr-2" /> New Project
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create new project</DialogTitle>
              <DialogDescription>
                Set up a new feedback board. The slug will be used for your public URL.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Project Name</Label>
                <Input 
                  id="name" 
                  placeholder="e.g. Acme Corp" 
                  {...form.register("name")}
                  onChange={handleNameChange}
                  className="rounded-lg"
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">URL Slug</Label>
                <div className="flex items-center border rounded-lg overflow-hidden bg-muted/30 focus-within:ring-2 focus-within:ring-ring focus-within:border-transparent transition-all">
                  <span className="px-3 text-muted-foreground text-sm border-r bg-muted/50 select-none">loopback.app/</span>
                  <Input 
                    id="slug" 
                    placeholder="acme-corp" 
                    {...form.register("slug")} 
                    className="border-0 focus-visible:ring-0 rounded-none bg-transparent"
                  />
                </div>
                {form.formState.errors.slug && (
                  <p className="text-sm text-destructive">{form.formState.errors.slug.message}</p>
                )}
              </div>
              <DialogFooter className="mt-6">
                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-lg">Cancel</Button>
                <Button type="submit" disabled={isPending} className="rounded-lg">
                  {isPending ? "Creating..." : "Create Project"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-[200px] rounded-2xl bg-card border shadow-sm animate-pulse flex flex-col p-6">
              <div className="h-6 w-1/2 bg-muted rounded mb-2"></div>
              <div className="h-4 w-1/3 bg-muted rounded"></div>
              <div className="mt-auto h-10 w-full bg-muted rounded-lg"></div>
            </div>
          ))}
        </div>
      ) : !projects || projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed rounded-2xl bg-card/50">
          <div className="w-16 h-16 bg-primary/5 text-primary rounded-full flex items-center justify-center mb-4">
            <Activity size={24} />
          </div>
          <h3 className="text-lg font-semibold mb-2">No projects yet</h3>
          <p className="text-muted-foreground max-w-sm mb-6 text-sm">Create your first project to start collecting feedback from your users.</p>
          <Button onClick={() => setOpen(true)} variant="outline" className="rounded-xl">
            Create Project
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, index) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              key={project.id}
            >
              <Card className="h-full flex flex-col overflow-hidden group hover:shadow-md transition-all duration-300 border-border/60">
                <div className="p-6 flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/5 border border-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                      {project.name.charAt(0).toUpperCase()}
                    </div>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                      <Settings size={16} />
                    </Button>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">{project.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                    <span className="bg-secondary px-2 py-0.5 rounded text-xs font-mono">/{project.slug}</span>
                  </div>
                </div>
                
                <div className="px-6 py-4 bg-muted/30 border-t flex items-center justify-between">
                  <span className="text-xs text-muted-foreground font-medium">
                    Added {format(new Date(project.createdAt!), "MMM d, yyyy")}
                  </span>
                  <Link href={`/dashboard/project/${project.id}`}>
                    <Button size="sm" variant="ghost" className="rounded-lg hover:bg-background hover:shadow-sm -mr-2">
                      Manage <ArrowRight size={14} className="ml-1.5" />
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
