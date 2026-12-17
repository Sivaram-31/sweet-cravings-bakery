
import { useState, useEffect } from "react";

import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Cake,
  Heart,
  Star,
  ArrowRight
} from "lucide-react";

import "./index.css";

import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import Admin from "./admin/Admin";
import Login from "./pages/Login";
import About from "./pages/About";
import MenuPage from "./pages/Menu";
import BirthdayCakes from "./pages/BirthdayCakes";
import WeddingCakes from "./pages/WeddingCakes";
import CustomCakes from "./pages/CustomCakes";
import TrackOrder from "./pages/TrackOrder";
import Contact from "./pages/Contact";

import API from "./services/api";

// Get the currently logged-in customer
const getCurrentCustomer = () => {
  try {
    return JSON.parse(
      localStorage.getItem("bakeryCurrentCustomer") || "null"
    );
  } catch {
    return null;
  }
};

// Guest cart storage
const getCartStorageKey = () => {
  const customer = getCurrentCustomer();

  if (customer && customer.email) {
    return `bakeryCart_${customer.email.toLowerCase()}`;
  }

  return "bakeryCart_guest";
};

// Product image fallback
const getProductImage = (image) => {
  if (!image) {
    return "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600";
  }

  if (image.startsWith("http")) {
    return image;
  }

  return `https://images.unsplash.com/${image}?w=600`;
};

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  const customer = getCurrentCustomer();

  const isCustomerLoggedIn = Boolean(
    customer?.email && localStorage.getItem("bakeryToken")
  );

  // Cart state
  const [cart, setCart] = useState(() => {
    if (isCustomerLoggedIn) {
      return [];
    }

    const cartKey = getCartStorageKey();

    try {
      return JSON.parse(
        localStorage.getItem(cartKey) || "[]"
      );
    } catch {
      return [];
    }
  });

  const [cartReady, setCartReady] = useState(
    !isCustomerLoggedIn
  );

  // Load customer's cart from MySQL
  useEffect(() => {
    if (!isCustomerLoggedIn) {
      setCartReady(true);
      return;
    }

    const fetchCart = async () => {
      try {
        const response = await API.get("/cart");

        const databaseCart = response.data.map((item) => ({
          ...item,
          id: item.productId
        }));

        setCart(databaseCart);
      } catch (error) {
        console.error("Error loading cart:", error);

        alert(
          error.response?.data?.message ||
          "Unable to load your cart. Please try again."
        );
      } finally {
        setCartReady(true);
      }
    };

    fetchCart();
  }, [isCustomerLoggedIn]);

  // Save guest cart in localStorage
  useEffect(() => {
    if (!isCustomerLoggedIn) {
      const cartKey = getCartStorageKey();

      localStorage.setItem(
        cartKey,
        JSON.stringify(cart)
      );
    }
  }, [cart, isCustomerLoggedIn]);

  // Update cart and synchronize changes with MySQL
  const updateCart = (updater) => {
    const nextCart =
      typeof updater === "function"
        ? updater(cart)
        : updater;

    setCart(nextCart);

    if (!isCustomerLoggedIn) {
      return;
    }

    const syncCartWithDatabase = async () => {
      try {
        const previousCart = cart;

        const removedItems = previousCart.filter(
          (oldItem) =>
            !nextCart.some(
              (newItem) => newItem.id === oldItem.id
            )
        );

        for (const item of removedItems) {
          await API.delete(`/cart/items/${item.id}`);
        }

        for (const item of nextCart) {
          const previousItem = previousCart.find(
            (oldItem) => oldItem.id === item.id
          );

          if (!previousItem) {
            await API.post("/cart/items", {
              productId: item.id,
              quantity: item.quantity
            });
          } else if (
            previousItem.quantity !== item.quantity
          ) {
            await API.put(`/cart/items/${item.id}`, {
              quantity: item.quantity
            });
          }
        }
      } catch (error) {
        console.error("Cart synchronization error:", error);

        alert(
          error.response?.data?.message ||
          "Unable to update your cart in the database."
        );
      }
    };

    syncCartWithDatabase();
  };

  // Add product to cart
  const addToCart = (product) => {
    if (!cartReady) {
      return;
    }

    updateCart((previousCart) => {
      const existing = previousCart.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return previousCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...previousCart,
        { ...product, quantity: 1 }
      ];
    });

    alert(`${product.name} added to cart!`);
  };

  // Products from MySQL database
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState("");

  // Fetch products from Spring Boot API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await API.get("/products");

        setProducts(response.data);
        setProductError("");
      } catch (error) {
        console.error("Error fetching products:", error);

        setProductError(
          "Unable to load products. Please try again."
        );
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchProducts();
  }, []);

  // Page navigation
  const path = window.location.pathname;

  if (path === "/about") {
    return <About />;
  }

  if (path === "/menu") {
    return <MenuPage addToCart={addToCart} />;
  }

  if (path === "/birthday-cakes") {
    return <BirthdayCakes addToCart={addToCart} />;
  }

  if (path === "/wedding-cakes") {
    return <WeddingCakes addToCart={addToCart} />;
  }

  if (path === "/custom-cakes") {
    return <CustomCakes />;
  }

  if (path === "/track-order") {
    return <TrackOrder />;
  }

  if (path === "/contact") {
    return <Contact />;
  }

  if (path === "/cart") {
    if (!cartReady) {
      return <p>Loading your cart...</p>;
    }

    return <Cart cart={cart} setCart={updateCart} />;
  }

  if (path === "/checkout") {
    if (!cartReady) {
      return <p>Loading your cart...</p>;
    }

    return <Checkout cart={cart} setCart={updateCart} />;
  }

  if (path === "/my-orders") {
    return <MyOrders />;
  }

  if (path === "/admin") {
    return <Admin />;
  }

  if (path === "/login") {
    return <Login />;
  }

  if (path === "/account") {
    if (!isCustomerLoggedIn) {
      return <Login />;
    }

    return (
      <div
        style={{
          maxWidth: "500px",
          margin: "60px auto",
          padding: "30px",
          textAlign: "center"
        }}
      >
        <h1>My Account</h1>

        <p><strong>Name:</strong> {customer.name}</p>
        <p><strong>Email:</strong> {customer.email}</p>
        <p><strong>Phone:</strong> {customer.phone}</p>

        <button
          onClick={() => {
            localStorage.removeItem("bakeryToken");
            localStorage.removeItem("bakeryCurrentCustomer");
            window.location.href = "/";
          }}
          style={{
            padding: "12px 25px",
            background: "#754b35",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <div className="website">

      {/* Announcement */}
      <div className="announcement">
        Freshly baked happiness | Free delivery on orders above ₹999
      </div>

      {/* Navbar */}
      <header className="navbar">

        <a href="/" className="logo">
          <Cake size={30} />
          <span>Sweet Cravings</span>
        </a>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>

          <a href="/" onClick={() => setMenuOpen(false)}>
            Home
          </a>

          <a href="/about" onClick={() => setMenuOpen(false)}>
            About Us
          </a>

          <a href="/menu" onClick={() => setMenuOpen(false)}>
            Our Menu
          </a>

          <a href="/birthday-cakes" onClick={() => setMenuOpen(false)}>
            Birthday Cakes
          </a>

          <a href="/wedding-cakes" onClick={() => setMenuOpen(false)}>
            Wedding Cakes
          </a>

          <a href="/custom-cakes" onClick={() => setMenuOpen(false)}>
            Custom Cakes
          </a>

          <a href="/track-order" onClick={() => setMenuOpen(false)}>
            Track Order
          </a>

          <a href="/contact" onClick={() => setMenuOpen(false)}>
            Contact
          </a>

          <a href="/my-orders" onClick={() => setMenuOpen(false)}>
            My Orders
          </a>

          {isCustomerLoggedIn ? (
            <a href="/account" onClick={() => setMenuOpen(false)}>
              Account Details
            </a>
          ) : (
            <a href="/login" onClick={() => setMenuOpen(false)}>
              Login / Sign Up
            </a>
          )}

        </nav>

        <div className="nav-actions">

          {/* Search */}
          <button
            className="search-button"
            onClick={() => {
              window.location.href = "/menu";
            }}
            aria-label="Search products"
          >
            <Search size={24} />
          </button>

          {/* Mobile Menu Button */}
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>

          {/* Cart Button */}
          <button
            className="cart-button"
            onClick={() => {
              window.location.href = "/cart";
            }}
            aria-label="Open cart"
          >
            <ShoppingBag size={22} />

            <span>
              {cart.reduce(
                (total, item) => total + item.quantity,
                0
              )}
            </span>
          </button>

        </div>

      </header>

      <main>

        {/* Hero Section */}
        <section className="hero">

          <div className="hero-content">

            <span className="eyebrow">
              MADE WITH LOVE & FRESH INGREDIENTS
            </span>

            <h1>
              Life is sweeter
              <br />
              with <span>cake.</span>
            </h1>

            <p>
              Discover delicious cakes, delightful pastries and
              freshly baked treats made specially for your moments.
            </p>

            <a href="/menu" className="primary-btn">
              Explore Our Menu
              <ArrowRight size={18} />
            </a>

            <div className="hero-rating">

              <Star
                fill="#d59b55"
                color="#d59b55"
                size={17}
              />

              <span>Made fresh every day</span>

            </div>

          </div>

          <div className="hero-image">

            <img
              src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900"
              alt="Delicious chocolate celebration cake"
            />

            <div className="floating-card">

              <Heart color="#a65e45" />

              <div>
                <strong>Baked with love</strong>
                <small>Freshness in every bite</small>
              </div>

            </div>

          </div>

        </section>

        {/* Categories */}
        <section className="categories" id="categories">

          <div className="section-heading">

            <span>EXPLORE OUR COLLECTION</span>

            <h2>Something for every craving</h2>

          </div>

          <div className="category-grid">

            {[
              {
                name: "Birthday Cakes",
                icon: "🎂",
                link: "/birthday-cakes"
              },
              {
                name: "Wedding Cakes",
                icon: "🍰",
                link: "/wedding-cakes"
              },
              {
                name: "Pastries",
                icon: "🧁",
                link: "/menu"
              },
              {
                name: "Desserts",
                icon: "🍪",
                link: "/menu"
              }
            ].map((item) => (

              <a
                href={item.link}
                className="category-card"
                key={item.name}
              >

                <div className="category-icon">
                  {item.icon}
                </div>

                <h3>{item.name}</h3>

                <span>Explore Collection →</span>

              </a>

            ))}

          </div>

        </section>

        {/* Products from MySQL */}
        <section className="products" id="products">

          <div className="section-heading">

            <span>OUR CUSTOMER FAVOURITES</span>

            <h2>Best selling treats</h2>

            <p>
              Handcrafted delights that make every occasion special.
            </p>

          </div>

          <div className="product-grid">

            {loadingProducts && (
              <p>Loading delicious cakes...</p>
            )}

            {productError && (
              <p>{productError}</p>
            )}

            {!loadingProducts &&
              !productError &&
              products.length === 0 && (
                <p>No products available.</p>
              )}

            {products.map((product) => (

              <div
                className="product-card"
                key={product.id}
              >

                <div className="product-image">

                  <img
                    src={getProductImage(product.image)}
                    alt={product.name}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src =
                        "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600";
                    }}
                  />

                  {product.tag && (
                    <span className="product-tag">
                      {product.tag}
                    </span>
                  )}

                </div>

                <div className="product-info">

                  <h3>{product.name}</h3>

                  <div className="product-bottom">

                    <strong>₹{product.price}</strong>

                    <button
                      onClick={() => addToCart(product)}
                      disabled={!cartReady}
                      aria-label={`Add ${product.name}`}
                    >
                      <ShoppingBag size={18} />
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

          <div style={{ textAlign: "center", marginTop: "30px" }}>
            <a href="/menu" className="primary-btn">
              View Full Menu
              <ArrowRight size={18} />
            </a>
          </div>

        </section>

        {/* About Section */}
        <section className="about-section" id="about">

          <span>OUR LITTLE STORY</span>

          <h2>Baked fresh. Served with love.</h2>

          <p>
            At Sweet Cravings, we believe every celebration deserves
            something special. We bring you delicious treats made
            with quality ingredients and lots of love.
          </p>

          <a href="/about">
            Know More
            <ArrowRight size={17} />
          </a>

        </section>

      </main>

      {/* Footer */}
      <footer id="contact">

        <div className="footer-brand">

          <Cake size={28} />

          <h2>Sweet Cravings</h2>

          <p>
            Making your sweetest moments unforgettable.
          </p>

        </div>

        <div className="footer-links">

          <a href="/about">About Us</a>

          <a href="/menu">Our Menu</a>

          <a href="/contact">Contact Us</a>

          <a href="/my-orders">My Orders</a>

          <a href="/track-order">Track Order</a>

          <a href="/admin">Admin Login</a>

        </div>

        <p>
          © 2026 Sweet Cravings Bakery. All rights reserved.
        </p>

      </footer>

    </div>
  );
}

export default App;
