
import "./Footer.css";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-about">
            <a href="/" className="footer-brand">
              <span>BULLDOG</span>EXCHANGE
            </a>

            <p>
              A student-created course prototype for a merchandise
              storefront.
            </p>
          </div>

          <div className="footer-column">
            <h3>QUICK LINKS</h3>
            <a href="/shop">Shop All</a>
            <a href="/about">About Us</a>
            <a href="/cart">Cart</a>
          </div>

          <div className="footer-column">
            <h3>PROJECT NOTICE</h3>
            <p>
              This is not an official National University store and
              is not affiliated with or endorsed by the university.
              Product images are illustrative and do not represent
              actual official merchandise.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          © 2026 Bulldog Exchange. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
