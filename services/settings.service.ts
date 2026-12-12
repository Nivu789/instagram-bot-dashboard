import  clientApi  from "@/lib/client-api";

import type { ApiResponse } from "@/types/api.types";
import type { Settings } from "@/types/settings.types";

export const getSettings = async () => {
  const { data } =
    await clientApi.get<ApiResponse<Settings>>(
      "/settings"
    );

  return data.data;
};