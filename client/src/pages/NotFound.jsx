import { Link } from "react-router-dom";
import "./NotFound.css";

function NotFound() {
  return (
    <main
      className="not-found-page"
      id="main-content"
      tabIndex="-1"
    >
      <div className="not-found-content">
        <p className="not-found-code">404</p>
        <h1>Page not found</h1>
        <p>
          That address doesn't match a page in this
          storefront.
        </p>

        <div className="not-found-actions">
          <Link to="/">Go to home</Link>
          <Link to="/shop">Browse products</Link>
        </div>
      </div>
    </main>
  );
}

export default NotFound;
