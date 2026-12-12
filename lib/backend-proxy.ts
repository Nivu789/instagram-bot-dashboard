import "server-only";

import axios from "axios";
import { NextResponse } from "next/server";

import backendApi from "@/lib/backend-api";
import { getSession } from "@/lib/session";

const allowedRoutes = [
    {
        pattern: /^automations$/,
        methods: ["GET", "POST"],
    },
    {
        pattern: /^automations\/[a-f\d]{24}$/i,
        methods: ["GET", "PUT", "DELETE"],
    },
    {
        pattern: /^automations\/[a-f\d]{24}\/toggle$/i,
        methods: ["PATCH"],
    },
    {
        pattern: /^media$/,
        methods: ["GET"],
    },
    {
        pattern: /^deliveries$/,
        methods: ["GET"],
    },
    {
        pattern: /^deliveries\/[a-f\d]{24}$/i,
        methods: ["GET"],
    },
    {
        pattern: /^analytics$/,
        methods: ["GET"],
    },
    {
        pattern: /^analytics\/[a-f\d]{24}$/i,
        methods: ["GET"],
    },
    {
        pattern: /^analytics\/daily$/,
        methods: ["GET"],
    },
    {
        pattern: /^analytics\/top-automations$/,
        methods: ["GET"],
    },
    {
        pattern: /^settings$/,
        methods: ["GET"],
    },
];

const jsonResponse = (
    data: unknown,
    status: number
) => {
    return NextResponse.json(data, {
        status,
        headers: {
            "Cache-Control": "no-store",
        },
    });
};

export const proxyRequest = async (
    request: Request,
    path: string[]
) => {
    try {
        // 1. Verify admin session
        const session = await getSession();

        if (!session) {
            return jsonResponse(
                {
                    success: false,
                    message: "Unauthorized",
                },
                401
            );
        }

        const endpoint = path.join("/");
        const method = request.method.toUpperCase();

        // 2. Validate the requested endpoint
        const route = allowedRoutes.find((route) =>
            route.pattern.test(endpoint)
        );

        if (!route) {
            return jsonResponse(
                {
                    success: false,
                    message: "Endpoint not found",
                },
                404
            );
        }

        // 3. Validate HTTP method
        if (!route.methods.includes(method)) {
            return jsonResponse(
                {
                    success: false,
                    message: "Method not allowed",
                },
                405
            );
        }

        // 4. Validate origin for mutations
        if (method !== "GET") {
            const origin = request.headers.get("origin");

            if (
                !process.env.APP_ORIGIN ||
                origin !== process.env.APP_ORIGIN
            ) {
                return jsonResponse(
                    {
                        success: false,
                        message: "Invalid request origin",
                    },
                    403
                );
            }
        }

        // 5. Forward query parameters
        const url = new URL(request.url);

        // 6. Parse request body
        let data: unknown;

        if (["POST", "PUT", "PATCH"].includes(method)) {
            try {
                data = await request.json();
            } catch {
                return jsonResponse(
                    {
                        success: false,
                        message: "Invalid JSON body",
                    },
                    400
                );
            }
        }

        // 7. Forward request to Express
        const response = await backendApi.request({
            url: `/api/${endpoint}${url.search}`,
            method,
            data,
            maxRedirects: 0,
        });

        return jsonResponse(
            response.data,
            response.status
        );
    } catch (error) {
        if (axios.isAxiosError(error)) {
            const status = error.response?.status;

            if (status && status >= 400 && status < 500) {
                return jsonResponse(
                    {
                        success: false,
                        message:
                            error.response?.data?.message ||
                            "Request failed",
                        errors: error.response?.data?.errors,
                    },
                    status
                );
            }

            console.error("Backend request failed:", error.message);

            return jsonResponse(
                {
                    success: false,
                    message: "Backend service unavailable",
                },
                error.code === "ECONNABORTED" ? 504 : 502
            );
        }

        console.error("Proxy error:", error);

        return jsonResponse(
            {
                success: false,
                message: "Internal server error",
            },
            500
        );
    }
};