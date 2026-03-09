import { type Feedback, type Comment } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { Bug, Lightbulb, Zap, Clock, CheckCircle2, Circle, ThumbsUp, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUpdateFeedback, useVoteFeedback, useComments, useCreateComment } from "@/hooks/use-feedbacks";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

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
  feedback: Feedback & { voteCount?: number; userHasVoted?: boolean };
  isBoardView?: boolean;
  externalUser?: { id: string; name: string; avatar?: string; email?: string };
}

export function FeedbackCard({ feedback, isBoardView = false, externalUser }: FeedbackCardProps) {
  const { mutate: updateFeedback, isPending: isUpdating } = useUpdateFeedback();
  const { mutate: vote, isPending: isVoting } = useVoteFeedback(feedback.projectId);
  const { data: comments = [] } = useComments(feedback.id);
  const { mutate: addComment, isPending: isCommenting } = useCreateComment(feedback.id);
  const { toast } = useToast();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  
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

  const handleVote = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!externalUser?.id) {
      toast({ title: "Authentication required", description: "Please sign in to vote.", variant: "destructive" });
      return;
    }
    vote({ id: feedback.id, externalUserId: externalUser.id });
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    if (!externalUser?.name && !isBoardView) {
       // If in dashboard, founder is commenting
       addComment({
         content: commentText,
         authorName: "Founder",
         isFounder: 1
       }, {
         onSuccess: () => {
           setCommentText("");
           toast({ title: "Comment added" });
         }
       });
       return;
    }

    if (!externalUser?.id) {
      toast({ title: "Authentication required", description: "Please sign in to comment.", variant: "destructive" });
      return;
    }

    addComment({
      content: commentText,
      authorName: externalUser.name,
      authorAvatar: externalUser.avatar,
      isFounder: 0
    }, {
      onSuccess: () => {
        setCommentText("");
        toast({ title: "Comment added" });
      }
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl border shadow-sm hover:shadow-md transition-all duration-300 group overflow-hidden"
    >
      <div className="p-5">
        <div className="flex items-start gap-4">
          {isBoardView && (
            <div className="flex flex-col items-center gap-1">
              <Button 
                variant={feedback.userHasVoted ? "default" : "outline"}
                size="sm"
                className={`flex-col h-14 w-12 rounded-lg gap-0 ${feedback.userHasVoted ? 'bg-primary text-primary-foreground' : 'hover:bg-primary/5 hover:text-primary'}`}
                onClick={handleVote}
                disabled={isVoting}
              >
                <ThumbsUp size={16} className={feedback.userHasVoted ? 'fill-current' : ''} />
                <span className="text-sm font-bold">{feedback.voteCount || 0}</span>
              </Button>
            </div>
          )}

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
            <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">{feedback.description}</p>
            
            <div className="mt-4 flex items-center gap-4">
              <button 
                onClick={() => setShowComments(!showComments)}
                className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <MessageCircle size={14} />
                {comments.length} Comments
              </button>
            </div>
          </div>
          
          {isBoardView ? (
            <div className="flex-shrink-0 flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-secondary/50 px-2.5 py-1 rounded-md self-start">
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
            <div className="flex-shrink-0 w-[140px] self-start" onClick={e => e.stopPropagation()}>
              <Select 
                value={feedback.status} 
                onValueChange={handleStatusChange}
                disabled={isUpdating}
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
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="border-t bg-secondary/10"
          >
            <div className="p-5 space-y-4">
              <div className="space-y-3">
                {comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold overflow-hidden shrink-0">
                      {comment.authorAvatar ? <img src={comment.authorAvatar} alt="" /> : comment.authorName.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold">{comment.authorName}</span>
                        {comment.isFounder === 1 && <Badge variant="secondary" className="text-[10px] h-4 px-1">Founder</Badge>}
                        <span className="text-[10px] text-muted-foreground">{formatDistanceToNow(new Date(comment.createdAt || new Date()), { addSuffix: true })}</span>
                      </div>
                      <p className="text-sm text-foreground/80">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold shrink-0">
                  {externalUser?.name?.charAt(0) || "F"}
                </div>
                <div className="flex-1 space-y-2">
                  <Textarea 
                    placeholder="Add a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="min-h-[80px] text-sm"
                  />
                  <Button size="sm" onClick={handleAddComment} disabled={isCommenting}>
                    Post Comment
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
