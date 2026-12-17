
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import API from "../services/api";

function Checkout({ cart, setCart }) {
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    instructions: ""
  });

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleChange = (e) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value
    });
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const loggedInCustomer = JSON.parse(
        localStorage.getItem("bakeryCurrentCustomer") || "null"
      );

      if (!loggedInCustomer?.email) {
        throw new Error("Please login before making payment.");
      }

      const items = cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity
      }));

      // Create Razorpay order
      const paymentResponse = await API.post(
        "/payments/create-order",
        { items }
      );

      const paymentData = paymentResponse.data;

      // Load Razorpay checkout
      const loaded = await loadRazorpay();

      if (!loaded) {
        throw new Error("Unable to load Razorpay. Check your internet connection.");
      }

      const options = {
        key: paymentData.keyId,
        amount: paymentData.amount,
        currency: paymentData.currency,
        name: "Sweet Cravings Bakery",
        description: "Bakery Order Payment",
        order_id: paymentData.razorpayOrderId,

        prefill: {
          name: customer.name,
          email: loggedInCustomer.email,
          contact: customer.phone
        },

        theme: {
          color: "#754b35"
        },

        handler: async function (response) {
          try {
            // Verify payment and save order
            const verifyResponse = await API.post("/payments/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              customer,
              items
            });

            // Clear cart only after verified payment and saved order
            setCart([]);

            localStorage.removeItem(
              `bakeryCart_${loggedInCustomer.email.toLowerCase()}`
            );

            setOrderId("SC" + verifyResponse.data.orderId);
            setOrderPlaced(true);

          } catch (err) {
            console.error("Payment verification error:", err);
            setError(
              err.response?.data?.message ||
              "Payment verification failed. Please contact the bakery before trying again."
            );
          } finally {
            setLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        setError(
          response.error?.description || "Payment failed. Please try again."
        );
        setLoading(false);
      });

      razorpay.open();

    } catch (err) {
      console.error("Payment error:", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to start payment. Please try again."
      );
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="checkout-success">
        <div className="success-icon">✓</div>
        <h1>Payment Successful!</h1>
        <p>Thank you for choosing Sweet Cravings.</p>
        <p>Your Order ID: <strong>{orderId}</strong></p>
        <p>Payment Status: <strong>Paid</strong></p>
        <a href="/" className="checkout-btn">
          Continue Shopping
        </a>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="checkout-success">
        <h2>Your cart is empty!</h2>
        <a href="/" className="checkout-btn">Shop Now</a>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <a href="/cart" className="back-link">
        <ArrowLeft size={18} /> Back to Cart
      </a>

      <h1>Checkout</h1>
      <p className="checkout-subtitle">
        Complete your details to place your order.
      </p>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>Delivery Details</h2>

          <label>Full Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={customer.name}
            onChange={handleChange}
            required
          />

          <label>Mobile Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="Enter 10-digit mobile number"
            value={customer.phone}
            onChange={handleChange}
            pattern="[0-9]{10}"
            maxLength="10"
            required
          />

          <label>Delivery Address</label>
          <textarea
            name="address"
            placeholder="Enter your complete delivery address"
            value={customer.address}
            onChange={handleChange}
            required
          />

          <label>Special Instructions (Optional)</label>
          <textarea
            name="instructions"
            placeholder="Any special requirements?"
            value={customer.instructions}
            onChange={handleChange}
          />

          {error && (
            <p style={{ color: "red", marginTop: "10px" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            className="checkout-btn"
            disabled={loading}
          >
            {loading ? "Processing..." : "Pay with Razorpay"}
          </button>
        </form>

        <div className="order-summary">
          <h2>Order Summary</h2>

          {cart.map((item) => (
            <div className="summary-item" key={item.id}>
              <span>{item.name} × {item.quantity}</span>
              <strong>₹{item.price * item.quantity}</strong>
            </div>
          ))}

          <div className="summary-total">
            <span>Total Amount</span>
            <strong>₹{total}</strong>
          </div>

          <p className="payment-note">
            Secure demo payment using Razorpay Test Mode.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
