const API_BASE = import.meta.env.VITE_ADMIN_API || "http://localhost:4000/api";

const safeFetch = async (path) => {
  const response = await fetch(`${API_BASE}${path}`);
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }
  return response.json();
};

export const fetchSettings = () => safeFetch("/settings");

export const fetchCategories = () => safeFetch("/categories");

export const fetchProducts = ({ category, inStock } = {}) => {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (inStock) params.set("in_stock", "1");
  const query = params.toString();
  return safeFetch(`/products${query ? `?${query}` : ""}`);
};

export const fetchProductBySlug = (slug) => safeFetch(`/products/${slug}`);
