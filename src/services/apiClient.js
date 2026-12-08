import { API_BASE_URLS } from "./apiConfig";

export const API_CONFIG = {
  car: API_BASE_URLS.car.replace(/\/$/, ""),
  house: API_BASE_URLS.house.replace(/\/$/, ""),
};

export async function request(service, endpoint, payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120000);
  try {
    const base = service === "house" ? "/api/house" : API_CONFIG[service];
    const response = await fetch(`${base}${endpoint}`, {
      method: payload ? "POST" : "GET",
      headers: payload
        ? { "Content-Type": "application/json" }
        : { Accept: "application/json" },
      ...(payload ? { body: JSON.stringify(payload) } : {}),
      signal: controller.signal,
    });
    const text = await response.text().catch(() => "");
    let data = null;
    if (text)
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    if (!response.ok) {
      const detail = data?.detail || data?.error;
      const message = Array.isArray(detail)
        ? detail
            .map(
              (item) =>
                `${item.loc?.slice(1).join(".") || "Input"}: ${item.msg}`,
            )
            .join("; ")
        : typeof detail === "string"
          ? detail
          : response.status >= 500
            ? `The deployed ${service} service returned an internal server error. Please try again later.`
            : text && text.length < 300
              ? text
              : "The hosted service could not complete this request.";
      throw new Error(`${message} (HTTP ${response.status})`);
    }
    if (data === null)
      throw new Error(
        "The service returned an unexpected response. Please retry.",
      );
    return data;
  } catch (error) {
    if (error.name === "AbortError")
      throw new Error(
        "The hosted service took too long to respond. Render may still be waking up. Please retry.",
      );
    if (error instanceof TypeError)
      throw new Error(
        "Unable to reach the hosted service. Check your connection and retry; the service may be waking up.",
      );
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
