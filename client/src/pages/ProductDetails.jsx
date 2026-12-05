
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchProductById } from "../services/products";
import { useCart } from "../context/CartContext";
import {
  getQuantityInCart,
  getStockForSize,
  usesSizeInventory,
} from "../utils/inventory";
import "./ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart, cart, cartCount } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [cartFeedback, setCartFeedback] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setError("");
      setProduct(null);
      setSelectedSize("");
      setQuantity(1);
      setCartFeedback(null);

      try {
        const data = await fetchProductById(id);

        if (active) {
          setProduct(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [id]);

  function handleSizeChange(size) {
    setSelectedSize(size);
    setQuantity(1);
    setCartFeedback(null);
  }

  function handleQuantityDecrease() {
    setQuantity((current) => Math.max(1, current - 1));
    setCartFeedback(null);
  }

  function handleQuantityIncrease() {
    if (!product) {
      return;
    }

    const stock = selectedSize
      ? getStockForSize(product, selectedSize)
      : Number(product.stock);
    const sizeSpecific = usesSizeInventory(product);
    const alreadyInCart = getQuantityInCart(
      cart,
      product.id,
      selectedSize,
      sizeSpecific
    );
    const availableToAdd = Math.max(
      0,
      stock - alreadyInCart
    );

    setQuantity((current) =>
      Math.min(availableToAdd, current + 1)
    );

    setCartFeedback(null);
  }

  function handleAddToCart() {
    if (!product || Number(product.stock) <= 0) {
      return;
    }

    if (
      product.has_sizes &&
      product.sizes.length > 0 &&
      !selectedSize
    ) {
      setCartFeedback({
        success: false,
        message: "Choose a size before adding this item.",
      });
      return;
    }

    if (
      selectedSize &&
      getStockForSize(product, selectedSize) <= 0
    ) {
      setCartFeedback({
        success: false,
        message: `Size ${selectedSize} is out of stock.`,
      });
      return;
    }

    const result = addToCart(
      product,
      quantity,
      selectedSize
    );

    setCartFeedback(result);
  }

  if (loading) {
    return (
      <main
        className="product-message"
        id="main-content"
        tabIndex="-1"
        aria-live="polite"
      >
        <p>Loading product details...</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main
        className="product-message"
        id="main-content"
        tabIndex="-1"
      >
        <section
          className="product-message-card"
          role="alert"
        >
          <p className="product-message-eyebrow">
            PRODUCT UNAVAILABLE
          </p>
          <h1>We couldn't find that item.</h1>
          <p>
            It may have been removed, or the link may be
            incorrect.
          </p>
          <Link to="/shop">Browse products</Link>
        </section>
      </main>
    );
  }

  const availableSizes = Array.isArray(product.sizes)
    ? product.sizes
    : [];

  const needsSize =
    product.has_sizes && availableSizes.length > 0;
  const sizeSpecific = usesSizeInventory(product);
  const outOfStock = Number(product.stock) <= 0;
  const selectedSizeStock = selectedSize
    ? getStockForSize(product, selectedSize)
    : Number(product.stock);
  const quantityInCart = getQuantityInCart(
    cart,
    product.id,
    selectedSize,
    sizeSpecific
  );
  const quantityLimit = Math.max(
    0,
    selectedSizeStock - quantityInCart
  );
  const selectedSizeOutOfStock =
    Boolean(selectedSize) && selectedSizeStock <= 0;

  return (
    <main
      className="product-details-page"
      id="main-content"
      tabIndex="-1"
    >
      <div className="product-details-container">
        <Link className="product-back-link" to="/shop">
          ← Back to Shop
        </Link>

        <div className="product-details-grid">
          <div className="product-details-image">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
              />
            ) : (
              <div className="product-details-placeholder">
                <strong>BULLDOG EXCHANGE</strong>
                <span>No product image</span>
              </div>
            )}
          </div>

          <div className="product-details-info">
            <p className="product-details-category">
              {product.category}
            </p>

            <h1>{product.name}</h1>

            <p className="product-details-price">
              ₱
              {Number(product.price).toLocaleString(
                "en-PH"
              )}
            </p>

            <p className="product-details-description">
              {product.description ||
                "No description available."}
            </p>

            <p className="product-details-availability">
              {outOfStock
                ? "Out of stock"
                : sizeSpecific
                  ? `${product.stock} items available across sizes`
                  : `${product.stock} items available`}
            </p>

            {needsSize && (
              <div className="product-size-section">
                <h2>Select Size</h2>

                <div className="product-size-options">
                  {availableSizes.map((size) => {
                    const sizeOutOfStock =
                      sizeSpecific &&
                      getStockForSize(product, size) <= 0;

                    return (
                      <button
                        key={size}
                        type="button"
                        className={
                          `product-size${selectedSize === size ? " active" : ""}`
                        }
                        onClick={() =>
                          handleSizeChange(size)
                        }
                        disabled={sizeOutOfStock}
                        aria-pressed={
                          selectedSize === size
                        }
                      >
                        {size}
                        {sizeOutOfStock &&
                          " (Out of stock)"}
                      </button>
                    );
                  })}
                </div>
                <p className="product-size-hint">
                  {selectedSize
                    ? sizeSpecific
                      ? selectedSizeOutOfStock
                        ? `Size ${selectedSize} is out of stock.`
                        : `Size ${selectedSize}: ${selectedSizeStock} in stock; ${quantityLimit} available to add.`
                      : `Selected size: ${selectedSize}`
                    : "Choose a size before adding this item."}
                </p>
              </div>
            )}

            <div className="product-quantity-section">
              <h2>Quantity</h2>

              <div className="product-quantity-controls">
                <button
                  type="button"
                  onClick={handleQuantityDecrease}
                  disabled={
                    quantity <= 1 || outOfStock
                  }
                  aria-label="Decrease quantity"
                >
                  −
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  onClick={handleQuantityIncrease}
                  disabled={
                    quantity >= quantityLimit ||
                    outOfStock ||
                    selectedSizeOutOfStock
                  }
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            <button
              className="product-add-button"
              type="button"
              onClick={handleAddToCart}
              disabled={
                outOfStock ||
                selectedSizeOutOfStock ||
                (Boolean(selectedSize) && quantityLimit < 1)
              }
            >
              {outOfStock
                ? "Out of Stock"
                : "Add to Cart"}
            </button>

            {cartFeedback && (
              <div
                className={
                  cartFeedback.success
                    ? "product-cart-feedback product-cart-feedback-success"
                    : "product-cart-feedback product-cart-feedback-error"
                }
                role={cartFeedback.success ? "status" : "alert"}
              >
                <span>{cartFeedback.message}</span>
                {cartFeedback.success && (
                  <Link to="/cart">View cart</Link>
                )}
              </div>
            )}

            <p className="product-cart-count">
              {cartCount} {cartCount === 1 ? "item" : "items"} in cart
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
