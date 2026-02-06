const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

const dataDir = path.join(__dirname, "data");
fs.mkdirSync(dataDir, { recursive: true });

const dataFile = path.join(dataDir, "sarvaa.json");

const defaultData = {
  settings: {
    silver_price_per_gram: "85",
    sold_out_visibility: "show",
  },
  categories: [],
  products: [],
};

let data = { ...defaultData };

const readData = () => {
  try {
    if (fs.existsSync(dataFile)) {
      const raw = fs.readFileSync(dataFile, "utf-8");
      data = JSON.parse(raw || "{}");
    } else {
      data = { ...defaultData };
    }
  } catch (error) {
    data = { ...defaultData };
  }

  data.settings ||= {};
  if (!data.settings.silver_price_per_gram) {
    data.settings.silver_price_per_gram = "85";
  }
  if (!data.settings.sold_out_visibility) {
    data.settings.sold_out_visibility = "show";
  }
  data.categories ||= [];
  data.products ||= [];

  let dirty = false;
  const categoriesById = data.categories.reduce((acc, category) => {
    acc[category.id] = category;
    return acc;
  }, {});

  data.products = data.products.map((product) => {
    let updated = false;
    const next = { ...product };

    if (Array.isArray(next.stock_status)) {
      next.stock_status = next.stock_status.find(Boolean) || "in_stock";
      updated = true;
    }

    if (next.category_id !== null && next.category_id !== undefined) {
      const asString = String(next.category_id);
      if (asString !== next.category_id) {
        next.category_id = asString;
        updated = true;
      }
    }

    const hasCategory =
      next.category_id && categoriesById[String(next.category_id)];

    if (!hasCategory) {
      const slug = (next.slug || "").toLowerCase();
      const name = (next.name || "").toLowerCase();
      let matched = null;

      for (const category of data.categories) {
        if (slug && slug.startsWith(`${category.slug}-`)) {
          matched = category;
          break;
        }
      }

      if (!matched) {
        for (const category of data.categories) {
          if (name && name.startsWith(category.name.toLowerCase())) {
            matched = category;
            break;
          }
        }
      }

      if (matched) {
        next.category_id = matched.id;
        updated = true;
      }
    }

    if (updated) {
      dirty = true;
      return next;
    }

    return product;
  });

  if (dirty) {
    writeData();
  }
};

const writeData = () => {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
};

readData();
writeData();

const now = () => new Date().toISOString();

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const getSetting = (key, fallback) => {
  readData();
  return data.settings[key] ?? fallback;
};

const setSetting = (key, value) => {
  readData();
  data.settings[key] = String(value);
  writeData();
};

const getSilverPrice = () => Number(getSetting("silver_price_per_gram", "85"));
const getSoldOutVisibility = () =>
  getSetting("sold_out_visibility", "show") || "show";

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

const getCategories = () => {
  readData();
  return [...data.categories].sort((a, b) => a.name.localeCompare(b.name));
};

const getCategoryById = (id) => {
  readData();
  return data.categories.find((category) => category.id === id);
};

const createCategory = ({ name, description, image_url }) => {
  readData();
  const category = {
    id: randomUUID(),
    name,
    slug: slugify(name),
    description: description || "",
    image_url: image_url || "",
    created_at: now(),
    updated_at: now(),
  };
  data.categories.push(category);
  writeData();
  return category.id;
};

const updateCategory = (id, { name, description, image_url }) => {
  readData();
  const category = data.categories.find((item) => item.id === id);
  if (!category) return;
  category.name = name;
  category.slug = slugify(name);
  category.description = description || "";
  category.image_url = image_url || category.image_url || "";
  category.updated_at = now();
  writeData();
};

const deleteCategory = (id) => {
  readData();
  data.categories = data.categories.filter((category) => category.id !== id);
  data.products = data.products.filter((product) => product.category_id !== id);
  writeData();
};

const getProducts = (categoryId) => {
  readData();
  const categoriesById = data.categories.reduce((acc, category) => {
    acc[category.id] = category;
    return acc;
  }, {});

  const products = categoryId
    ? data.products.filter((product) => product.category_id === categoryId)
    : data.products;

  return products
    .map((product) => {
      const category = categoriesById[product.category_id];
      return {
        ...product,
        category_name: category?.name || "",
        category_slug: category?.slug || "",
      };
    })
    .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
};

const getProductById = (id) => {
  readData();
  return getProducts().find((product) => product.id === id);
};

const getProductBySlug = (slug) => {
  readData();
  return getProducts().find((product) => product.slug === slug);
};

const createProduct = (payload) => {
  readData();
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

  data.products.push(product);
  writeData();
  return id;
};

const updateProduct = (id, payload) => {
  readData();
  const product = data.products.find((item) => item.id === id);
  if (!product) return;

  const slugBase = slugify(payload.name);
  product.category_id = payload.category_id;
  product.name = payload.name;
  product.slug = `${slugBase}-${id.slice(0, 8)}`;
  product.description = payload.description || "";
  product.pricing_mode = payload.pricing_mode;
  product.mrp = payload.mrp ?? null;
  product.weight_g = payload.weight_g ?? null;
  product.making_charge_pct = payload.making_charge_pct ?? null;
  product.stock_status = payload.stock_status || "in_stock";
  product.inventory = payload.inventory ?? null;
  product.image_url = payload.image_url || "";
  product.updated_at = now();

  writeData();
};

const deleteProduct = (id) => {
  readData();
  data.products = data.products.filter((product) => product.id !== id);
  writeData();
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
