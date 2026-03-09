import { type Feedback } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { Bug, Lightbulb, Zap, Clock, CheckCircle2, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUpdateFeedback } from "@/hooks/use-feedbacks";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const typeConfig = {
  bug: { icon: Bug, color: "text-destructive", bg: "bg-destructive/10 border-destructive/20" },
  feature: { icon: Zap, color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/20" },
  idea: { icon: Lightbulb, color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20" },
} as const;

const statusConfig = {
  new: { icon: Circle, label: "New" },
  "in-progress": { icon: Clock, label: "In Progress" },
  completed: { icon: CheckCircle2, label: "Completed" },
} as const;

interface FeedbackCardProps {
  feedback: Feedback;
  isBoardView?: boolean;
}

export function FeedbackCard({ feedback, isBoardView = false }: FeedbackCardProps) {
  const { mutate: updateFeedback, isPending } = useUpdateFeedback();
  const { toast } = useToast();
  
  const TypeIcon = typeConfig[feedback.type as keyof typeof typeConfig]?.icon || Lightbulb;
  const typeStyles = typeConfig[feedback.type as keyof typeof typeConfig] || typeConfig.idea;
  
  const handleStatusChange = (newStatus: string) => {
    updateFeedback(
      { id: feedback.id, projectId: feedback.projectId, status: newStatus },
      {
        onSuccess: () => {
          toast({ title: "Status updated", description: `Feedback moved to ${newStatus}` });
        },
        onError: (err) => {
          toast({ title: "Error", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl p-5 border shadow-sm hover:shadow-md transition-all duration-300 group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className={`${typeStyles.bg} ${typeStyles.color} border gap-1.5 py-0.5 rounded-full font-medium`}>
              <TypeIcon size={12} />
              <span className="capitalize">{feedback.type}</span>
            </Badge>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(feedback.createdAt || new Date()), { addSuffix: true })}
            </span>
          </div>
          <h3 className="text-base font-semibold text-foreground mb-1.5 leading-snug">{feedback.title}</h3>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed line-clamp-3 group-hover:line-clamp-none transition-all duration-300">{feedback.description}</p>
        </div>
        
        {isBoardView ? (
          <div className="flex-shrink-0 flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-secondary/50 px-2.5 py-1 rounded-md">
            {(() => {
              const StatusIcon = statusConfig[feedback.status as keyof typeof statusConfig]?.icon || Circle;
              return (
                <>
                  <StatusIcon size={14} className={feedback.status === 'completed' ? 'text-green-500' : feedback.status === 'in-progress' ? 'text-amber-500' : ''} />
                  {statusConfig[feedback.status as keyof typeof statusConfig]?.label || feedback.status}
                </>
              );
            })()}
          </div>
        ) : (
          <div className="flex-shrink-0 w-[140px]" onClick={e => e.stopPropagation()}>
            <Select 
              value={feedback.status} 
              onValueChange={handleStatusChange}
              disabled={isPending}
            >
              <SelectTrigger className="h-8 text-xs font-medium bg-transparent hover:bg-secondary/50 transition-colors">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">
                  <div className="flex items-center gap-2">
                    <Circle size={14} className="text-muted-foreground" /> New
                  </div>
                </SelectItem>
                <SelectItem value="in-progress">
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-amber-500" /> In Progress
                  </div>
                </SelectItem>
                <SelectItem value="completed">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-green-500" /> Completed
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
    </motion.div>
  );
}
