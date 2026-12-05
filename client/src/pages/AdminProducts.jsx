
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  fetchProducts,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
} from "../services/products";
import "./AdminProducts.css";

const DEFAULT_CATEGORIES = [
  "Accessories",
  "Apparel",
  "Drinkware",
  "Stationery",
];
const ADD_CATEGORY_OPTION = "__add_category__";

const emptyForm = {
  name: "",
  category: "",
  price: "",
  stock: "",
  image: "",
  description: "",
  has_sizes: false,
  sizes: "",
  size_stock: {},
};

const formatPrice = (price) =>
  Number(price).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function isValidImageReference(value) {
  if (!value || (value.startsWith("/") && !value.startsWith("//"))) {
    return true;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function AdminProducts() {
  const { token } = useAuth();

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [inventorySearch, setInventorySearch] = useState("");
  const [inventoryCategory, setInventoryCategory] =
    useState("all");

  const inventoryCategories = useMemo(
    () =>
      [
        ...new Set(
          products
            .map((product) => product.category)
            .filter(Boolean)
        ),
      ].sort((first, second) => first.localeCompare(second)),
    [products]
  );

  const visibleProducts = useMemo(() => {
    const query = inventorySearch.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        inventoryCategory === "all" ||
        product.category === inventoryCategory;
      const searchableText = [
        product.name,
        product.category,
        product.description,
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesCategory &&
        (!query || searchableText.includes(query))
      );
    });
  }, [products, inventorySearch, inventoryCategory]);

  useEffect(() => {
    let active = true;

    fetchProducts()
      .then((data) => {
        if (active) setProducts(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function startEditing(product) {
    setEditingId(product.id);
    setAddingCategory(false);
    setNewCategory("");
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      image: product.image || "",
      description: product.description || "",
      has_sizes: Boolean(product.has_sizes),
      sizes: (product.sizes || []).join(", "),
      size_stock: Object.fromEntries(
        (product.size_stock || []).map((entry) => [
          entry.size,
          String(entry.stock),
        ])
      ),
    });
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setAddingCategory(false);
    setNewCategory("");
    setForm({ ...emptyForm });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (busy) return;

    setBusy(true);
    setError("");
    setNotice("");

    const sizes = form.has_sizes
      ? form.sizes
          .split(",")
          .map((size) => size.trim())
          .filter(Boolean)
      : [];
    const sizeStockEntries = sizes.map((size) => ({
      size,
      stock:
        form.size_stock[size] === undefined ||
        form.size_stock[size] === ""
          ? null
          : Number(form.size_stock[size]),
    }));
    const hasAnySizeStock = sizeStockEntries.some(
      (entry) => entry.stock !== null
    );
    const hasAllSizeStock =
      sizeStockEntries.length > 0 &&
      sizeStockEntries.every(
        (entry) =>
          Number.isSafeInteger(entry.stock) &&
          entry.stock >= 0
      );
    const editingProduct = products.find(
      (product) => product.id === editingId
    );
    const keepsLegacyStock =
      Boolean(
        form.has_sizes &&
          editingProduct?.has_sizes &&
          editingProduct.size_stock?.length === 0 &&
          !hasAnySizeStock
      );
    const totalSizeStock = hasAllSizeStock
      ? sizeStockEntries.reduce(
          (total, entry) => total + entry.stock,
          0
        )
      : null;

    const data = {
      name: form.name.trim(),
      category: addingCategory
        ? newCategory.trim()
        : form.category.trim(),
      price: Number(form.price),
      stock: form.has_sizes && hasAllSizeStock
        ? totalSizeStock
        : Number(form.stock),
      image: form.image.trim(),
      description: form.description.trim(),
      has_sizes: form.has_sizes,
      sizes,
      size_stock:
        form.has_sizes && hasAllSizeStock
          ? sizeStockEntries
          : [],
    };

    try {
      if (
        !data.name ||
        !data.category ||
        form.price.trim() === "" ||
        !Number.isFinite(data.price) ||
        data.price < 0 ||
        (!data.has_sizes &&
          (form.stock.trim() === "" ||
            !Number.isSafeInteger(data.stock) ||
            data.stock < 0)) ||
        (keepsLegacyStock &&
          (form.stock.trim() === "" ||
            !Number.isSafeInteger(data.stock) ||
            data.stock < 0)) ||
        (data.has_sizes &&
          (data.sizes.length === 0 ||
            new Set(data.sizes).size !== data.sizes.length ||
            (!hasAllSizeStock && !keepsLegacyStock))) ||
        (hasAllSizeStock && !Number.isSafeInteger(totalSizeStock))
      ) {
        throw new Error(
          "Enter valid product details and a whole-number stock count for every size."
        );
      }

      if (!isValidImageReference(data.image)) {
        throw new Error(
          "Enter a local image path or an HTTP(S) image URL."
        );
      }

      const result = editingId
        ? await updateAdminProduct(token, editingId, data)
        : await createAdminProduct(token, data);

      if (!result?.success || !result.product) {
        throw new Error("Invalid product response.");
      }

      if (editingId) {
        setProducts((current) =>
          current.map((product) =>
            product.id === editingId
              ? result.product
              : product
          )
        );
      } else {
        setProducts((current) => [
          result.product,
          ...current,
        ]);
      }

      setNotice(result.message || "Product saved.");
      resetForm();
    } catch (err) {
      setError(err.message || "Unable to save product.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(product) {
    if (busy) return;

    const confirmed = window.confirm(
      `Delete "${product.name}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const result = await deleteAdminProduct(
        token,
        product.id
      );

      if (!result?.success) {
        throw new Error("Deletion was not confirmed.");
      }

      setProducts((current) =>
        current.filter(
          (item) => item.id !== product.id
        )
      );

      if (editingId === product.id) resetForm();

      setNotice("Product deleted successfully.");
    } catch (err) {
      setError(err.message || "Unable to delete product.");
    } finally {
      setBusy(false);
    }
  }

  const formSizes = form.has_sizes
    ? form.sizes
        .split(",")
        .map((size) => size.trim())
        .filter(Boolean)
    : [];
  const hasEnteredSizeStock = formSizes.some(
    (size) =>
      form.size_stock[size] !== undefined &&
      form.size_stock[size] !== ""
  );
  const hasAllSizeStock =
    formSizes.length > 0 &&
    formSizes.every((size) => {
      const value = form.size_stock[size];
      return (
        value !== undefined &&
        value !== "" &&
        Number.isSafeInteger(Number(value)) &&
        Number(value) >= 0
      );
    });
  const totalSizeStock = hasAllSizeStock
    ? formSizes.reduce(
        (total, size) =>
          total + Number(form.size_stock[size]),
        0
      )
    : null;
  const currentEditingProduct = products.find(
    (product) => product.id === editingId
  );
  const categoryOptions = [
    ...new Set([
      ...DEFAULT_CATEGORIES,
      ...products
        .map((product) => product.category)
        .filter(
          (category) =>
            typeof category === "string" &&
            category.trim().length > 0
        ),
    ]),
  ].sort((first, second) => first.localeCompare(second));
  const keepsLegacyStock =
    Boolean(
      form.has_sizes &&
        currentEditingProduct?.has_sizes &&
        currentEditingProduct.size_stock?.length === 0 &&
        !hasEnteredSizeStock
    );

  return (
    <section className="admin-products-page">
      <div className="admin-products-container">
        <div className="admin-products-header">
          <div>
            <p className="admin-eyebrow">
              BULLDOG EXCHANGE / ADMIN
            </p>
            <h1>Product Management</h1>
            <p>
              Manage merchandise, pricing, and inventory.
            </p>
          </div>

          <Link to="/shop">View Storefront</Link>
        </div>

        {error && (
          <p className="admin-alert admin-alert-error" role="alert">
            {error}
          </p>
        )}

        {notice && (
          <p className="admin-alert admin-alert-success" role="status">
            {notice}
          </p>
        )}

        <div className="admin-products-layout">
          <form
            className="admin-product-panel"
            onSubmit={handleSubmit}
          >
            <h2>
              {editingId ? "Edit Product" : "Add Product"}
            </h2>

            <label>
              Product Name
              <input
                required
                maxLength={150}
                value={form.name}
                onChange={(e) =>
                  updateField("name", e.target.value)
                }
              />
            </label>

            <label>
              Category
              <select
                required
                value={
                  addingCategory
                    ? ADD_CATEGORY_OPTION
                    : form.category
                }
                onChange={(event) => {
                  if (event.target.value === ADD_CATEGORY_OPTION) {
                    setAddingCategory(true);
                    setNewCategory("");
                    updateField("category", "");
                    return;
                  }

                  setAddingCategory(false);
                  setNewCategory("");
                  updateField("category", event.target.value);
                }}
              >
                <option value="" disabled>
                  Select a category
                </option>
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
                <option value={ADD_CATEGORY_OPTION}>
                  Add a new category…
                </option>
              </select>
            </label>

            {addingCategory && (
              <label>
                New category name
                <input
                  required
                  maxLength={50}
                  autoFocus
                  value={newCategory}
                  onChange={(event) =>
                    setNewCategory(event.target.value)
                  }
                  placeholder="e.g. Accessories"
                />
              </label>
            )}

            <div className="admin-form-row">
              <label>
                Price (₱)
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) =>
                    updateField("price", e.target.value)
                  }
                />
              </label>

              {!form.has_sizes && (
                <label>
                  Stock
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={(e) =>
                      updateField("stock", e.target.value)
                    }
                  />
                </label>
              )}
            </div>

            <label>
              Image path or URL
              <input
                type="text"
                value={form.image}
                onChange={(e) =>
                  updateField("image", e.target.value)
                }
                placeholder="/images/products/cap.jpg"
              />
            </label>

            {form.image.trim() &&
              isValidImageReference(form.image.trim()) && (
                <div className="admin-image-preview">
                  <img
                    src={form.image.trim()}
                    alt=""
                  />
                  <span>Image preview</span>
                </div>
              )}

            <label>
              Description
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  updateField("description", e.target.value)
                }
              />
            </label>

            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={form.has_sizes}
                onChange={(e) =>
                  updateField("has_sizes", e.target.checked)
                }
              />
              Product has sizes
            </label>

            {form.has_sizes && (
              <>
                <label>
                  Available Sizes
                  <input
                    required
                    value={form.sizes}
                    onChange={(e) =>
                      updateField("sizes", e.target.value)
                    }
                    placeholder="S, M, L, XL"
                  />
                </label>

                <fieldset className="admin-size-stock">
                  <legend>Stock by size</legend>
                  {formSizes.map((size) => (
                    <label key={size}>
                      {size}
                      <input
                        required={!keepsLegacyStock}
                        type="number"
                        min="0"
                        step="1"
                        value={form.size_stock[size] ?? ""}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            size_stock: {
                              ...current.size_stock,
                              [size]: event.target.value,
                            },
                          }))
                        }
                        aria-label={`Stock for size ${size}`}
                      />
                    </label>
                  ))}
                </fieldset>

                {keepsLegacyStock ? (
                  <p
                    className="admin-inventory-note"
                    role="note"
                  >
                    Current shared stock ({form.stock})
                    remains active until you enter a stock
                    count for every size.
                  </p>
                ) : (
                  hasAllSizeStock && (
                    <p
                      className="admin-inventory-note"
                      role="status"
                    >
                      Total stock: {totalSizeStock}
                    </p>
                  )
                )}
              </>
            )}

            <div className="admin-form-actions">
              <button type="submit" disabled={busy}>
                {busy
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Add Product"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="admin-secondary-button"
                  onClick={resetForm}
                  disabled={busy}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="admin-product-panel">
            <div className="admin-list-heading">
              <h2>Inventory</h2>
              <span role="status">
                Showing {visibleProducts.length} of {products.length}{" "}
                products
              </span>
            </div>

            {loading ? (
              <p>Loading inventory...</p>
            ) : (
              <>
                <div className="admin-inventory-toolbar">
                  <label htmlFor="admin-inventory-search">
                    Search inventory
                    <input
                      id="admin-inventory-search"
                      type="search"
                      value={inventorySearch}
                      placeholder="Name, category, or description"
                      onChange={(event) =>
                        setInventorySearch(event.target.value)
                      }
                    />
                  </label>

                  <label htmlFor="admin-inventory-category">
                    Filter by category
                    <select
                      id="admin-inventory-category"
                      value={inventoryCategory}
                      onChange={(event) =>
                        setInventoryCategory(event.target.value)
                      }
                    >
                      <option value="all">All categories</option>
                      {inventoryCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {visibleProducts.length === 0 ? (
                  <div className="admin-inventory-empty">
                    <p>
                      {products.length === 0
                        ? "No products available."
                        : "No products match these filters."}
                    </p>
                    {products.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setInventorySearch("");
                          setInventoryCategory("all");
                        }}
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="admin-product-list">
                    {visibleProducts.map((product) => (
                      <article
                        className="admin-product-row"
                        key={product.id}
                      >
                        <div className="admin-product-summary">
                          {product.image ? (
                            <img
                              className="admin-product-thumbnail"
                              src={product.image}
                              alt=""
                              loading="lazy"
                            />
                          ) : (
                            <div className="admin-product-thumbnail admin-product-no-image">
                              No image
                            </div>
                          )}

                          <div className="admin-product-copy">
                            <h3>{product.name}</h3>
                            <p>{product.category}</p>
                            <p>
                              ₱{formatPrice(product.price)}
                              {" · "}
                              {product.size_stock?.length
                                ? `Sizes: ${product.size_stock
                                    .map(
                                      (entry) =>
                                        `${entry.size} ${entry.stock}`
                                    )
                                    .join(" · ")}`
                                : product.has_sizes
                                  ? `Shared stock: ${product.stock} (per-size counts not set)`
                                  : `Stock: ${product.stock}`}
                            </p>
                          </div>
                        </div>

                        <div className="admin-row-actions">
                          <button
                            type="button"
                            onClick={() => startEditing(product)}
                            disabled={busy}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="admin-delete-button"
                            onClick={() => handleDelete(product)}
                            disabled={busy}
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AdminProducts;
