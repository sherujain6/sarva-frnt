export const normalizeCategory = (category, counts = {}, fallbackBySlug = {}) => {
  const fallback = fallbackBySlug[category.slug] || {};
  const image = category.image_url || category.image || fallback.image || "";
  return {
    id: category.id,
    title: category.name,
    note: category.description || fallback.note || "",
    slug: category.slug,
    count: counts[category.id] ? `${counts[category.id]} styles` : fallback.count || "",
    image,
    fallback: image || fallback.fallback || "",
  };
};

export const normalizeProduct = (product) => ({
  id: product.id,
  slug: product.slug,
  name: product.name,
  description: product.description || "",
  category: product.category_slug || "",
  categoryName: product.category_name || "",
  collection: product.category_name || "",
  price: product.computed_price_label || "",
  priceValue: product.computed_price || 0,
  rating: product.rating || "4.7",
  tag: product.stock_status === "sold_out" ? "Sold Out" : "In stock",
  stockStatus: product.stock_status || "in_stock",
  image: product.image_url || "",
  fallback: product.image_url || "",
  gallery: product.image_url ? [product.image_url] : [],
  details: product.details || [],
  care: product.care || "",
  shipping: product.shipping || "",
});
