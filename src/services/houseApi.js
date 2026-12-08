import { request } from "./apiClient";
export const predictHouse = (payload) =>
  request("house", "/predict-house", payload);
export const getHouseHealth = () => request("house", "/health");
export const getHouseModelInfo = () => request("house", "/model-info");
