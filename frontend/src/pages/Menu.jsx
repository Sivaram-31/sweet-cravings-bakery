
import { useEffect, useMemo, useState } from "react";
import {
  ShoppingBag,
  Search,
  SlidersHorizontal,
  ArrowLeft,
  RefreshCw
} from "lucide-react";
import API from "../services/api";

function Menu({ addToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/products");
      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Menu loading error:", err);
      setError("Unable to load our menu. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Get available categories from database products
  const categories = useMemo(() => {
    const values = products
      .map((product) => product.category)
      .filter((value) => typeof value === "string" && value.trim());

    return ["All", ...new Set(values)];
  }, [products]);

  // Search, filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (category !== "All") {
      result = result.filter(
        (product) => product.category === category
      );
    }

    if (search.trim()) {
      const term = search.toLowerCase();

      result = result.filter((product) =>
        `${product.name || ""} ${product.description || ""} ${product.category || ""}`
          .toLowerCase()
          .includes(term)
      );
    }

    if (sort === "low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else {
      result.sort((a, b) => Number(a.id) - Number(b.id));
    }

    return result;
  }, [products, category, search, sort]);

  const getImage = (image) => {
    if (image && image.startsWith("http")) {
      return image;
    }

    if (image && image.startsWith("photo-")) {
      return `https://images.unsplash.com/${image}?auto=format&fit=crop&w=700&q=80`;
    }

    return "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80";
  };

  return (
    <div style={{
      background: "#fffaf5",
      minHeight: "100vh",
      color: "#513626",
      fontFamily: "inherit"
    }}>
      {/* Page Header */}
      <section style={{
        background: "linear-gradient(120deg, #f3dfcd, #fff2e5)",
        padding: "55px 6%",
        textAlign: "center"
      }}>
        <a href="/" style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "7px",
          color: "#754b35",
          textDecoration: "none",
          marginBottom: "22px"
        }}>
          <ArrowLeft size={17} /> Back to Home
        </a>

        <p style={{
          letterSpacing: "3px",
          fontSize: "12px",
          fontWeight: "bold"
        }}>
          FRESHLY BAKED WITH LOVE
        </p>

        <h1 style={{
          fontSize: "clamp(32px, 5vw, 48px)",
          margin: "12px 0"
        }}>
          Explore Our Menu
        </h1>

        <p style={{ color: "#765d4b" }}>
          Discover delightful cakes, pastries and treats for every occasion.
        </p>

        <a href="/cart" style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          marginTop: "22px",
          background: "#754b35",
          color: "white",
          padding: "12px 20px",
          borderRadius: "7px",
          textDecoration: "none"
        }}>
          <ShoppingBag size={18} /> View Cart
        </a>
      </section>

      <main style={{ padding: "45px 6%" }}>
        {/* Search and Sorting */}
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "15px",
          justifyContent: "space-between",
          marginBottom: "25px"
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            background: "white",
            border: "1px solid #e7d7ca",
            borderRadius: "8px",
            padding: "0 14px",
            flex: "1",
            minWidth: "220px"
          }}>
            <Search size={19} color="#8b6a53" />

            <input
              type="search"
              placeholder="Search cakes, pastries..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                border: "none",
                outline: "none",
                padding: "14px 0",
                background: "transparent",
                fontSize: "14px"
              }}
            />
          </div>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "white",
            border: "1px solid #e7d7ca",
            borderRadius: "8px",
            padding: "0 12px"
          }}>
            <SlidersHorizontal size={17} />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              style={{
                border: "none",
                outline: "none",
                padding: "13px 5px",
                background: "transparent"
              }}
            >
              <option value="featured">Featured</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filters */}
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          marginBottom: "35px"
        }}>
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              style={{
                padding: "10px 19px",
                borderRadius: "25px",
                border: "1px solid #754b35",
                background: category === item ? "#754b35" : "white",
                color: category === item ? "white" : "#754b35",
                cursor: "pointer"
              }}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Product Count */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px"
        }}>
          <h2 style={{ fontSize: "23px" }}>Our Delicious Collection</h2>
          <span style={{ color: "#8b6a53", fontSize: "14px" }}>
            {filteredProducts.length} products
          </span>
        </div>

        {/* Loading */}
        {loading && (
          <p style={{ textAlign: "center", padding: "50px" }}>
            Loading our delicious collection...
          </p>
        )}

        {/* Error */}
        {!loading && error && (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <p>{error}</p>
            <button onClick={fetchProducts} style={buttonStyle}>
              <RefreshCw size={16} /> Try Again
            </button>
          </div>
        )}

        {/* Empty Database */}
        {!loading && !error && products.length === 0 && (
          <div style={{
            textAlign: "center",
            padding: "55px 20px",
            background: "white",
            borderRadius: "12px"
          }}>
            <h3>Our menu is being prepared!</h3>
            <p>Please visit us again soon for delicious treats.</p>
          </div>
        )}

        {/* No Search Results */}
        {!loading && !error && products.length > 0 &&
          filteredProducts.length === 0 && (
            <div style={{ textAlign: "center", padding: "40px" }}>
              <h3>No matching products found.</h3>
              <p>Try another search or select a different category.</p>
              <button
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
                style={buttonStyle}
              >
                Clear Filters
              </button>
            </div>
          )}

        {/* Product Grid */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            gap: "25px"
          }}>
            {filteredProducts.map((product) => (
              <article key={product.id} style={{
                background: "white",
                borderRadius: "13px",
                overflow: "hidden",
                border: "1px solid #eee0d5",
                boxShadow: "0 5px 18px rgba(80,45,25,0.06)"
              }}>
                <div style={{ position: "relative" }}>
                  <img
                    src={getImage(product.image)}
                    alt={product.name || "Bakery product"}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80";
                    }}
                    style={{
                      width: "100%",
                      height: "220px",
                      objectFit: "cover"
                    }}
                  />

                  {product.tag && (
                    <span style={{
                      position: "absolute",
                      top: "12px",
                      left: "12px",
                      background: "#754b35",
                      color: "white",
                      padding: "6px 11px",
                      borderRadius: "20px",
                      fontSize: "12px"
                    }}>
                      {product.tag}
                    </span>
                  )}
                </div>

                <div style={{ padding: "18px" }}>
                  <small style={{
                    color: "#a16e4d",
                    textTransform: "capitalize"
                  }}>
                    {product.category || "Freshly Baked"}
                  </small>

                  <h3 style={{ margin: "9px 0" }}>
                    {product.name}
                  </h3>

                  <p style={{
                    color: "#806e61",
                    fontSize: "13px",
                    lineHeight: "1.6",
                    minHeight: "42px"
                  }}>
                    {product.description ||
                      "Deliciously prepared with quality ingredients for your special moments."}
                  </p>

                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "10px",
                    marginTop: "15px"
                  }}>
                    <strong style={{
                      fontSize: "20px",
                      color: "#754b35"
                    }}>
                      ₹{product.price}
                    </strong>

                    <button
                      onClick={() => addToCart(product)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "7px",
                        padding: "10px 13px",
                        background: "#754b35",
                        color: "white",
                        border: "none",
                        borderRadius: "7px",
                        cursor: "pointer"
                      }}
                    >
                      <ShoppingBag size={16} />
                      Add
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <footer style={{
        background: "#3f2a20",
        color: "white",
        textAlign: "center",
        padding: "25px"
      }}>
        <h3>Sweet Cravings Bakery</h3>
        <p>Making your sweetest moments unforgettable.</p>
        <a href="/" style={{ color: "#f4d7b9" }}>Back to Home</a>
      </footer>
    </div>
  );
}

const buttonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  padding: "11px 18px",
  background: "#754b35",
  color: "white",
  border: "none",
  borderRadius: "7px",
  cursor: "pointer"
};

export default Menu;
