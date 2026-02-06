import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ImageWithFallback from "../components/ImageWithFallback";
import { fetchProductBySlug, fetchProducts, fetchSettings } from "../data/api";
import { normalizeProduct } from "../data/normalize";
import { getProductBySlug, getRelatedProducts } from "../data/catalog";

export default function Product() {
  const { slug } = useParams();
  const [product, setProduct] = useState(() => getProductBySlug(slug));
  const [related, setRelated] = useState(() =>
    getRelatedProducts(getProductBySlug(slug), 4)
  );
  const [activeImage, setActiveImage] = useState(
    product?.image || product?.fallback || ""
  );

  useEffect(() => {
    setActiveImage(product?.image || product?.fallback || "");
  }, [product]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const settings = await fetchSettings();
        const hideSoldOut = settings.soldOutVisibility === "hide";

        const apiProduct = await fetchProductBySlug(slug);
        const normalized = normalizeProduct(apiProduct);

        if (hideSoldOut && normalized.stockStatus === "sold_out") {
          if (active) setProduct(null);
          return;
        }

        if (!active) return;
        setProduct(normalized);

        const apiProducts = await fetchProducts({ inStock: hideSoldOut });
        const normalizedProducts = apiProducts.map((item) => normalizeProduct(item));
        setRelated(
          normalizedProducts
            .filter((item) => item.slug !== normalized.slug)
            .slice(0, 4)
        );
      } catch (error) {
        // keep fallback static product
      }
    };

    load();
    const interval = setInterval(load, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [slug]);

  if (!product) {
    return (
      <main className="product-page">
        <div className="product-empty">
          <h2>Product not found</h2>
          <p>Try browsing the shop to discover more Sarvaa pieces.</p>
          <Link className="btn primary" to="/shop">
            Back to shop
          </Link>
        </div>
      </main>
    );
  }

  const galleryImages = product.gallery?.length
    ? product.gallery
    : product.image
    ? [product.image]
    : [];

  return (
    <main className="product-page">
      <div className="breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/shop">Shop</Link>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      <section className="product-detail">
        <div className="product-gallery">
          <div className="product-main">
            <ImageWithFallback
              src={activeImage}
              fallback={product.fallback}
              alt={product.name}
            />
          </div>
          <div className="product-thumbs">
            {galleryImages.map((img) => (
              <button
                key={img}
                type="button"
                className={activeImage === img ? "active" : ""}
                onClick={() => setActiveImage(img)}
              >
                <ImageWithFallback src={img} fallback={product.fallback} alt={product.name} />
              </button>
            ))}
          </div>
        </div>

        <div className="product-summary">
          <span className="section-kicker">{product.collection}</span>
          <h1>{product.name}</h1>
          <p className="product-desc">{product.description}</p>
          <div className="product-rating">
            <span>Rating {product.rating}</span>
            <span className="tag">{product.tag}</span>
            <span className="sku">SKU {product.slug}</span>
          </div>
          <h3 className="product-price">{product.price}</h3>
          <div className="product-actions">
            {product.stockStatus === "sold_out" ? (
              <button className="btn ghost" disabled>
                Sold out
              </button>
            ) : (
              <>
                <button className="btn primary">Add to bag</button>
                <button className="btn ghost">Save to wishlist</button>
              </>
            )}
          </div>

          <div className="product-info">
            <div>
              <h4>Details</h4>
              <ul>
                {product.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Care</h4>
              <p>{product.care}</p>
            </div>
            <div>
              <h4>Shipping</h4>
              <p>{product.shipping}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <span className="section-kicker">You may also like</span>
            <h2>Complete the stack</h2>
            <p>Mix and match across Sarvaa collections.</p>
          </div>
        </div>
        <div className="product-grid">
          {related.map((item) => (
            <article key={item.slug} className="product-card">
              <div
                className="product-media"
                style={{
                  backgroundImage: `url(${item.image}), url(${item.fallback})`,
                }}
              >
                <span className="product-tag">{item.tag}</span>
              </div>
              <div className="product-body">
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.collection}</p>
                </div>
                <div className="product-meta">
                  <span>{item.price}</span>
                  <Link className="btn primary" to={`/product/${item.slug}`}>
                    View
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
