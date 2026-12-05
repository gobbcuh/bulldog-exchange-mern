
import { useEffect, useMemo, useState } from "react";
import { fetchProducts } from "../services/products";
import ProductCard from "../components/ProductCard";
import "./Shop.css";

function Shop() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  
  const categories = useMemo(() => {
    const availableCategories = products
      .map((product) => product.category)
      .filter(
        (value) =>
          typeof value === "string" &&
          value.trim().length > 0
      );
  
    return [
      "All",
      ...new Set(availableCategories),
    ];
  }, [products]);
  

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const data = await fetchProducts();

        if (active) {
          setProducts(data);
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

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const search = searchTerm.trim().toLocaleLowerCase();
    const result =
      category === "All"
        ? [...products]
        : products.filter(
            (product) => product.category === category
          );

    const matchingProducts = search
      ? result.filter((product) =>
          [
            product.name,
            product.category,
            product.description,
          ]
            .filter(Boolean)
            .join(" ")
            .toLocaleLowerCase()
            .includes(search)
        )
      : result;

    if (sort === "price-asc") {
      matchingProducts.sort((a, b) => a.price - b.price);
    }

    if (sort === "price-desc") {
      matchingProducts.sort((a, b) => b.price - a.price);
    }

    return matchingProducts;
  }, [products, category, sort, searchTerm]);

  return (
    <main
      className="shop-page"
      id="main-content"
      tabIndex="-1"
    >
      <header className="shop-header">
        <div className="shop-container">
          <h1>
            Shop <span>{category}</span>
          </h1>
          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {loading
              ? "Loading products..."
              : error
                ? "The catalog is unavailable."
                : `${filteredProducts.length} ${
                    filteredProducts.length === 1
                      ? "product"
                      : "products"
                  } available`}
          </p>
        </div>
      </header>

      <section
        className="shop-container shop-content"
        aria-busy={loading}
      >
        <div className="shop-filters">
          <div
            className="shop-categories"
            role="group"
            aria-label="Filter by category"
          >
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={
                  category === item
                    ? "shop-category active"
                    : "shop-category"
                }
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="shop-toolbar">
            <label htmlFor="shop-search">
              Search products
            </label>
            <input
              id="shop-search"
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Name, category, or description"
            />

            <label htmlFor="shop-sort">
              Sort by
            </label>

            <select
              id="shop-sort"
              aria-label="Sort products"
              value={sort}
              onChange={(event) =>
                setSort(event.target.value)
              }
            >
              <option value="default">
                Sort by: Default
              </option>
              <option value="price-asc">
                Price: Low → High
              </option>
              <option value="price-desc">
                Price: High → Low
              </option>
            </select>

            <span
              className="shop-showing-count"
            >
              {!loading &&
                `Showing ${filteredProducts.length} ${
                    filteredProducts.length === 1
                      ? "item"
                      : "items"
                  }`}
            </span>
          </div>
        </div>

        {error && (
          <p role="alert">
            Unable to load products: {error}
          </p>
        )}

        {!loading &&
          !error &&
          filteredProducts.length === 0 && (
            <div className="shop-empty">
              <h2>No products found</h2>
              <p>
                {searchTerm.trim()
                  ? `No results for “${searchTerm.trim()}”. Try another search or category.`
                  : "Try selecting a different category or changing your search."}
              </p>
              {searchTerm && (
                <button
                  type="button"
                  className="shop-clear-search"
                  onClick={() => setSearchTerm("")}
                >
                  Clear search
                </button>
              )}
            </div>
          )}

        {!loading &&
          !error &&
          filteredProducts.length > 0 && (
            <div className="shop-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}
      </section>
    </main>
  );
}

export default Shop;
