import axios from "axios";

/**
 * Dedicated Axios instance for dummyjson.com public API.
 * No auth headers — this is a public API, not our backend.
 */
export const dummyjsonClient = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});
