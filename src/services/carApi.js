import { request } from "./apiClient";
export const predictCar = (payload) => request("car", "/predict-car", payload);
export const getCarHealth = () => request("car", "/health");
export const getCarModelInfo = () => request("car", "/model-info-car");
export const getCarPredictions = () => request("car", "/predictions-car");
