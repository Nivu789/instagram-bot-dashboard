import clientApi from "@/lib/client-api";

import type {
  ApiResponse,
  PaginatedResponse,
} from "@/types/api.types";

import type {
  Delivery,
  DeliveryStatus,
} from "@/types/delivery.types";

export interface DeliveryParams {
  page?: number;
  limit?: number;
  status?: DeliveryStatus;
  automationId?: string;
  mediaId?: string;
}

export const getDeliveries = async (
  params: DeliveryParams = {}
) => {
  const { data } = await clientApi.get<
    PaginatedResponse<Delivery>
  >("/deliveries", {
    params,
  });

  return data;
};

export const getDelivery = async (id: string) => {
  const { data } = await clientApi.get<
    ApiResponse<Delivery>
  >(`/deliveries/${id}`);

  return data.data;
};