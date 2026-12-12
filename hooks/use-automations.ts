"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getAutomations,
  getAutomation,
  createAutomation,
  updateAutomation,
  toggleAutomation,
  deleteAutomation,
} from "@/services/automation.service";

import type {
  CreateAutomationPayload,
  UpdateAutomationPayload,
} from "@/types/automation.types";

import { analyticsKeys } from "./use-analytics";
import { mediaKeys } from "./use-media";

export const automationKeys = {
  all: ["automations"] as const,

  lists: () =>
    [...automationKeys.all, "list"] as const,

  detail: (id: string) =>
    [...automationKeys.all, "detail", id] as const,
};

export const useAutomations = () => {
  return useQuery({
    queryKey: automationKeys.lists(),
    queryFn: getAutomations,
  });
};

export const useAutomation = (id: string) => {
  return useQuery({
    queryKey: automationKeys.detail(id),
    queryFn: () => getAutomation(id),
    enabled: Boolean(id),
  });
};

const useInvalidateAutomations = () => {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: automationKeys.all,
      }),

      queryClient.invalidateQueries({
        queryKey: analyticsKeys.all,
      }),

      queryClient.invalidateQueries({
        queryKey: mediaKeys.all,
      }),
    ]);
  };
};

export const useCreateAutomation = () => {
  const invalidate = useInvalidateAutomations();

  return useMutation({
    mutationFn: (payload: CreateAutomationPayload) =>
      createAutomation(payload),

    onSuccess: invalidate,
  });
};

export const useUpdateAutomation = () => {
  const invalidate = useInvalidateAutomations();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateAutomationPayload;
    }) => updateAutomation(id, payload),

    onSuccess: invalidate,
  });
};

export const useToggleAutomation = () => {
  const invalidate = useInvalidateAutomations();

  return useMutation({
    mutationFn: ({
      id,
      isActive,
    }: {
      id: string;
      isActive: boolean;
    }) => toggleAutomation(id, isActive),

    onSuccess: invalidate,
  });
};

export const useDeleteAutomation = () => {
  const invalidate = useInvalidateAutomations();

  return useMutation({
    mutationFn: deleteAutomation,

    onSuccess: invalidate,
  });
};