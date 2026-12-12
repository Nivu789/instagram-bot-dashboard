import { proxyRequest } from "@/lib/backend-proxy";

type RouteContext = {
  params: Promise<{
    path: string[];
  }>;
};

const handler = async (
  request: Request,
  context: RouteContext
) => {
  const { path } = await context.params;

  return proxyRequest(request, path);
};

export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as PATCH,
  handler as DELETE,
};