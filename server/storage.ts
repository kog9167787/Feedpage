import { db } from "./db";
import { 
  projects, 
  feedbacks,
  type Project,
  type InsertProject,
  type Feedback,
  type InsertFeedback,
  type UpdateFeedbackRequest
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getProjects(): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  getProjectBySlug(slug: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  
  getFeedbacksByProjectId(projectId: number): Promise<Feedback[]>;
  createFeedback(projectId: number, feedback: Omit<InsertFeedback, "projectId">): Promise<Feedback>;
  updateFeedback(id: number, updates: UpdateFeedbackRequest): Promise<Feedback>;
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

  async getFeedbacksByProjectId(projectId: number): Promise<Feedback[]> {
    return await db.select().from(feedbacks).where(eq(feedbacks.projectId, projectId));
  }

  async createFeedback(projectId: number, feedback: Omit<InsertFeedback, "projectId">): Promise<Feedback> {
    const [newFeedback] = await db.insert(feedbacks).values({ ...feedback, projectId }).returning();
    return newFeedback;
  }

  async updateFeedback(id: number, updates: UpdateFeedbackRequest): Promise<Feedback> {
    const [updatedFeedback] = await db.update(feedbacks).set(updates).where(eq(feedbacks.id, id)).returning();
    return updatedFeedback;
  }
}

export const storage = new DatabaseStorage();
