const path = require("path");
const fs = require("fs");
const express = require("express");
const multer = require("multer");
const {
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
} = require("./db");
const { uploadImage } = require("./storage");
const { isSupabaseEnabled } = require("./supabase");

const app = express();
const PORT = process.env.PORT || 4000;

const publicDir = path.join(__dirname, "public");
const mediaDir = "/home/khushjain/website/letscoe/public/media";
const IMPORT_LIMIT = Number(process.env.IMPORT_LIMIT || 5);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use("/static", express.static(publicDir));
app.use("/media", express.static(mediaDir));

console.log(
  `Storage mode: ${isSupabaseEnabled ? "Supabase (DB + Images)" : "Local JSON"}`
);

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const withComputedPrice = (products, silverPrice) =>
  products.map((product) => {
    const computed = calculatePrice(product, silverPrice);
    return {
      ...product,
      computed_price: computed,
      computed_price_label: formatInr(computed),
    };
  });

const pickValue = (value) => {
  if (Array.isArray(value)) {
    return value.find((item) => item !== undefined && item !== "");
  }
  return value;
};

const pickNumber = (value) => {
  const raw = pickValue(value);
  const num = Number(raw || 0);
  return Number.isFinite(num) && num !== 0 ? num : null;
};

const scanImageFiles = (dir) => {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => /\.(jpe?g|png|webp)$/i.test(file))
    .sort();
};

const fileToUploadPayload = (filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  const mimetype =
    ext === ".png"
      ? "image/png"
      : ext === ".webp"
        ? "image/webp"
        : "image/jpeg";

  return {
    buffer: fs.readFileSync(filePath),
    originalname: path.basename(filePath),
    mimetype,
  };
};

const seedCategoriesIfEmpty = async () => {
  const categories = await getCategories();
  if (categories.length) return;

  const baseDir = "/home/khushjain/website";
  const mapping = [
    { name: "Bracelets", slug: "bracelets", folder: "Bracelet" },
    { name: "Kada", slug: "kada", folder: "Kada" },
    { name: "Necklaces", slug: "necklaces", folder: "Necklace" },
    { name: "Pendants", slug: "pendants", folder: "Pendant" },
    { name: "Pendant Sets", slug: "pendant-sets", folder: "Pendants with tops" },
    { name: "Tops", slug: "tops", folder: "Tops" },
  ];

  for (const entry of mapping) {
    const libraryDir = path.join(
      "/home/khushjain/website/letscoe/public/media/library",
      entry.slug
    );
    const files = scanImageFiles(libraryDir);
    const image_url = files.length
      ? `/media/library/${entry.slug}/${files[0]}`
      : "";
    await createCategory({
      name: entry.name,
      description: "",
      image_url,
    });
  }
};

app.get("/", asyncHandler(async (_req, res) => {
  const silverPrice = await getSilverPrice();
  const soldOutVisibility = await getSoldOutVisibility();
  const categories = await getCategories();
  const products = await getProducts();

  const stats = {
    categories: categories.length,
    products: products.length,
    inStock: products.filter((p) => p.stock_status === "in_stock").length,
    soldOut: products.filter((p) => p.stock_status === "sold_out").length,
  };

  res.render("dashboard", {
    silverPrice,
    soldOutVisibility,
    stats,
  });
}));

app.post("/settings", asyncHandler(async (req, res) => {
  const silverPrice = Number(req.body.silver_price_per_gram || 0);
  if (silverPrice > 0) {
    await setSetting("silver_price_per_gram", silverPrice);
  }
  if (req.body.sold_out_visibility) {
    await setSetting("sold_out_visibility", req.body.sold_out_visibility);
  }
  res.redirect("/");
}));

app.get("/categories", asyncHandler(async (_req, res) => {
  const categories = await getCategories();
  res.render("categories", { categories });
}));

app.post("/categories", asyncHandler(async (req, res) => {
  const name = req.body.name?.trim();
  const description = req.body.description?.trim();
  const image_url = req.body.image_url?.trim();
  if (!name) {
    return res.redirect("/categories");
  }
  await createCategory({ name, description, image_url });
  res.redirect("/categories");
}));

app.get("/categories/:id/edit", asyncHandler(async (req, res) => {
  const category = await getCategoryById(req.params.id);
  if (!category) return res.redirect("/categories");
  res.render("category-edit", { category });
}));

app.post("/categories/:id", asyncHandler(async (req, res) => {
  const name = req.body.name?.trim();
  const description = req.body.description?.trim();
  const image_url = req.body.image_url?.trim();
  if (!name) {
    return res.redirect(`/categories/${req.params.id}/edit`);
  }
  await updateCategory(req.params.id, { name, description, image_url });
  res.redirect("/categories");
}));

app.post("/categories/:id/delete", asyncHandler(async (req, res) => {
  await deleteCategory(req.params.id);
  res.redirect("/categories");
}));

app.get("/products", asyncHandler(async (req, res) => {
  const categories = await getCategories();
  const categoryId = req.query.category ? String(req.query.category) : null;
  const silverPrice = await getSilverPrice();
  const products = withComputedPrice(await getProducts(categoryId), silverPrice);

  res.render("products", {
    products,
    categories,
    selectedCategory: categoryId,
    silverPrice,
  });
}));

app.post(
  "/products",
  upload.single("image"),
  asyncHandler(async (req, res) => {
  const name = req.body.name?.trim();
  const description = req.body.description?.trim();
  const category_id = String(pickValue(req.body.category_id) || "");
  const pricing_mode = pickValue(req.body.pricing_mode);
  const mrp = pickNumber(req.body.mrp);
  const weight_g = pickNumber(req.body.weight_g);
  const making_charge_pct = pickNumber(req.body.making_charge_pct);
  const stock_status = pickValue(req.body.stock_status) || "in_stock";
  const inventory = pickNumber(req.body.inventory);

  if (!name || !category_id) {
    return res.redirect("/products");
  }

  const image_url = req.file
    ? await uploadImage(req.file, "products")
    : pickValue(req.body.image_url)?.trim() || "";

  await createProduct({
    category_id,
    name,
    description,
    pricing_mode,
    mrp,
    weight_g,
    making_charge_pct,
    stock_status,
    inventory,
    image_url,
  });

  res.redirect("/products");
  })
);

app.get("/products/:id/edit", asyncHandler(async (req, res) => {
  const product = await getProductById(req.params.id);
  if (!product) return res.redirect("/products");
  const categories = await getCategories();
  const silverPrice = await getSilverPrice();
  res.render("product-edit", {
    product,
    categories,
    silverPrice,
    computedPrice: formatInr(calculatePrice(product, silverPrice)),
  });
}));

app.get("/import", asyncHandler(async (_req, res) => {
  const categories = await getCategories();
  res.render("import", {
    categories,
  });
}));

app.post("/import", asyncHandler(async (req, res) => {
  const baseDir = "/home/khushjain/website";
  const mapping = [
    { name: "Bracelets", slug: "bracelets", folder: "Bracelet" },
    { name: "Kada", slug: "kada", folder: "Kada" },
    { name: "Necklaces", slug: "necklaces", folder: "Necklace" },
    { name: "Pendants", slug: "pendants", folder: "Pendant" },
    { name: "Pendant Sets", slug: "pendant-sets", folder: "Pendants with tops" },
    { name: "Tops", slug: "tops", folder: "Tops" },
  ];

  const existingCategories = await getCategories();
  const categoriesBySlug = existingCategories.reduce((acc, item) => {
    acc[item.slug] = item;
    return acc;
  }, {});

  const existingProducts = await getProducts();
  const existingNames = new Set(
    existingProducts.map((product) => (product.name || "").toLowerCase())
  );

  let created = 0;
  let skipped = 0;

  for (const entry of mapping) {
    const category = categoriesBySlug[entry.slug];
    if (!category) continue;
    const sourceDir = path.join(baseDir, entry.folder);
    const libraryDir = path.join(
      "/home/khushjain/website/letscoe/public/media/library",
      entry.slug
    );
    fs.mkdirSync(libraryDir, { recursive: true });

    const imageFiles = scanImageFiles(sourceDir);
    const limit = Number.isFinite(IMPORT_LIMIT) && IMPORT_LIMIT > 0 ? IMPORT_LIMIT : 5;

    for (let index = 0; index < imageFiles.length && index < limit; index += 1) {
      const file = imageFiles[index];
      const fileName = path.basename(file);
      const sourceFile = path.join(sourceDir, fileName);
      const libraryFile = path.join(libraryDir, fileName);
      if (!fs.existsSync(libraryFile)) {
        fs.copyFileSync(sourceFile, libraryFile);
      }
      const productName = `${entry.name} ${String(index + 1).padStart(2, "0")}`;
      if (existingNames.has(productName.toLowerCase())) {
        skipped += 1;
        continue;
      }

      const imageUrl = isSupabaseEnabled
        ? await uploadImage(fileToUploadPayload(sourceFile), "products")
        : `/media/library/${entry.slug}/${fileName}`;

      const pricingMode = index % 2 === 0 ? "mrp" : "weight";
      const mrp = pricingMode === "mrp" ? 3000 : null;
      const weight_g = pricingMode === "weight" ? 6 : null;
      const making_charge_pct = pricingMode === "weight" ? 12 : null;

      await createProduct({
        category_id: category.id,
        name: productName,
        description: `${entry.name} crafted in 925 silver.`,
        pricing_mode: pricingMode,
        mrp,
        weight_g,
        making_charge_pct,
        stock_status: "in_stock",
        inventory: null,
        image_url: imageUrl,
      });
      existingNames.add(productName.toLowerCase());
      created += 1;
    }
  }

  res.render("import-result", {
    created,
    skipped,
  });
}));

app.post(
  "/products/:id",
  upload.single("image"),
  asyncHandler(async (req, res) => {
  const product = await getProductById(req.params.id);
  if (!product) return res.redirect("/products");

  const name = req.body.name?.trim();
  const description = req.body.description?.trim();
  const category_id = String(pickValue(req.body.category_id) || "");
  const pricing_mode = pickValue(req.body.pricing_mode);
  const mrp = pickNumber(req.body.mrp);
  const weight_g = pickNumber(req.body.weight_g);
  const making_charge_pct = pickNumber(req.body.making_charge_pct);
  const stock_status = pickValue(req.body.stock_status) || "in_stock";
  const inventory = pickNumber(req.body.inventory);

  const image_url = req.file
    ? await uploadImage(req.file, "products")
    : pickValue(req.body.image_url)?.trim() || product.image_url || "";

  await updateProduct(req.params.id, {
    category_id,
    name,
    description,
    pricing_mode,
    mrp,
    weight_g,
    making_charge_pct,
    stock_status,
    inventory,
    image_url,
  });

  res.redirect("/products");
  })
);

app.post("/products/:id/delete", asyncHandler(async (req, res) => {
  await deleteProduct(req.params.id);
  res.redirect("/products");
}));

app.get("/api/settings", asyncHandler(async (_req, res) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.json({
    silverPricePerGram: await getSilverPrice(),
    soldOutVisibility: await getSoldOutVisibility(),
  });
}));

app.get("/api/categories", asyncHandler(async (_req, res) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.json(await getCategories());
}));

app.get("/api/products", asyncHandler(async (req, res) => {
  res.set("Access-Control-Allow-Origin", "*");
  const category = req.query.category;
  const onlyInStock = req.query.in_stock === "1";
  let products = await getProducts();

  if (category) {
    const matched = products.filter((product) => product.category_name === category);
    products = matched.length ? matched : products;
  }
  if (onlyInStock) {
    products = products.filter((product) => product.stock_status === "in_stock");
  }

  res.json(withComputedPrice(products, await getSilverPrice()));
}));

app.get("/api/products/:slug", asyncHandler(async (req, res) => {
  res.set("Access-Control-Allow-Origin", "*");
  const product = await getProductBySlug(req.params.slug);
  if (!product) return res.status(404).json({ error: "Not found" });
  const computed = calculatePrice(product, await getSilverPrice());
  res.json({
    ...product,
    computed_price: computed,
    computed_price_label: formatInr(computed),
  });
}));

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).send("Something went wrong.");
});

seedCategoriesIfEmpty().catch((error) => {
  console.error("Seed categories failed:", error);
});

app.listen(PORT, () => {
  console.log(`Sarvaa Admin running at http://localhost:${PORT}`);
});
