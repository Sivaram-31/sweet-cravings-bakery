
import { useEffect, useState } from "react";
import {
  Cake,
  Package,
  ShoppingBag,
  Trash2,
  Pencil
} from "lucide-react";

import API from "../services/api";

function Admin() {

  const [loggedIn, setLoggedIn] = useState(
    localStorage.getItem("bakeryAdminLoggedIn") === "true"
  );

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Products from MySQL
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState("");

  // Orders from MySQL
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [orderError, setOrderError] = useState("");

  // Product form
  const [form, setForm] = useState({
    name: "",
    price: "",
    image: "",
    tag: "New",
    description: "",
    category: "Cakes"
  });

  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  // Fetch products from MySQL
  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      setProductError("");

      const response = await API.get("/products");
      setProducts(response.data);

    } catch (error) {
      console.error("Product loading error:", error);

      setProductError(
        "Unable to load products. Check your backend connection."
      );

    } finally {
      setLoadingProducts(false);
    }
  };

  // Fetch orders from MySQL
  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      setOrderError("");

      const response = await API.get("/orders");

      setOrders(response.data);

    } catch (error) {
      console.error("Order loading error:", error);

      setOrderError(
        "Unable to load customer orders. Check your backend connection."
      );

    } finally {
      setLoadingOrders(false);
    }
  };

  // Load data when admin is logged in
  useEffect(() => {
    if (loggedIn) {
      fetchProducts();
      fetchOrders();
    }
  }, [loggedIn]);

  // Admin login
  const handleLogin = (e) => {
    e.preventDefault();

    if (username === "admin" && password === "admin123") {

      localStorage.setItem("bakeryAdminLoggedIn", "true");
      setLoggedIn(true);

    } else {
      alert("Invalid username or password");
    }
  };

  // Form input changes
  const handleFormChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Reset product form
  const resetForm = () => {
    setEditingId(null);

    setForm({
      name: "",
      price: "",
      image: "",
      tag: "New",
      description: "",
      category: "Cakes"
    });
  };

  // Add or update product in MySQL
  const handleProductSubmit = async (e) => {
    e.preventDefault();

    if (Number(form.price) <= 0) {
      alert("Please enter a valid product price.");
      return;
    }

    const productData = {
      name: form.name.trim(),
      price: Number(form.price),
      image: form.image.trim(),
      tag: form.tag,
      description: form.description.trim(),
      category: form.category.trim()
    };

    try {
      setSaving(true);

      if (editingId !== null) {

        await API.put(
          `/products/${editingId}`,
          productData
        );

        alert("Product updated successfully!");

      } else {

        await API.post(
          "/products",
          productData
        );

        alert("Product added successfully!");
      }

      resetForm();
      await fetchProducts();

    } catch (error) {

      console.error("Product save error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to save product. Please check the backend."
      );

    } finally {
      setSaving(false);
    }
  };

  // Edit product
  const editProduct = (product) => {

    setForm({
      name: product.name,
      price: String(product.price),
      image: product.image || "",
      tag: product.tag || "New",
      description: product.description || "",
      category: product.category || "Cakes"
    });

    setEditingId(product.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Delete product from MySQL
  const deleteProduct = async (id) => {

    if (
      !window.confirm(
        "Are you sure you want to delete this product?"
      )
    ) {
      return;
    }

    try {

      await API.delete(`/products/${id}`);

      alert("Product deleted successfully!");

      if (editingId === id) {
        resetForm();
      }

      await fetchProducts();

    } catch (error) {

      console.error("Product delete error:", error);

      alert("Unable to delete product. Please try again.");
    }
  };

  // Update order status in MySQL
  const updateOrderStatus = async (orderId, status) => {

    try {

      await API.put(
        `/orders/${orderId}/status`,
        { status }
      );

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId
            ? { ...order, status }
            : order
        )
      );

      alert("Order status updated successfully!");

    } catch (error) {

      console.error("Order status update error:", error);

      alert("Unable to update order status.");

      await fetchOrders();
    }
  };

  // Delete order from MySQL
  const deleteOrder = async (orderId) => {

    if (
      !window.confirm(
        "Are you sure you want to delete this customer order?"
      )
    ) {
      return;
    }

    try {

      await API.delete(`/orders/${orderId}`);

      setOrders((previousOrders) =>
        previousOrders.filter(
          (order) => order.id !== orderId
        )
      );

      alert("Order deleted successfully!");

    } catch (error) {

      console.error("Order delete error:", error);

      alert("Unable to delete order. Please try again.");
    }
  };

  // Logout
  const logout = () => {

    localStorage.removeItem("bakeryAdminLoggedIn");

    setLoggedIn(false);

    window.location.href = "/login";
  };

  // Admin login page
  if (!loggedIn) {

    return (

      <div className="admin-login-page">

        <form
          className="admin-login-card"
          onSubmit={handleLogin}
        >

          <Cake size={42} />

          <h1>Admin Login</h1>

          <p>Sweet Cravings Bakery</p>

          <label>Username</label>

          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
            required
          />

          <label>Password</label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />

          <button
            type="submit"
            className="admin-primary-btn"
          >
            Login
          </button>

          <a href="/">Back to Website</a>

        </form>

      </div>
    );
  }

  // Admin dashboard
  return (

    <div className="admin-page">

      <header className="admin-header">

        <div>
          <Cake size={28} />
          <h2>Sweet Cravings Admin</h2>
        </div>

        <button onClick={logout}>
          Logout
        </button>

      </header>

      <main className="admin-content">

        <h1>Dashboard</h1>

        <p>
          Manage your bakery products and customer orders.
        </p>

        {/* Dashboard Statistics */}
        <div className="admin-stats">

          <div className="admin-stat-card">

            <Package size={25} />

            <span>Total Products</span>

            <strong>{products.length}</strong>

          </div>

          <div className="admin-stat-card">

            <ShoppingBag size={25} />

            <span>Total Orders</span>

            <strong>{orders.length}</strong>

          </div>

        </div>

        {/* Add or Edit Product */}
        <section className="admin-section">

          <h2>
            {editingId !== null
              ? "Edit Product"
              : "Add New Product"}
          </h2>

          <form
            className="admin-product-form"
            onSubmit={handleProductSubmit}
          >

            <input
              name="name"
              value={form.name}
              onChange={handleFormChange}
              placeholder="Product name"
              required
            />

            <input
              name="price"
              type="number"
              min="1"
              value={form.price}
              onChange={handleFormChange}
              placeholder="Price in ₹"
              required
            />

            <input
              name="image"
              value={form.image}
              onChange={handleFormChange}
              placeholder="Unsplash photo ID or image URL"
              required
            />

            <input
              name="description"
              value={form.description}
              onChange={handleFormChange}
              placeholder="Product description"
            />

            <input
              name="category"
              value={form.category}
              onChange={handleFormChange}
              placeholder="Category"
            />

            <select
              name="tag"
              value={form.tag}
              onChange={handleFormChange}
            >
              <option>Bestseller</option>
              <option>Popular</option>
              <option>New</option>
            </select>

            <button
              type="submit"
              className="admin-primary-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Product"
                  : "Add Product"}
            </button>

            {editingId !== null && (

              <button
                type="button"
                className="admin-cancel-btn"
                onClick={resetForm}
              >
                Cancel Edit
              </button>

            )}

          </form>

        </section>

        {/* Manage Products */}
        <section className="admin-section">

          <h2>Manage Products</h2>

          {loadingProducts && (
            <p>Loading products...</p>
          )}

          {productError && (
            <p>{productError}</p>
          )}

          {!loadingProducts &&
            !productError &&
            products.length === 0 && (
              <p>No products available.</p>
            )}

          <div className="admin-product-list">

            {products.map((product) => (

              <div
                className="admin-product-row"
                key={product.id}
              >

                <div>

                  <strong>{product.name}</strong>

                  <span>₹{product.price}</span>

                </div>

                <div className="admin-actions">

                  <button
                    onClick={() => editProduct(product)}
                    aria-label="Edit product"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    onClick={() => deleteProduct(product.id)}
                    aria-label="Delete product"
                  >
                    <Trash2 size={17} />
                  </button>

                </div>

              </div>

            ))}

          </div>

        </section>

        {/* Customer Orders from MySQL */}
        <section className="admin-section">

          <h2>Customer Orders</h2>

          <button
            className="admin-primary-btn"
            onClick={fetchOrders}
            disabled={loadingOrders}
          >
            {loadingOrders ? "Refreshing..." : "Refresh Orders"}
          </button>

          {loadingOrders ? (

            <p>Loading customer orders...</p>

          ) : orderError ? (

            <p>{orderError}</p>

          ) : orders.length === 0 ? (

            <p>No customer orders yet.</p>

          ) : (

            <div className="admin-order-list">

              {orders.map((order) => (

                <div
                  className="admin-order-card"
                  key={order.id}
                >

                  <div className="admin-order-heading">

                    <div>

                      <strong>SC{order.id}</strong>

                      <p>
                        {order.customer?.name} ·{" "}
                        {order.customer?.phone}
                      </p>

                      <p>
                        {order.customer?.email}
                      </p>

                    </div>
<div style={{ textAlign: "right" }}>
  <strong>₹{order.total}</strong>

  <p
    style={{
      marginTop: "8px",
      display: "inline-block",
      padding: "6px 12px",
      borderRadius: "20px",
      fontSize: "13px",
      fontWeight: "bold",
      background:
        order.paymentStatus === "Paid" ? "#d4edda" : "#fff3cd",
      color:
        order.paymentStatus === "Paid" ? "#155724" : "#856404"
    }}
  >
    {order.paymentStatus === "Paid"
      ? "✓ Paid"
      : "Cash on Delivery"}
  </p>
</div>

                  </div>

                  <p className="admin-order-address">
                    <strong>Delivery Address:</strong>{" "}
                    {order.customer?.address}
                  </p>

                  {order.customer?.instructions && (

                    <p>
                      <strong>Instructions:</strong>{" "}
                      {order.customer.instructions}
                    </p>

                  )}

                  <div className="admin-order-items">

                    {order.items?.map((item) => (

                      <span key={item.id}>
                        {item.name} × {item.quantity}
                        {" — ₹"}
                        {Number(item.price) * item.quantity}
                      </span>

                    ))}

                  </div>

                  <p>
                    <strong>Order Date:</strong>{" "}
                    {order.date
                      ? new Date(order.date).toLocaleString()
                      : "Unavailable"}
                  </p>

                  <label>Update Order Status</label>

                  <select
                    value={order.status}
                    onChange={(e) =>
                      updateOrderStatus(
                        order.id,
                        e.target.value
                      )
                    }
                  >

                    <option>Pending</option>
                    <option>Confirmed</option>
                    <option>Preparing</option>
                    <option>Out for Delivery</option>
                    <option>Delivered</option>
                    <option>Cancelled</option>

                  </select>

                  <button
                    className="admin-cancel-btn"
                    onClick={() => deleteOrder(order.id)}
                    style={{ marginTop: "12px" }}
                  >
                    <Trash2 size={16} /> Delete Order
                  </button>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default Admin;
