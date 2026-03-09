import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertFeedback } from "@shared/schema";
import { z } from "zod";

export function useFeedbacks(projectId: string | number | undefined) {
  return useQuery({
    queryKey: [api.feedbacks.list.path, projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const url = buildUrl(api.feedbacks.list.path, { projectId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch feedbacks");
      const data = await res.json();
      return api.feedbacks.list.responses[200].parse(data);
    },
    enabled: !!projectId,
  });
}

export function useCreateFeedback(projectId: string | number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<InsertFeedback, "projectId">) => {
      const url = buildUrl(api.feedbacks.create.path, { projectId });
      const res = await fetch(url, {
        method: api.feedbacks.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to create feedback");
      }
      return api.feedbacks.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.feedbacks.list.path, projectId] });
      queryClient.invalidateQueries({ queryKey: [api.feedbacks.list.path, String(projectId)] });
      queryClient.invalidateQueries({ queryKey: [api.feedbacks.list.path, Number(projectId)] });
    },
  });
}

export function useUpdateFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, projectId, ...updates }: { id: number, projectId: number } & Partial<InsertFeedback> & { status?: string }) => {
      const url = buildUrl(api.feedbacks.update.path, { id });
      const res = await fetch(url, {
        method: api.feedbacks.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to update feedback");
      }
      return api.feedbacks.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.feedbacks.list.path, variables.projectId] });
      queryClient.invalidateQueries({ queryKey: [api.feedbacks.list.path, String(variables.projectId)] });
    },
  });
}
