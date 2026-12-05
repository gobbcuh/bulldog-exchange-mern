import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthenticatedApi } from "../hooks/useAuthenticatedApi";
import { fetchMyOrders } from "../services/orders";
import "./CustomerOrders.css";

const formatPrice = (value) =>
  Number(value).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatDate = (value) =>
  new Date(value).toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const statusLabels = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  completed: "Completed",
  cancelled: "Cancelled",
};

function CustomerOrders() {
  const request = useAuthenticatedApi();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      try {
        const result = await fetchMyOrders(request);
        if (active) {
          setOrders(result);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError.message || "Unable to load your orders."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      active = false;
    };
  }, [request, retryCount]);

  function handleRetry() {
    setError("");
    setLoading(true);
    setRetryCount((count) => count + 1);
  }

  return (
    <main
      className="customer-orders-page"
      id="main-content"
      tabIndex="-1"
    >
      <header className="customer-orders-heading">
        <div>
          <p className="customer-orders-eyebrow">YOUR ACCOUNT</p>
          <h1>My Orders</h1>
          <p>Review your order status and purchase details.</p>
        </div>
        <Link to="/shop" className="customer-orders-shop-link">
          Browse products
        </Link>
      </header>

      {loading ? (
        <p className="customer-orders-message" role="status">
          Loading your orders…
        </p>
      ) : error ? (
        <section className="customer-orders-empty" role="alert">
          <h2>We couldn’t load your orders</h2>
          <p>{error}</p>
          <button type="button" onClick={handleRetry}>
            Try again
          </button>
        </section>
      ) : orders.length === 0 ? (
        <section className="customer-orders-empty">
          <h2>No orders yet</h2>
          <p>Your completed checkouts will appear here.</p>
          <Link to="/shop">Explore the shop</Link>
        </section>
      ) : (
        <div className="customer-orders-list">
          {orders.map((order) => (
            <article
              className="customer-order-card"
              key={order.id}
              aria-labelledby={`order-title-${order.id}`}
            >
              <header className="customer-order-header">
                <div>
                  <p className="customer-order-label">
                    Order placed
                  </p>
                  <p className="customer-order-date">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
                <span
                  className={`customer-order-status customer-order-status--${order.status}`}
                >
                  {statusLabels[order.status] || "Unknown status"}
                </span>
              </header>

              <div className="customer-order-meta">
                <h2 id={`order-title-${order.id}`}>
                  Order details
                </h2>
                <p>
                  Order ID <span>{order.id}</span>
                </p>
              </div>

              <ul className="customer-order-items">
                {order.items.map((item, index) => (
                  <li
                    className="customer-order-item"
                    key={`${item.product_id}-${item.size || "standard"}-${index}`}
                  >
                    <div>
                      <strong>{item.name}</strong>
                      <span>
                        {item.size ? `Size ${item.size} · ` : ""}
                        Qty {item.quantity}
                      </span>
                    </div>
                    <strong>
                      ₱{formatPrice(item.price * item.quantity)}
                    </strong>
                  </li>
                ))}
              </ul>

              <footer className="customer-order-footer">
                <span>Cash on delivery</span>
                <p>
                  Total <strong>₱{formatPrice(order.total_price)}</strong>
                </p>
              </footer>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default CustomerOrders;
