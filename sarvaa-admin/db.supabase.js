const { randomUUID } = require("crypto");
const { supabase } = require("./supabase");

const now = () => new Date().toISOString();

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const safeSingle = (result) => {
  if (!result) return null;
  if (result.error) return null;
  return result.data || null;
};

const getSetting = async (key, fallback) => {
  const result = await supabase.from("settings").select("value").eq("key", key).maybeSingle();
  const row = safeSingle(result);
  return row?.value ?? fallback;
};

const setSetting = async (key, value) => {
  await supabase.from("settings").upsert({ key, value: String(value) }, { onConflict: "key" });
};

const getSilverPrice = async () => Number(await getSetting("silver_price_per_gram", "85"));
const getSoldOutVisibility = async () =>
  (await getSetting("sold_out_visibility", "show")) || "show";

const formatInr = (value) =>
  `INR ${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const calculatePrice = (product, silverPrice) => {
  if (product.pricing_mode === "mrp") {
    return Number(product.mrp || 0);
  }
  const weight = Number(product.weight_g || 0);
  const making = Number(product.making_charge_pct || 0);
  const base = weight * silverPrice;
  return Math.round(base * (1 + making / 100));
};

const mapProductRow = (row) => {
  const category = row.category || row.categories || null;
  return {
    ...row,
    category_name: category?.name || "",
    category_slug: category?.slug || "",
  };
};

const getCategories = async () => {
  const { data } = await supabase.from("categories").select("*").order("name");
  return data || [];
};

const getCategoryById = async (id) => {
  const result = await supabase.from("categories").select("*").eq("id", id).maybeSingle();
  return safeSingle(result);
};

const createCategory = async ({ name, description, image_url }) => {
  const id = randomUUID();
  const payload = {
    id,
    name,
    slug: slugify(name),
    description: description || "",
    image_url: image_url || "",
    created_at: now(),
    updated_at: now(),
  };
  await supabase.from("categories").insert(payload);
  return id;
};

const updateCategory = async (id, { name, description, image_url }) => {
  await supabase
    .from("categories")
    .update({
      name,
      slug: slugify(name),
      description: description || "",
      image_url: image_url || "",
      updated_at: now(),
    })
    .eq("id", id);
};

const deleteCategory = async (id) => {
  await supabase.from("products").delete().eq("category_id", id);
  await supabase.from("categories").delete().eq("id", id);
};

const getProducts = async (categoryId) => {
  let query = supabase
    .from("products")
    .select("*, category:categories(name, slug)")
    .order("created_at", { ascending: false });

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data } = await query;
  return (data || []).map(mapProductRow);
};

const getProductById = async (id) => {
  const result = await supabase
    .from("products")
    .select("*, category:categories(name, slug)")
    .eq("id", id)
    .maybeSingle();

  const row = safeSingle(result);
  return row ? mapProductRow(row) : null;
};

const getProductBySlug = async (slug) => {
  const result = await supabase
    .from("products")
    .select("*, category:categories(name, slug)")
    .eq("slug", slug)
    .maybeSingle();

  const row = safeSingle(result);
  return row ? mapProductRow(row) : null;
};

const createProduct = async (payload) => {
  const id = randomUUID();
  const slugBase = slugify(payload.name);
  const product = {
    id,
    category_id: payload.category_id,
    name: payload.name,
    slug: `${slugBase}-${id.slice(0, 8)}`,
    description: payload.description || "",
    pricing_mode: payload.pricing_mode,
    mrp: payload.mrp ?? null,
    weight_g: payload.weight_g ?? null,
    making_charge_pct: payload.making_charge_pct ?? null,
    stock_status: payload.stock_status || "in_stock",
    inventory: payload.inventory ?? null,
    image_url: payload.image_url || "",
    created_at: now(),
    updated_at: now(),
  };

  await supabase.from("products").insert(product);
  return id;
};

const updateProduct = async (id, payload) => {
  const slugBase = slugify(payload.name);
  await supabase
    .from("products")
    .update({
      category_id: payload.category_id,
      name: payload.name,
      slug: `${slugBase}-${id.slice(0, 8)}`,
      description: payload.description || "",
      pricing_mode: payload.pricing_mode,
      mrp: payload.mrp ?? null,
      weight_g: payload.weight_g ?? null,
      making_charge_pct: payload.making_charge_pct ?? null,
      stock_status: payload.stock_status || "in_stock",
      inventory: payload.inventory ?? null,
      image_url: payload.image_url || "",
      updated_at: now(),
    })
    .eq("id", id);
};

const deleteProduct = async (id) => {
  await supabase.from("products").delete().eq("id", id);
};

module.exports = {
  getSetting,
  setSetting,
  getSilverPrice,
  getSoldOutVisibility,
  formatInr,
  calculatePrice,
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getProducts,
  getProductById,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
};
