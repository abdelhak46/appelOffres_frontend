// utils/api.js

const BASE_URL = "http://localhost:8000";

// Helper function for fetch requests
const fetchAPI = async (endpoint, options = {}) => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }
  return response.json();
};

// GET /hello
export const hello = () => fetchAPI("/hello");

// GET /offers
export const getAnnonces = () => fetchAPI("/offers");

// GET /offers/{id}
export const getById = (id) => fetchAPI(`/offers/${id}`);

// GET /offers/{category}
export const getAnnoncesByCategory = (category) =>
  fetchAPI(`/offers/${encodeURIComponent(category)}`);

// GET /scrape?keywords=...&category=...
export const searchAnnonces = (keywords = null, category = null) => {
  const params = new URLSearchParams();
  if (keywords) params.append("keywords", keywords);
  if (category) params.append("category", category);
  const query = params.toString() ? `?${params.toString()}` : "";
  return fetchAPI(`/scrape${query}`);
};
export const getTopRanked=() =>  fetchAPI("/offers");
