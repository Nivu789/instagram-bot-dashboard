import clientApi from "@/lib/client-api";

import type {
  CursorResponse,
} from "@/types/api.types";

import type {
  InstagramMedia,
} from "@/types/media.types";

interface MediaParams {
  limit?: number;
  after?: string;
}

export const getMedia = async (
  params: MediaParams = {}
) => {
  const { data } = await clientApi.get<
    CursorResponse<InstagramMedia>
  >("/media", {
    params,
  });

  return data;
};