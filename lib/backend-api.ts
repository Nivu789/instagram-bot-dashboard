import "server-only";

import axios from "axios";

const backendApi = axios.create({
  baseURL: process.env.BACKEND_API_URL,

  timeout: 15000,

  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.ADMIN_API_KEY,
  },
});

export default backendApi;