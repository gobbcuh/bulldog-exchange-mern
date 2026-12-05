
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-about">
            <Link to="/" className="footer-brand">
              <span>BULLDOG</span>EXCHANGE
            </Link>

            <p>
              Find campus-inspired apparel, accessories, and everyday
              essentials.
            </p>
          </div>

          <div className="footer-column">
            <h3>Quick links</h3>
            <Link to="/shop">Shop All</Link>
            <Link to="/about">About Us</Link>
            <Link to="/cart">Cart</Link>
          </div>

          <div className="footer-column">
            <h3>Project notice</h3>
            <p>
              This is not an official National University store and
              is not affiliated with or endorsed by the university.
              Product images are illustrative and do not represent
              actual official merchandise.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} Bulldog Exchange. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
