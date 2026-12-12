import axios from "axios";

const clientApi = axios.create({
  baseURL: "/api",

  timeout: 20000,

  headers: {
    "Content-Type": "application/json",
  },
});

export default clientApi;