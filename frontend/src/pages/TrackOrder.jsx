
import {
  Package,
  ClipboardList,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  ArrowLeft,
  HelpCircle
} from "lucide-react";

function TrackOrder() {
  const steps = [
    {
      icon: ClipboardList,
      title: "Order Placed",
      description: "Your order has been received by the bakery."
    },
    {
      icon: CheckCircle,
      title: "Order Confirmed",
      description: "The bakery has confirmed your order."
    },
    {
      icon: Package,
      title: "Preparing Your Cake",
      description: "Your fresh cake is being prepared."
    },
    {
      icon: Truck,
      title: "Out for Delivery",
      description: "Your order is on its way to you."
    },
    {
      icon: CheckCircle,
      title: "Delivered",
      description: "Enjoy your delicious cake!"
    }
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "#fffaf6",
      color: "#65432f"
    }}>
      {/* Hero */}
      <section style={{
        textAlign: "center",
        padding: "55px 20px",
        background: "linear-gradient(120deg, #f5e6dc, #fff4ec)"
      }}>
        <Package size={48} color="#8b5e43" />

        <p style={{
          letterSpacing: 3,
          fontSize: 12,
          fontWeight: "bold",
          marginTop: 15
        }}>
          SWEET CRAVINGS BAKERY
        </p>

        <h1 style={{
          fontSize: "clamp(30px, 5vw, 43px)",
          margin: "12px 0"
        }}>
          Track Your Order
        </h1>

        <p style={{
          maxWidth: 550,
          margin: "auto",
          lineHeight: 1.8,
          color: "#80644f"
        }}>
          Stay updated on your bakery orders and follow their
          progress from confirmation to delivery.
        </p>
      </section>

      <main style={{
        maxWidth: 850,
        margin: "40px auto",
        padding: "0 18px 55px"
      }}>
        <a href="/" style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 7,
          color: "#754b35",
          textDecoration: "none",
          marginBottom: 25
        }}>
          <ArrowLeft size={17} /> Back to Home
        </a>

        {/* My Orders Card */}
        <section style={{
          background: "white",
          padding: "30px 22px",
          borderRadius: 14,
          textAlign: "center",
          border: "1px solid #eddfd5",
          boxShadow: "0 5px 20px rgba(80,45,25,0.05)"
        }}>
          <ClipboardList size={42} color="#9b6749" />

          <h2>View Your Orders</h2>

          <p style={{
            maxWidth: 520,
            margin: "auto",
            color: "#806e61",
            lineHeight: 1.8
          }}>
            Visit your My Orders account page to view your placed
            orders and their latest available status.
          </p>

          <a href="/my-orders" style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 9,
            padding: "13px 24px",
            background: "#754b35",
            color: "white",
            borderRadius: 8,
            textDecoration: "none",
            marginTop: 22,
            fontWeight: 600
          }}>
            <ShoppingBag size={18} />
            View My Orders
          </a>
        </section>

        {/* Order Status Guide */}
        <section style={{
          marginTop: 35,
          background: "white",
          padding: 25,
          borderRadius: 14,
          border: "1px solid #eddfd5"
        }}>
          <h2 style={{ marginTop: 0 }}>
            <Package size={22} style={{ verticalAlign: "middle" }} />
            {" "}Understanding Order Status
          </h2>

          <p style={{
            color: "#806e61",
            lineHeight: 1.7,
            marginBottom: 28
          }}>
            Here is what the common stages of a bakery order mean.
            Actual updates depend on your order.
          </p>

          <div style={{
            display: "grid",
            gap: 25
          }}>
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={step.title} style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 16
                }}>
                  <div style={{
                    width: 43,
                    height: 43,
                    minWidth: 43,
                    borderRadius: "50%",
                    background: "#fff0e5",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#87583c"
                  }}>
                    <Icon size={21} />
                  </div>

                  <div>
                    <h3 style={{
                      margin: "2px 0 6px",
                      fontSize: 16
                    }}>
                      {index + 1}. {step.title}
                    </h3>

                    <p style={{
                      margin: 0,
                      color: "#806e61",
                      lineHeight: 1.6,
                      fontSize: 14
                    }}>
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Help Section */}
        <section style={{
          marginTop: 25,
          padding: 25,
          borderRadius: 12,
          background: "#fff0e5",
          textAlign: "center"
        }}>
          <HelpCircle size={32} color="#87583c" />

          <h3>Need Help With Your Order?</h3>

          <p style={{
            color: "#806e61",
            lineHeight: 1.7
          }}>
            If you have questions about your order, please visit
            our contact page.
          </p>

          <a href="/contact" style={{
            display: "inline-block",
            marginTop: 8,
            color: "#754b35",
            fontWeight: 700
          }}>
            Contact Us
          </a>
        </section>
      </main>

      <footer style={{
        background: "#3f2a20",
        color: "white",
        textAlign: "center",
        padding: 25
      }}>
        <h3>Sweet Cravings Bakery</h3>
        <p>Freshly baked happiness, delivered with love.</p>
        <a href="/menu" style={{ color: "#f4d7b9" }}>
          Explore Our Menu
        </a>
      </footer>
    </div>
  );
}

export default TrackOrder;
