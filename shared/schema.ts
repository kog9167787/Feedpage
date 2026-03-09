import { pgTable, text, serial, integer, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: varchar("slug", { length: 50 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const feedbacks = pgTable("feedbacks", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id).notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: varchar("type", { length: 20 }).notNull(), // 'bug', 'feature', 'idea'
  status: varchar("status", { length: 20 }).notNull().default('new'), // 'new', 'in-progress', 'completed'
  // External User Metadata
  externalUserId: text("external_user_id"),
  externalUserName: text("external_user_name"),
  externalUserEmail: text("external_user_email"),
  externalUserAvatar: text("external_user_avatar"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  feedbackId: integer("feedback_id").references(() => feedbacks.id).notNull(),
  content: text("content").notNull(),
  // Can be from founder or external user
  authorName: text("author_name").notNull(),
  authorAvatar: text("author_avatar"),
  isFounder: integer("is_founder").notNull().default(0), // 0 for user, 1 for founder
  createdAt: timestamp("created_at").defaultNow(),
});

export const votes = pgTable("votes", {
  id: serial("id").primaryKey(),
  feedbackId: integer("feedback_id").references(() => feedbacks.id).notNull(),
  externalUserId: text("external_user_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, createdAt: true });
export const insertFeedbackSchema = createInsertSchema(feedbacks).omit({ id: true, createdAt: true, status: true });
export const insertCommentSchema = createInsertSchema(comments).omit({ id: true, createdAt: true });
export const insertVoteSchema = createInsertSchema(votes).omit({ id: true, createdAt: true });

export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export type Feedback = typeof feedbacks.$inferSelect;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;

export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;

export type Vote = typeof votes.$inferSelect;

export type CreateProjectRequest = InsertProject;
export type UpdateProjectRequest = Partial<InsertProject>;

export type CreateFeedbackRequest = InsertFeedback;
export type UpdateFeedbackRequest = Partial<InsertFeedback> & { status?: string };

export type CreateCommentRequest = InsertComment;
export type CreateVoteRequest = { feedbackId: number; externalUserId: string };
