
import { Link } from "react-router-dom";
import "./ProductCard.css";

function ProductCard({ product }) {
  const isOutOfStock =
    product.is_out_of_stock ?? product.stock <= 0;

  return (
    <article className="product-card">
      <Link
        to={`/products/${product.id}`}
        className="product-card-image-link"
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="product-card-image"
            loading="lazy"
          />
        ) : (
          <div className="product-card-placeholder">
            <span>BULLDOG EXCHANGE</span>
            <p>No product image</p>
          </div>
        )}

        {isOutOfStock && (
          <span className="product-card-badge">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="product-card-content">
        <p className="product-card-category">
          {product.category}
        </p>

        <h3 className="product-card-name">
          <Link to={`/products/${product.id}`}>
            {product.name}
          </Link>
        </h3>

        <div className="product-card-bottom">
          <span className="product-card-price">
            ₱{Number(product.price).toLocaleString("en-PH")}
          </span>

          <span className="product-card-stock">
            {isOutOfStock
              ? "Unavailable"
              : product.has_sizes
                ? `${product.stock} available across sizes`
                : `${product.stock} available`}
          </span>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
