export const API_BASE_URLS = {
  car: import.meta.env.VITE_CAR_API_BASE_URL,
  house: import.meta.env.VITE_HOUSE_API_BASE_URL,
};

for (const [service, url] of Object.entries(API_BASE_URLS)) {
  if (!url)
    throw new Error(
      `Missing VITE_${service.toUpperCase()}_API_BASE_URL. Copy .env.example to .env and set the hosted ${service} API base URL.`,
    );
}
