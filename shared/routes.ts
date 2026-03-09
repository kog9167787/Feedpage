import { z } from 'zod';
import { insertProjectSchema, insertFeedbackSchema, insertCommentSchema, projects, feedbacks, comments } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  projects: {
    list: {
      method: 'GET' as const,
      path: '/api/projects' as const,
      responses: {
        200: z.array(z.custom<typeof projects.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/projects/:id' as const,
      responses: {
        200: z.custom<typeof projects.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    getBySlug: {
      method: 'GET' as const,
      path: '/api/projects/slug/:slug' as const,
      responses: {
        200: z.custom<typeof projects.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/projects' as const,
      input: insertProjectSchema,
      responses: {
        201: z.custom<typeof projects.$inferSelect>(),
        400: errorSchemas.validation,
      },
    }
  },
  feedbacks: {
    list: {
      method: 'GET' as const,
      path: '/api/projects/:projectId/feedbacks' as const,
      responses: {
        200: z.array(z.custom<typeof feedbacks.$inferSelect & { voteCount: number; userHasVoted: boolean }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/projects/:projectId/feedbacks' as const,
      input: insertFeedbackSchema.omit({ projectId: true }), // projectId from URL
      responses: {
        201: z.custom<typeof feedbacks.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/feedbacks/:id' as const,
      input: insertFeedbackSchema.partial().extend({ status: z.string().optional() }),
      responses: {
        200: z.custom<typeof feedbacks.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    vote: {
      method: 'POST' as const,
      path: '/api/feedbacks/:id/vote' as const,
      input: z.object({ externalUserId: z.string() }),
      responses: {
        200: z.object({ success: z.boolean(), voteCount: z.number() }),
        400: errorSchemas.validation,
      },
    },
    comments: {
      list: {
        method: 'GET' as const,
        path: '/api/feedbacks/:feedbackId/comments' as const,
        responses: {
          200: z.array(z.custom<typeof comments.$inferSelect>()),
        },
      },
      create: {
        method: 'POST' as const,
        path: '/api/feedbacks/:feedbackId/comments' as const,
        input: insertCommentSchema.omit({ feedbackId: true }),
        responses: {
          201: z.custom<typeof comments.$inferSelect>(),
          400: errorSchemas.validation,
        },
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
