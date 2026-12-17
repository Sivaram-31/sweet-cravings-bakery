
import { useState } from "react";
import {
  Cake,
  CalendarDays,
  Phone,
  User,
  Heart,
  CheckCircle,
  ArrowLeft,
  Palette
} from "lucide-react";

function CustomCakes() {
  const [details, setDetails] = useState({
    name: "",
    phone: "",
    flavour: "",
    size: "",
    date: "",
    message: ""
  });

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  const handleChange = (e) => {
    setDetails({
      ...details,
      [e.target.name]: e.target.value
    });

    setSubmitted(false);
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!/^[6-9]\d{9}$/.test(details.phone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (details.date < minDate) {
      setError("Please select today or a future date.");
      return;
    }

    setError("");
    setSubmitted(true);
  };

  const inputStyle = {
    width: "100%",
    padding: "13px 14px",
    border: "1px solid #e5d4c8",
    borderRadius: 8,
    fontSize: 14,
    outline: "none",
    background: "#fff"
  };

  const labelStyle = {
    display: "block",
    fontWeight: 600,
    marginBottom: 8,
    color: "#63442f"
  };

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
        <Cake size={42} color="#9b6247" />

        <p style={{
          letterSpacing: 3,
          fontSize: 12,
          fontWeight: "bold",
          marginTop: 15
        }}>
          MADE JUST FOR YOU
        </p>

        <h1 style={{
          fontSize: "clamp(30px, 5vw, 44px)",
          margin: "12px 0"
        }}>
          Design Your Dream Cake
        </h1>

        <p style={{
          maxWidth: 600,
          margin: "auto",
          lineHeight: 1.8,
          color: "#80644f"
        }}>
          Every celebration deserves something special.
          Tell us your ideas and create a cake that matches your imagination.
        </p>
      </section>

      <main style={{
        maxWidth: 850,
        margin: "40px auto",
        padding: "0 18px 50px"
      }}>
        <a href="/" style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 7,
          color: "#754b35",
          textDecoration: "none",
          marginBottom: 22
        }}>
          <ArrowLeft size={17} /> Back to Home
        </a>

        <div style={{
          background: "white",
          padding: "clamp(20px, 4vw, 38px)",
          borderRadius: 15,
          boxShadow: "0 5px 25px rgba(80,45,25,0.07)",
          border: "1px solid #f0e2d8"
        }}>
          <h2 style={{ marginTop: 0 }}>
            <Palette size={22} style={{ verticalAlign: "middle" }} /> Cake Details
          </h2>

          <p style={{ color: "#8a7464", lineHeight: 1.6 }}>
            Fill in the details below to prepare your custom cake request.
          </p>

          <form onSubmit={handleSubmit} style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 20,
            marginTop: 28
          }}>
            <div>
              <label style={labelStyle}>
                <User size={15} /> Your Name *
              </label>
              <input
                style={inputStyle}
                name="name"
                placeholder="Enter your name"
                value={details.name}
                onChange={handleChange}
                required
                maxLength={60}
              />
            </div>

            <div>
              <label style={labelStyle}>
                <Phone size={15} /> Mobile Number *
              </label>
              <input
                style={inputStyle}
                type="tel"
                name="phone"
                placeholder="10-digit mobile number"
                value={details.phone}
                onChange={handleChange}
                required
                maxLength={10}
                inputMode="numeric"
                pattern="[6-9][0-9]{9}"
              />
            </div>

            <div>
              <label style={labelStyle}>Choose Flavour *</label>
              <select
                style={inputStyle}
                name="flavour"
                value={details.flavour}
                onChange={handleChange}
                required
              >
                <option value="">Select flavour</option>
                <option>Chocolate</option>
                <option>Vanilla</option>
                <option>Red Velvet</option>
                <option>Butterscotch</option>
                <option>Black Forest</option>
                <option>White Forest</option>
                <option>Pineapple</option>
                <option>Strawberry</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>Cake Size *</label>
              <select
                style={inputStyle}
                name="size"
                value={details.size}
                onChange={handleChange}
                required
              >
                <option value="">Select size</option>
                <option>Half kg</option>
                <option>1 kg</option>
                <option>1.5 kg</option>
                <option>2 kg</option>
                <option>3 kg or more</option>
              </select>
            </div>

            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>
                <CalendarDays size={15} /> Required Date *
              </label>
              <input
                style={inputStyle}
                type="date"
                name="date"
                value={details.date}
                onChange={handleChange}
                min={minDate}
                required
              />
            </div>

            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>
                <Heart size={15} /> Design / Theme / Message
              </label>
              <textarea
                style={{
                  ...inputStyle,
                  minHeight: 120,
                  resize: "vertical"
                }}
                name="message"
                placeholder="Describe your cake design, colours, theme or special message..."
                value={details.message}
                onChange={handleChange}
                maxLength={500}
              />
              <p style={{
                textAlign: "right",
                fontSize: 12,
                color: "#9b8778"
              }}>
                {details.message.length}/500
              </p>
            </div>

            {error && (
              <p style={{
                gridColumn: "1 / -1",
                color: "#b42318",
                margin: 0
              }}>
                {error}
              </p>
            )}

            <button type="submit" style={{
              gridColumn: "1 / -1",
              padding: 15,
              background: "#754b35",
              color: "white",
              border: 0,
              borderRadius: 8,
              fontSize: 16,
              fontWeight: 600,
              cursor: "pointer"
            }}>
              Preview My Cake Request
            </button>
          </form>
        </div>

        {submitted && (
          <section style={{
            marginTop: 30,
            padding: 25,
            background: "#fff1e7",
            border: "1px solid #e8c9b5",
            borderRadius: 13
          }}>
            <h2 style={{ color: "#754b35" }}>
              <CheckCircle size={23} style={{ verticalAlign: "middle" }} />
              {" "}Request Preview
            </h2>

            <p style={{ color: "#80644f" }}>
              Please review your custom cake details below.
            </p>

            {[
              ["Name", details.name],
              ["Phone", details.phone],
              ["Flavour", details.flavour],
              ["Size", details.size],
              ["Required Date", details.date],
              ["Design", details.message || "Not specified"]
            ].map(([label, value]) => (
              <p key={label} style={{
                paddingBottom: 10,
                borderBottom: "1px solid #ead8ca",
                overflowWrap: "anywhere"
              }}>
                <strong>{label}:</strong> {value}
              </p>
            ))}

            <p style={{
              fontSize: 13,
              color: "#80644f",
              marginBottom: 0
            }}>
              This is a preview only. Your request has not yet been sent
              to the bakery or confirmed as an order.
            </p>
          </section>
        )}
      </main>

      <footer style={{
        background: "#3f2a20",
        color: "white",
        padding: 25,
        textAlign: "center"
      }}>
        <h3>Sweet Cravings Bakery</h3>
        <p>Every cake tells a sweet story.</p>
        <a href="/menu" style={{ color: "#f4d7b9" }}>
          Explore Our Menu
        </a>
      </footer>
    </div>
  );
}

export default CustomCakes;
