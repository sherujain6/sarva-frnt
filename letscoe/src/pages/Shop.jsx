import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ImageWithFallback from "../components/ImageWithFallback";
import { fetchCategories, fetchProducts, fetchSettings } from "../data/api";
import { normalizeCategory, normalizeProduct } from "../data/normalize";
import {
  categories as fallbackCategories,
  products as fallbackProducts,
} from "../data/catalog";

const allFilter = { label: "All", value: "all" };

export default function Shop() {
  const location = useLocation();
  const queryCategory = new URLSearchParams(location.search).get("category");
  const [activeFilter, setActiveFilter] = useState(queryCategory || "all");
  const [categories, setCategories] = useState(fallbackCategories);
  const [products, setProducts] = useState(fallbackProducts);
  const [soldOutVisibility, setSoldOutVisibility] = useState("show");

  useEffect(() => {
    if (queryCategory) {
      setActiveFilter(queryCategory);
    }
  }, [queryCategory]);

  const filters = useMemo(() => {
    const categoryFilters = categories.map((item) => ({
      label: item.title,
      value: item.slug,
    }));
    return [allFilter, ...categoryFilters];
  }, [categories]);

  const filteredProducts = useMemo(() => {
    if (activeFilter === "all") return products;
    return products.filter((item) => item.category === activeFilter);
  }, [activeFilter, products]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const settings = await fetchSettings();
        const hideSoldOut = settings.soldOutVisibility === "hide";
        const [apiCategories, apiProducts] = await Promise.all([
          fetchCategories(),
          fetchProducts({ inStock: hideSoldOut }),
        ]);

        const countByCategory = apiProducts.reduce((acc, item) => {
          acc[item.category_id] = (acc[item.category_id] || 0) + 1;
          return acc;
        }, {});

        const fallbackMap = fallbackCategories.reduce((acc, item) => {
          acc[item.slug] = item;
          return acc;
        }, {});

        if (!active) return;
        setSoldOutVisibility(settings.soldOutVisibility || "show");
        setCategories(
          apiCategories.map((item) =>
            normalizeCategory(item, countByCategory, fallbackMap)
          )
        );
        setProducts(apiProducts.map((item) => normalizeProduct(item)));
      } catch (error) {
        // Keep fallback data if backend is not running
      }
    };

    load();
    const interval = setInterval(load, 60000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <main>
      <section className="shop-hero">
        <div>
          <span className="section-kicker">Shop online</span>
          <h1>Silver jewellery, curated for modern collectors.</h1>
          <p>
            Explore Sarvaa classics, stackable sets, and gifting edits. Every piece ships within
            48 hours and arrives in our signature packaging.
          </p>
        </div>
        <div className="shop-hero-card">
          <h3>Online only benefits</h3>
          <p>Video styling, easy exchanges, and secure checkout.</p>
          <Link className="btn primary" to="/lookbook">
            Watch lookbook
          </Link>
        </div>
      </section>

      <section className="shop-filters">
        {filters.map((filter) => (
          <button
            key={filter.value}
            className={`chip ${activeFilter === filter.value ? "active" : ""}`}
            onClick={() => setActiveFilter(filter.value)}
            type="button"
          >
            {filter.label}
          </button>
        ))}
      </section>

      <section className="shop-grid">
        {filteredProducts.map((item) => (
          <article key={item.slug} className="shop-card">
            <div className="shop-media">
              <ImageWithFallback src={item.image} fallback={item.fallback} alt={item.name} />
              <span>{item.tag}</span>
            </div>
            <div className="shop-info">
              <div>
                <h3>{item.name}</h3>
                <p>{item.collection}</p>
              </div>
              <div className="shop-meta">
                <span>{item.price}</span>
                {item.stockStatus === "sold_out" ? (
                  <button className="btn ghost" disabled>
                    Sold out
                  </button>
                ) : (
                  <Link className="btn ghost" to={`/product/${item.slug}`}>
                    View details
                  </Link>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
