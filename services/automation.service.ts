import clientApi from "@/lib/client-api";

import type { ApiResponse } from "@/types/api.types";

import type {
  Automation,
  CreateAutomationPayload,
  UpdateAutomationPayload,
} from "@/types/automation.types";

export const getAutomations = async () => {
  const { data } = await clientApi.get<
    ApiResponse<Automation[]>
  >("/automations");

  return data.data;
};

export const getAutomation = async (id: string) => {
  const { data } = await clientApi.get<
    ApiResponse<Automation>
  >(`/automations/${id}`);

  return data.data;
};

export const createAutomation = async (
  payload: CreateAutomationPayload
) => {
  const { data } = await clientApi.post<
    ApiResponse<Automation>
  >("/automations", payload);

  return data.data;
};

export const updateAutomation = async (
  id: string,
  payload: UpdateAutomationPayload
) => {
  const { data } = await clientApi.put<
    ApiResponse<Automation>
  >(`/automations/${id}`, payload);

  return data.data;
};

export const toggleAutomation = async (
  id: string,
  isActive: boolean
) => {
  const { data } = await clientApi.patch<
    ApiResponse<Automation>
  >(`/automations/${id}/toggle`, {
    isActive,
  });

  return data.data;
};

export const deleteAutomation = async (id: string) => {
  await clientApi.delete(`/automations/${id}`);
};