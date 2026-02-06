import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { fetchCategories, fetchProducts, fetchSettings } from "../data/api";
import { normalizeCategory, normalizeProduct } from "../data/normalize";
import {
  categories as fallbackCategories,
  products as fallbackProducts,
  lookbookVideos,
  editorialTiles,
  onlinePerks,
  testimonials,
} from "../data/catalog";

const heroFallback = "/media/hero/hero-poster.jpg";

export default function Home() {
  const [categories, setCategories] = useState(fallbackCategories);
  const [products, setProducts] = useState(fallbackProducts);
  const [soldOutVisibility, setSoldOutVisibility] = useState("show");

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

  const featuredProducts = useMemo(() => products.slice(0, 6), [products]);

  return (
    <main>
      <section className="hero" id="shop">
        <div className="hero-grid">
          <div className="hero-copy reveal">
            <span className="eyebrow">Online only silver studio</span>
            <h1>Classic and modern 925 silver, curated for your screen.</h1>
            <p>
              Sarvaa brings premium silver jewellery to your doorstep. Discover stacks, gifts, and
              polished heirlooms designed to move beautifully from day to night.
            </p>
            <div className="hero-actions">
              <Link className="btn primary" to="/shop">
                Shop new arrivals
              </Link>
              <button className="btn secondary">Build a stack</button>
            </div>
            <div className="hero-badges">
              <div>
                <strong>48H</strong>
                <span>Dispatch promise</span>
              </div>
              <div>
                <strong>30K+</strong>
                <span>Online collectors</span>
              </div>
              <div>
                <strong>925</strong>
                <span>Certified sterling</span>
              </div>
            </div>
          </div>

          <div className="hero-media reveal" style={{ "--delay": "0.15s" }}>
            <div className="hero-video" style={{ backgroundImage: `url(${heroFallback})` }}>
              <video autoPlay muted loop playsInline poster="/media/hero/hero-poster.jpg">
                <source src="/media/hero/hero-video.mp4" type="video/mp4" />
              </video>
              <div className="hero-overlay">
                <span>New drop</span>
                <div>
                  <h3>Moonlit Heirloom</h3>
                  <p>Soft polish and sculpted edges.</p>
                </div>
              </div>
            </div>
            <div className="hero-note">
              <span>Online only</span>
              <p>Video styling, quick delivery, easy exchange.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="value-strip">
        <div>
          <h4>Free shipping</h4>
          <p>Orders above INR 1499</p>
        </div>
        <div>
          <h4>Hallmarked 925</h4>
          <p>Certified sterling silver</p>
        </div>
        <div>
          <h4>Secure payments</h4>
          <p>UPI, cards, and netbanking</p>
        </div>
        <div>
          <h4>Easy exchange</h4>
          <p>7-day exchange window</p>
        </div>
      </section>

      <section id="collections" className="section">
        <div className="section-head">
          <div>
            <span className="section-kicker">Shop by category</span>
            <h2>Explore the silver universe</h2>
            <p>Hand-finished pieces for minimal, classic, and modern wardrobes.</p>
          </div>
          <Link className="btn ghost" to="/shop">
            View all categories
          </Link>
        </div>
        <div className="category-grid">
          {categories.map((item, index) => (
            <article
              key={item.title}
              className="category-card reveal"
              style={{
                backgroundImage: `url(${item.image}), url(${item.fallback})`,
                "--delay": `${0.1 + index * 0.08}s`,
              }}
            >
              <div>
                <h3>{item.title}</h3>
                <p>{item.note}</p>
                <span>{item.count}</span>
              </div>
              <Link className="link" to={`/shop?category=${item.slug}`}>
                Shop now
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section id="bestsellers" className="section">
        <div className="section-head">
          <div>
            <span className="section-kicker">Most loved online</span>
            <h2>Top picks this week</h2>
            <p>Designed for shine, comfort, and effortless layering.</p>
          </div>
          <Link className="btn ghost" to="/shop">
            Shop bestsellers
          </Link>
        </div>
        <div className="product-grid">
          {featuredProducts.map((item, index) => (
            <article
              key={item.slug}
              className="product-card reveal"
              style={{ "--delay": `${0.1 + index * 0.05}s` }}
            >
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
                  <p>Rating {item.rating}</p>
                </div>
                <div className="product-meta">
                  <span>{item.price}</span>
                  {item.stockStatus === "sold_out" ? (
                    <button className="btn ghost" disabled>
                      Sold out
                    </button>
                  ) : (
                    <Link className="btn primary" to={`/product/${item.slug}`}>
                      View
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="lookbook" className="section lookbook">
        <div className="section-head">
          <div>
            <span className="section-kicker">Video lookbook</span>
            <h2>See the shimmer in motion</h2>
            <p>Use your sample videos here for a premium, cinematic feel.</p>
          </div>
          <Link className="btn ghost" to="/lookbook">
            Watch all
          </Link>
        </div>
        <div className="lookbook-row">
          {lookbookVideos.slice(0, 6).map((item) => (
            <article key={item.title} className="lookbook-card">
              <div
                className="lookbook-media"
                style={{ backgroundImage: `url(${item.fallback})` }}
              >
                <video autoPlay muted loop playsInline poster={item.poster}>
                  <source src={item.src} type="video/mp4" />
                </video>
              </div>
              <div className="lookbook-info">
                <h3>{item.title}</h3>
                <p>{item.note}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="gifting" className="section">
        <div className="section-head">
          <div>
            <span className="section-kicker">Gift-ready</span>
            <h2>Curated edits for every moment</h2>
            <p>Classic, modern, and minimal sets curated by Sarvaa stylists.</p>
          </div>
          <Link className="btn ghost" to="/shop">
            Explore gifting
          </Link>
        </div>
        <div className="editorial-grid">
          {editorialTiles.map((tile, index) => (
            <article
              key={tile.title}
              className="editorial-card reveal"
              style={{
                backgroundImage: `url(${tile.image}), url(${tile.fallback})`,
                "--delay": `${0.1 + index * 0.08}s`,
              }}
            >
              <div>
                <h3>{tile.title}</h3>
                <p>{tile.note}</p>
              </div>
              <Link className="link" to="/shop">
                Shop edit
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="section online">
        <div className="online-card">
          <div>
            <span className="section-kicker">Online only benefits</span>
            <h2>Everything you need, without the store visit.</h2>
            <p>
              Sarvaa is built for digital-first shopping. From quick delivery to easy exchanges,
              every step is designed for smooth online shopping.
            </p>
          </div>
          <div className="online-grid">
            {onlinePerks.map((perk) => (
              <div key={perk.title} className="online-item">
                <h4>{perk.title}</h4>
                <p>{perk.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section testimonials">
        <div className="section-head">
          <div>
            <span className="section-kicker">Customer glow</span>
            <h2>Trusted by online collectors</h2>
            <p>Real stories from people who chose Sarvaa online.</p>
          </div>
        </div>
        <div className="testimonial-grid">
          {testimonials.map((item) => (
            <article key={item.name} className="testimonial-card">
              <p>"{item.quote}"</p>
              <div>
                <strong>{item.name}</strong>
                <span>{item.city}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="cta">
        <div>
          <h2>Invite the shine</h2>
          <p>Join Sarvaa Society for early access, styling notes, and new drops.</p>
        </div>
        <form className="cta-form">
          <input type="email" placeholder="Enter your email" />
          <button type="submit" className="btn primary">
            Join the list
          </button>
        </form>
      </section>
    </main>
  );
}
