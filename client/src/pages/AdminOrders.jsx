import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "../context/AuthContext";
import {
  fetchAdminOrders,
  updateAdminOrderStatus,
} from "../services/adminOrders";
import "./AdminOrders.css";

const nextStatus = {
  pending: "processing",
  processing: "shipped",
  shipped: "completed",
};

const orderStatuses = [
  "pending",
  "processing",
  "shipped",
  "completed",
  "cancelled",
];

const peso = (amount) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);

function AdminOrders() {
  const { token, handleUnauthorized } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredOrders = useMemo(() => {
    const terms = searchQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return orders.filter((order) => {
      if (
        statusFilter !== "all" &&
        order.status !== statusFilter
      ) {
        return false;
      }

      const searchableText = [
        order.id,
        order._id,
        order.user_id,
        order.createdAt,
        ...(order.items || []).flatMap((item) => [
          item.name,
          item.size,
          item.quantity,
        ]),
      ]
        .join(" ")
        .toLowerCase();

      return terms.every((term) =>
        searchableText.includes(term)
      );
    });
  }, [orders, searchQuery, statusFilter]);

  const statusCounts = useMemo(
    () =>
      orders.reduce((counts, order) => {
        counts[order.status] = (counts[order.status] || 0) + 1;
        return counts;
      }, {}),
    [orders]
  );
  const hasActiveFilters =
    Boolean(searchQuery.trim()) || statusFilter !== "all";

  const loadOrders = useCallback(async () => {
    try {
      const data = await fetchAdminOrders(token);
      setOrders(data);
      setError("");
    } catch (err) {
      if (err.status === 401) {
        handleUnauthorized(token);
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, handleUnauthorized]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadOrders();
    }, 0);

    return () => window.clearTimeout(id);
  }, [loadOrders]);

  async function changeStatus(order, status) {
    if (busyId) return;

    const orderId = order.id ?? order._id;

    if (!orderId) {
      setError("This order has no valid ID.");
      return;
    }

    if (status === "cancelled") {
      const confirmed = window.confirm(
        "Cancel this order and restore its inventory?"
      );

      if (!confirmed) return;
    }

    setBusyId(orderId);
    setError("");
    setNotice("");

    try {
      const result = await updateAdminOrderStatus(
        token,
        orderId,
        status
      );

      if (!result?.success || !result.order) {
        throw new Error("Order update was not confirmed.");
      }

      setOrders((current) =>
        current.map((item) =>
          (item.id ?? item._id) === orderId
            ? result.order
            : item
        )
      );

      setNotice(result.message || "Order updated.");
    } catch (err) {
      if (err.status === 401) {
        handleUnauthorized(token);
      }

      setError(err.message || "Unable to update order.");
      await loadOrders();
    } finally {
      setBusyId(null);
    }
  }

  function renderActions(order) {
    const orderId = order.id ?? order._id;
    const next = nextStatus[order.status];
    const canCancel = ["pending", "processing"].includes(
      order.status
    );

    return (
      <div
        className="admin-order-actions"
        role="group"
        aria-label={`Actions for order ${String(orderId).slice(-8)}`}
      >
        {next && (
          <button
            type="button"
            disabled={Boolean(busyId)}
            onClick={() => changeStatus(order, next)}
          >
            {busyId === orderId
              ? "Updating..."
              : `Mark ${next}`}
          </button>
        )}

        {canCancel && (
          <button
            type="button"
            className="admin-cancel-order"
            disabled={Boolean(busyId)}
            onClick={() => changeStatus(order, "cancelled")}
          >
            Cancel Order
          </button>
        )}
      </div>
    );
  }

  function renderItems(order) {
    return (order.items || []).map((item, index) => (
      <div
        className="admin-order-item"
        key={`${item.product_id}-${index}`}
      >
        <span>
          {item.name}
          {item.size ? ` (${item.size})` : ""}
          {" × "}
          {item.quantity}
        </span>
        <strong>{peso(item.price * item.quantity)}</strong>
      </div>
    ));
  }

  function renderOrderId(order) {
    const orderId = order.id ?? order._id;
    return `#${String(orderId).slice(-8).toUpperCase()}`;
  }

  return (
    <section className="admin-orders-page">
      <p className="admin-orders-eyebrow">
        BULLDOG EXCHANGE / ADMIN
      </p>
      <h1>Order Management</h1>
      <p className="admin-orders-description">
        Review orders and manage fulfillment.
      </p>

      {error && (
        <p role="alert" className="admin-orders-error">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="admin-orders-notice">
          {notice}
        </p>
      )}

      {loading ? (
        <p role="status">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="admin-orders-empty">No orders available.</p>
      ) : (
        <>
          <div className="admin-orders-toolbar">
            <div className="admin-orders-filter">
              <label htmlFor="admin-order-search">
                Search orders
              </label>
              <input
                id="admin-order-search"
                type="search"
                value={searchQuery}
                placeholder="Order ID, customer ID, or item"
                aria-describedby="admin-order-search-hint"
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
              />
              <small id="admin-order-search-hint">
                Search the {orders.length} most recent orders.
              </small>
            </div>

            <div className="admin-orders-filter">
              <label htmlFor="admin-order-status-filter">
                Filter by status
              </label>
              <select
                id="admin-order-status-filter"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
              >
                <option value="all">
                  All statuses ({orders.length})
                </option>
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() +
                      status.slice(1)}{" "}
                    ({statusCounts[status] || 0})
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-orders-results">
              <p role="status" aria-live="polite">
                Showing {filteredOrders.length} of {orders.length}{" "}
                orders
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="admin-orders-clear-filters"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="admin-orders-empty">
              <h2>No matching orders</h2>
              <p>Try a different search or status filter.</p>
            </div>
          ) : (
            <>
              <div
                className="admin-orders-table-wrap"
                role="region"
                aria-label="Orders table"
                tabIndex="0"
              >
                <table className="admin-orders-table">
                  <caption>Most recent orders</caption>
                  <thead>
                    <tr>
                      <th scope="col">Order</th>
                      <th scope="col">Items</th>
                      <th scope="col">Total</th>
                      <th scope="col">Status</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => {
                      const orderId = order.id ?? order._id;

                      return (
                        <tr key={orderId}>
                          <th scope="row">
                            <strong>{renderOrderId(order)}</strong>
                            <span className="admin-order-date">
                              {new Date(
                                order.createdAt
                              ).toLocaleString("en-PH")}
                            </span>
                            <span className="admin-order-customer">
                              Customer ID: {String(order.user_id)}
                            </span>
                          </th>
                          <td>
                            <div className="admin-order-items">
                              {renderItems(order)}
                            </div>
                          </td>
                          <td>
                            <strong>
                              {peso(order.total_price)}
                            </strong>
                            <span className="admin-order-payment">
                              Cash on Delivery
                            </span>
                          </td>
                          <td>
                            <span
                              className={`admin-order-status admin-order-status--${order.status}`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td>{renderActions(order)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="admin-orders-cards">
                {filteredOrders.map((order) => {
                  const orderId = order.id ?? order._id;

                  return (
                    <article
                      className="admin-order-card"
                      key={orderId}
                    >
                      <div className="admin-order-header">
                        <div>
                          <h2>Order {renderOrderId(order)}</h2>
                          <p>
                            {new Date(
                              order.createdAt
                            ).toLocaleString("en-PH")}
                          </p>
                          <p>
                            Customer ID: {String(order.user_id)}
                          </p>
                        </div>
                        <span
                          className={`admin-order-status admin-order-status--${order.status}`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <div className="admin-order-items">
                        {renderItems(order)}
                      </div>

                      <div className="admin-order-bottom">
                        <div>
                          <span>Payment: Cash on Delivery</span>
                          <strong>
                            Total: {peso(order.total_price)}
                          </strong>
                        </div>
                        {renderActions(order)}
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}

export default AdminOrders;
