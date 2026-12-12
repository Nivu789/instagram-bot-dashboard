"use client";

import { useRouter } from "next/navigation";
import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";
import clientApi from "@/lib/client-api";

export const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await clientApi.post("/auth/logout");
    },

    onSuccess: async () => {
      await queryClient.cancelQueries();

      queryClient.clear();

      toast.success("Logged out successfully");

      router.replace("/login");
      router.refresh();
    },

    onError: () => {
      toast.error("Failed to log out");
    },
  });
};