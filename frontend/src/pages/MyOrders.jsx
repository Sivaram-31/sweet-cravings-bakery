
import { Package, ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import API from "../services/api";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentCustomer = JSON.parse(
    localStorage.getItem("bakeryCurrentCustomer") || "null"
  );

  useEffect(() => {
    const fetchOrders = async () => {
      if (!currentCustomer?.email) {
        setOrders([]);
        setLoading(false);
        return;
      }

      try {
        const response = await API.get("/orders", {
          params: {
            email: currentCustomer.email
          }
        });

        setOrders(response.data);
      } catch (err) {
        console.error("Error fetching orders:", err);
        setError("Unable to load your orders. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (!currentCustomer) {
    return (
      <div className="my-orders-page">
        <a href="/" className="back-link">
          <ArrowLeft size={18} /> Back to Home
        </a>

        <h1>Please Login</h1>
        <p>Login to view your orders.</p>

        <a href="/login" className="checkout-btn">
          Login / Sign Up
        </a>
      </div>
    );
  }

  return (
    <div className="my-orders-page">

      <a href="/" className="back-link">
        <ArrowLeft size={18} /> Back to Home
      </a>

      <h1>My Orders</h1>

      <p className="orders-subtitle">
        Track your sweet purchases.
      </p>

      {loading ? (
        <div className="no-orders">
          <Package size={45} />
          <h2>Loading your orders...</h2>
        </div>
      ) : error ? (
        <div className="no-orders">
          <h2>Something went wrong!</h2>
          <p>{error}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="no-orders">
          <Package size={55} />
          <h2>No orders yet!</h2>
          <p>Your delicious journey starts here.</p>

          <a href="/" className="checkout-btn">
            Explore Our Menu
          </a>
        </div>
      ) : (
        <div className="orders-list">

          {orders.map((order) => (
            <div className="order-card" key={order.id}>

              <div className="order-header">

                <div>
                  <span>Order ID</span>
                  <h3>SC{order.id}</h3>
                </div>

                <span className="order-status">
                  {order.status}
                </span>

              </div>

              <p className="order-date">
                Ordered on:{" "}
                {order.date
                  ? new Date(order.date).toLocaleString()
                  : "Date unavailable"}
              </p>

              <div className="ordered-products">

                {order.items?.map((item) => (
                  <div key={item.id} className="ordered-item">

                    <span>
                      {item.name} × {item.quantity}
                    </span>

                    <strong>
                      ₹{Number(item.price) * item.quantity}
                    </strong>

                  </div>
                ))}

              </div>

              <div className="order-footer">

                <span>Total Amount</span>

                <strong>
                  ₹{order.total}
                </strong>

              </div>

              <p className="delivery-address">
                <strong>Delivery Address:</strong>{" "}
                {order.customer?.address}
              </p>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default MyOrders;
