import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Projects
  app.get(api.projects.list.path, async (req, res) => {
    const allProjects = await storage.getProjects();
    res.json(allProjects);
  });

  app.get(api.projects.get.path, async (req, res) => {
    const project = await storage.getProject(Number(req.params.id));
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.json(project);
  });

  app.get(api.projects.getBySlug.path, async (req, res) => {
    const project = await storage.getProjectBySlug(req.params.slug);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.json(project);
  });

  app.post(api.projects.create.path, async (req, res) => {
    try {
      const input = api.projects.create.input.parse(req.body);
      const project = await storage.createProject(input);
      res.status(201).json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Feedbacks
  app.get(api.feedbacks.list.path, async (req, res) => {
    const externalUserId = req.query.externalUserId as string | undefined;
    const feedbacks = await storage.getFeedbacksByProjectId(Number(req.params.projectId), externalUserId);
    res.json(feedbacks);
  });

  app.post(api.feedbacks.vote.path, async (req, res) => {
    try {
      const feedbackId = Number(req.params.id);
      const { externalUserId } = api.feedbacks.vote.input.parse(req.body);
      const result = await storage.toggleVote(feedbackId, externalUserId);
      res.json(result);
    } catch (err) {
      res.status(400).json({ message: "Invalid vote request" });
    }
  });

  app.get(api.feedbacks.comments.list.path, async (req, res) => {
    const comments = await storage.getComments(Number(req.params.feedbackId));
    res.json(comments);
  });

  app.post(api.feedbacks.comments.create.path, async (req, res) => {
    try {
      const feedbackId = Number(req.params.feedbackId);
      const input = api.feedbacks.comments.create.input.parse(req.body);
      const comment = await storage.createComment(feedbackId, input);
      res.status(201).json(comment);
    } catch (err) {
      res.status(400).json({ message: "Invalid comment request" });
    }
  });

  app.post(api.feedbacks.create.path, async (req, res) => {
    try {
      const projectId = Number(req.params.projectId);
      const input = api.feedbacks.create.input.parse(req.body);
      const feedback = await storage.createFeedback(projectId, input);
      res.status(201).json(feedback);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.feedbacks.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.feedbacks.update.input.parse(req.body);
      const feedback = await storage.updateFeedback(id, input);
      res.json(feedback);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });
  
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingProjects = await storage.getProjects();
  if (existingProjects.length === 0) {
    const project = await storage.createProject({
      name: "Acme Corp",
      slug: "acme-corp"
    });

    await storage.createFeedback(project.id, {
      title: "Dark mode",
      description: "It would be great to have a dark mode option.",
      type: "feature",
    });

    await storage.createFeedback(project.id, {
      title: "Cannot reset password",
      description: "When I click reset password, I don't get an email.",
      type: "bug",
    });

    await storage.createFeedback(project.id, {
      title: "Integration with Slack",
      description: "It would be amazing if new feedback pinged a Slack channel.",
      type: "idea",
    });
  }
}
