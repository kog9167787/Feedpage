import { db } from "./db";
import { 
  projects, 
  feedbacks,
  comments,
  votes,
  type Project,
  type InsertProject,
  type Feedback,
  type InsertFeedback,
  type UpdateFeedbackRequest,
  type Comment,
  type InsertComment
} from "@shared/schema";
import { eq, and, count } from "drizzle-orm";

export interface IStorage {
  getProjects(): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  getProjectBySlug(slug: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  
  getFeedbacksByProjectId(projectId: number, externalUserId?: string): Promise<(Feedback & { voteCount: number; userHasVoted: boolean })[]>;
  createFeedback(projectId: number, feedback: Omit<InsertFeedback, "projectId">): Promise<Feedback>;
  updateFeedback(id: number, updates: UpdateFeedbackRequest): Promise<Feedback>;
  
  toggleVote(feedbackId: number, externalUserId: string): Promise<{ success: boolean; voteCount: number }>;
  
  getComments(feedbackId: number): Promise<Comment[]>;
  createComment(feedbackId: number, comment: Omit<InsertComment, "feedbackId">): Promise<Comment>;
}

export class DatabaseStorage implements IStorage {
  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects);
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async getProjectBySlug(slug: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.slug, slug));
    return project;
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async getFeedbacksByProjectId(projectId: number, externalUserId?: string): Promise<(Feedback & { voteCount: number; userHasVoted: boolean })[]> {
    const rows = await db.select().from(feedbacks).where(eq(feedbacks.projectId, projectId));
    
    const feedbackWithVotes = await Promise.all(rows.map(async (f) => {
      const voteResults = await db.select({ count: count() }).from(votes).where(eq(votes.feedbackId, f.id));
      const voteCount = Number(voteResults[0]?.count || 0);
      
      let userHasVoted = false;
      if (externalUserId) {
        const userVote = await db.select().from(votes).where(
          and(eq(votes.feedbackId, f.id), eq(votes.externalUserId, externalUserId))
        );
        userHasVoted = userVote.length > 0;
      }
      
      return { ...f, voteCount, userHasVoted };
    }));
    
    return feedbackWithVotes;
  }

  async createFeedback(projectId: number, feedback: Omit<InsertFeedback, "projectId">): Promise<Feedback> {
    const [newFeedback] = await db.insert(feedbacks).values({ ...feedback, projectId }).returning();
    return newFeedback;
  }

  async updateFeedback(id: number, updates: UpdateFeedbackRequest): Promise<Feedback> {
    const [updatedFeedback] = await db.update(feedbacks).set(updates).where(eq(feedbacks.id, id)).returning();
    return updatedFeedback;
  }

  async toggleVote(feedbackId: number, externalUserId: string): Promise<{ success: boolean; voteCount: number }> {
    const existing = await db.select().from(votes).where(
      and(eq(votes.feedbackId, feedbackId), eq(votes.externalUserId, externalUserId))
    );
    
    if (existing.length > 0) {
      await db.delete(votes).where(
        and(eq(votes.feedbackId, feedbackId), eq(votes.externalUserId, externalUserId))
      );
    } else {
      await db.insert(votes).values({ feedbackId, externalUserId });
    }
    
    const voteResults = await db.select({ count: count() }).from(votes).where(eq(votes.feedbackId, feedbackId));
    return { success: true, voteCount: Number(voteResults[0]?.count || 0) };
  }

  async getComments(feedbackId: number): Promise<Comment[]> {
    return await db.select().from(comments).where(eq(comments.feedbackId, feedbackId));
  }

  async createComment(feedbackId: number, comment: Omit<InsertComment, "feedbackId">): Promise<Comment> {
    const [newComment] = await db.insert(comments).values({ ...comment, feedbackId }).returning();
    return newComment;
  }
}

export const storage = new DatabaseStorage();
