import { Link } from "react-router-dom";
import { lookbookVideos, editorialTiles } from "../data/catalog";

export default function Lookbook() {
  return (
    <main>
      <section className="lookbook-hero">
        <div>
          <span className="section-kicker">Sarvaa lookbook</span>
          <h1>Classic meets modern in every frame.</h1>
          <p>
            Watch the light play on silver, explore styling ideas, and share your favorite stack
            with our online stylist.
          </p>
          <div className="hero-actions">
            <Link className="btn primary" to="/shop">
              Shop featured pieces
            </Link>
            <button className="btn secondary">Book a styling call</button>
          </div>
        </div>
      </section>

      <section className="section lookbook">
        <div className="section-head">
          <div>
            <span className="section-kicker">Videos</span>
            <h2>Movement, shine, and detail.</h2>
            <p>Replace these with your sample videos for a premium finish.</p>
          </div>
        </div>
        <div className="lookbook-grid">
          {lookbookVideos.map((item) => (
            <article key={item.title} className="lookbook-card">
              <div
                className="lookbook-media"
                style={{ backgroundImage: `url(${item.fallback})` }}
              >
                <video controls preload="metadata" poster={item.poster}>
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

      <section className="section">
        <div className="section-head">
          <div>
            <span className="section-kicker">Editorial</span>
            <h2>Style stories</h2>
            <p>Classic, modern, and minimal silhouettes curated for online shoppers.</p>
          </div>
        </div>
        <div className="editorial-grid">
          {editorialTiles.map((tile) => (
            <article
              key={tile.title}
              className="editorial-card"
              style={{
                backgroundImage: `url(${tile.image}), url(${tile.fallback})`,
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
    </main>
  );
}
