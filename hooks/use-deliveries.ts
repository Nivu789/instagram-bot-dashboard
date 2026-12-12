"use client";

import {
  useQuery,
  keepPreviousData,
} from "@tanstack/react-query";

import {
  getDeliveries,
  getDelivery,
  type DeliveryParams,
} from "@/services/delivery.service";

export const deliveryKeys = {
  all: ["deliveries"] as const,

  lists: () =>
    [...deliveryKeys.all, "list"] as const,

  list: (params: DeliveryParams) =>
    [...deliveryKeys.lists(), params] as const,

  detail: (id: string) =>
    [...deliveryKeys.all, "detail", id] as const,
};

export const useDeliveries = (
  params: DeliveryParams = {}
) => {
  return useQuery({
    queryKey: deliveryKeys.list(params),
    queryFn: () => getDeliveries(params),
    placeholderData: keepPreviousData,
  });
};

export const useDelivery = (id: string) => {
  return useQuery({
    queryKey: deliveryKeys.detail(id),
    queryFn: () => getDelivery(id),
    enabled: Boolean(id),
  });
};