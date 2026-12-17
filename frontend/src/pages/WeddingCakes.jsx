
import { useEffect, useMemo, useState } from "react";
import {
  ShoppingBag,
  Search,
  ArrowLeft,
  Heart,
  RefreshCw
} from "lucide-react";
import API from "../services/api";

function WeddingCakes({ addToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/products");
      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Wedding cakes loading error:", err);
      setError("Unable to load wedding cakes. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const weddingProducts = useMemo(() => {
    let result = products.filter((product) =>
      `${product.name || ""} ${product.category || ""} ${product.description || ""}`
        .toLowerCase()
        .includes("wedding")
    );

    if (search.trim()) {
      const term = search.toLowerCase();

      result = result.filter((product) =>
        `${product.name || ""} ${product.category || ""} ${product.description || ""}`
          .toLowerCase()
          .includes(term)
      );
    }

    if (sort === "low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return result;
  }, [products, search, sort]);

  const getImage = (image) => {
    if (image && image.startsWith("http")) return image;

    if (image && image.startsWith("photo-")) {
      return `https://images.unsplash.com/${image}?auto=format&fit=crop&w=700&q=80`;
    }

    return "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=700&q=80";
  };

  return (
    <div style={{
      background: "#fffaf5",
      minHeight: "100vh",
      color: "#513626"
    }}>
      {/* Wedding Hero */}
      <section style={{
        padding: "65px 6%",
        textAlign: "center",
        background: "linear-gradient(120deg, #f4e8df, #fff5ed)"
      }}>
        <a href="/" style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 7,
          color: "#754b35",
          textDecoration: "none",
          marginBottom: 20
        }}>
          <ArrowLeft size={17} /> Back to Home
        </a>

        <Heart size={40} color="#a65e45" />

        <p style={{
          letterSpacing: 3,
          fontSize: 12,
          fontWeight: "bold",
          marginTop: 15
        }}>
          MADE FOR YOUR SPECIAL DAY
        </p>

        <h1 style={{
          fontSize: "clamp(32px, 5vw, 48px)",
          margin: "12px 0"
        }}>
          Wedding Cakes
        </h1>

        <p style={{
          maxWidth: 650,
          margin: "0 auto",
          lineHeight: 1.8,
          color: "#765d4b"
        }}>
          Celebrate love with beautiful cakes designed to make
          your wedding moments even sweeter.
        </p>

        <a href="/custom-cakes" style={{
          display: "inline-block",
          marginTop: 24,
          padding: "12px 22px",
          background: "#754b35",
          color: "white",
          textDecoration: "none",
          borderRadius: 7
        }}>
          Request a Custom Cake
        </a>
      </section>

      <main style={{ padding: "45px 6%" }}>
        {/* Search and Sort */}
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 15,
          justifyContent: "space-between",
          marginBottom: 30
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "white",
            border: "1px solid #eadbd0",
            borderRadius: 8,
            padding: "0 13px",
            flex: 1,
            minWidth: 220
          }}>
            <Search size={19} color="#754b35" />

            <input
              type="search"
              placeholder="Search wedding cakes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                border: "none",
                outline: "none",
                padding: 13,
                background: "transparent"
              }}
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{
              padding: "12px 15px",
              border: "1px solid #eadbd0",
              borderRadius: 8,
              background: "white",
              color: "#754b35"
            }}
          >
            <option value="featured">Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 22
        }}>
          <h2>Our Wedding Collection</h2>
          <span style={{ color: "#8b6a53", fontSize: 14 }}>
            {weddingProducts.length} products
          </span>
        </div>

        {loading && (
          <p style={{ textAlign: "center", padding: 45 }}>
            Preparing our wedding collection...
          </p>
        )}

        {!loading && error && (
          <div style={{ textAlign: "center", padding: 40 }}>
            <p>{error}</p>
            <button onClick={fetchProducts} style={buttonStyle}>
              <RefreshCw size={16} /> Try Again
            </button>
          </div>
        )}

        {!loading && !error && weddingProducts.length === 0 && (
          <div style={{
            background: "white",
            padding: "50px 20px",
            textAlign: "center",
            borderRadius: 12,
            border: "1px solid #eadbd0"
          }}>
            <Heart size={38} color="#a65e45" />

            <h3>
              {products.length === 0
                ? "Our wedding collection is being prepared!"
                : "No matching wedding cakes found."}
            </h3>

            <p>
              Explore our complete bakery menu or request a
              specially designed wedding cake.
            </p>

            <div style={{
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: 12,
              marginTop: 18
            }}>
              <a href="/menu" style={linkStyle}>
                View All Products
              </a>

              <a href="/custom-cakes" style={linkStyle}>
                Custom Cake Request
              </a>
            </div>
          </div>
        )}

        {!loading && !error && weddingProducts.length > 0 && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            gap: 25
          }}>
            {weddingProducts.map((product) => (
              <article key={product.id} style={{
                background: "white",
                border: "1px solid #eadbd0",
                borderRadius: 12,
                overflow: "hidden",
                boxShadow: "0 5px 18px rgba(80,45,25,0.06)"
              }}>
                <img
                  src={getImage(product.image)}
                  alt={product.name || "Wedding cake"}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=700&q=80";
                  }}
                  style={{
                    width: "100%",
                    height: 220,
                    objectFit: "cover"
                  }}
                />

                <div style={{ padding: 18 }}>
                  <span style={{
                    fontSize: 12,
                    color: "#a16e4d"
                  }}>
                    WEDDING SPECIAL
                  </span>

                  <h3 style={{ margin: "9px 0" }}>
                    {product.name}
                  </h3>

                  <p style={{
                    fontSize: 13,
                    color: "#806e61",
                    lineHeight: 1.6,
                    minHeight: 42
                  }}>
                    {product.description ||
                      "A beautiful and delicious cake for your memorable celebration."}
                  </p>

                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    marginTop: 15
                  }}>
                    <strong style={{
                      fontSize: 20,
                      color: "#754b35"
                    }}>
                      ₹{product.price}
                    </strong>

                    <button
                      onClick={() => addToCart(product)}
                      style={buttonStyle}
                    >
                      <ShoppingBag size={16} />
                      Add to Cart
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
        padding: 25,
        textAlign: "center"
      }}>
        <h3>Sweet Cravings Bakery</h3>
        <p>Making your special day unforgettable.</p>
        <a href="/menu" style={{ color: "#f4d7b9" }}>
          Explore Our Menu
        </a>
      </footer>
    </div>
  );
}

const buttonStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 7,
  padding: "10px 13px",
  background: "#754b35",
  color: "white",
  border: "none",
  borderRadius: 7,
  cursor: "pointer"
};

const linkStyle = {
  background: "#754b35",
  color: "white",
  padding: "11px 17px",
  borderRadius: 7,
  textDecoration: "none"
};

export default WeddingCakes;
