import { Link, Outlet } from "react-router-dom";
import { navLinks } from "../data/catalog";

export default function Layout() {
  return (
    <div className="page">
      <div className="topbar">
        <p>Online exclusive drop - free shipping on orders above INR 1499.</p>
        <div className="topbar-links">
          <span>925 certified</span>
          <span>Hypoallergenic</span>
          <span>Secure checkout</span>
        </div>
      </div>

      <header className="site-header">
        <nav className="nav">
          <Link className="logo" to="/">
            Sarvaa
          </Link>
          <div className="nav-links">
            {navLinks.map((link) =>
              link.type === "route" ? (
                <Link key={link.label} to={link.to}>
                  {link.label}
                </Link>
              ) : (
                <a key={link.label} href={link.to}>
                  {link.label}
                </a>
              )
            )}
          </div>
          <div className="nav-actions">
            <Link className="btn primary" to="/shop">
              Shop Now
            </Link>
          </div>
        </nav>
      </header>

      <Outlet />

      <footer className="footer" id="support">
        <div>
          <div className="logo">Sarvaa</div>
          <p>Premium 925 silver, designed for online-first shoppers.</p>
        </div>
        <div className="footer-links">
          <div>
            <h4>Shop</h4>
            <Link to="/shop">Collections</Link>
            <Link to="/shop">Bestsellers</Link>
            <Link to="/#gifting">Gifting</Link>
            <Link to="/lookbook">Lookbook</Link>
          </div>
          <div>
            <h4>Support</h4>
            <a href="#">Shipping</a>
            <a href="#">Returns</a>
            <a href="#">Order tracking</a>
            <a href="#">FAQs</a>
          </div>
          <div>
            <h4>Contact</h4>
            <a href="#">Live chat</a>
            <a href="#">WhatsApp</a>
            <a href="#">Email</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
