
import { useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Send,
  ArrowLeft,
  CheckCircle
} from "lucide-react";

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

    setPreview(false);
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setPreview(true);
  };

  const inputStyle = {
    width: "100%",
    padding: 14,
    border: "1px solid #e5d4c8",
    borderRadius: 8,
    fontSize: 14,
    boxSizing: "border-box",
    outline: "none"
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#fffaf6",
      color: "#65432f"
    }}>
      <section style={{
        textAlign: "center",
        padding: "60px 20px",
        background: "linear-gradient(120deg, #f5e6dc, #fff4ec)"
      }}>
        <MessageCircle size={45} color="#8b5e43" />

        <p style={{
          letterSpacing: 3,
          fontSize: 12,
          fontWeight: "bold",
          marginTop: 15
        }}>
          WE ARE HERE FOR YOU
        </p>

        <h1 style={{
          fontSize: "clamp(30px, 5vw, 44px)",
          margin: "12px 0"
        }}>
          Contact Sweet Cravings
        </h1>

        <p style={{
          maxWidth: 550,
          margin: "auto",
          lineHeight: 1.8,
          color: "#80644f"
        }}>
          Have a question, suggestion or special cake request?
          We would love to hear from you.
        </p>
      </section>

      <main style={{
        maxWidth: 1000,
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

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 20,
          marginBottom: 35
        }}>
          {[
            {
              icon: MapPin,
              title: "Our Location",
              description: "Bakery location details will be announced here."
            },
            {
              icon: Phone,
              title: "Call Us",
              description: "Official contact number will be added here."
            },
            {
              icon: Mail,
              title: "Email Us",
              description: "Official bakery email will be added here."
            }
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} style={{
                background: "white",
                padding: 25,
                borderRadius: 12,
                border: "1px solid #eddfd5",
                textAlign: "center"
              }}>
                <Icon size={32} color="#966346" />
                <h3>{item.title}</h3>
                <p style={{
                  color: "#806e61",
                  lineHeight: 1.7,
                  fontSize: 14
                }}>
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        <section style={{
          background: "white",
          padding: "clamp(20px, 4vw, 35px)",
          borderRadius: 14,
          border: "1px solid #eddfd5",
          maxWidth: 680,
          margin: "auto"
        }}>
          <h2 style={{ marginTop: 0 }}>
            <Send size={22} style={{ verticalAlign: "middle" }} />
            {" "}Send an Enquiry
          </h2>

          <p style={{ color: "#806e61", lineHeight: 1.7 }}>
            Complete the form below to prepare your enquiry.
          </p>

          <form onSubmit={handleSubmit} style={{
            display: "grid",
            gap: 17,
            marginTop: 25
          }}>
            <input
              style={inputStyle}
              name="name"
              placeholder="Your full name"
              value={form.name}
              onChange={handleChange}
              required
              maxLength={60}
            />

            <input
              style={inputStyle}
              type="email"
              name="email"
              placeholder="Your email address"
              value={form.email}
              onChange={handleChange}
              required
              maxLength={100}
            />

            <input
              style={inputStyle}
              name="subject"
              placeholder="Enquiry subject"
              value={form.subject}
              onChange={handleChange}
              required
              maxLength={100}
            />

            <textarea
              style={{
                ...inputStyle,
                minHeight: 140,
                resize: "vertical"
              }}
              name="message"
              placeholder="Write your message..."
              rows={5}
              value={form.message}
              onChange={handleChange}
              required
              maxLength={1000}
            />

            {error && (
              <p style={{ color: "#b42318", margin: 0 }}>
                {error}
              </p>
            )}

            <button type="submit" style={{
              padding: 14,
              background: "#754b35",
              color: "white",
              border: 0,
              borderRadius: 8,
              fontSize: 15,
              fontWeight: 600,
              cursor: "pointer"
            }}>
              Preview Enquiry
            </button>
          </form>
        </section>

        {preview && (
          <section style={{
            maxWidth: 680,
            margin: "25px auto 0",
            background: "#fff0e5",
            padding: 25,
            borderRadius: 12,
            border: "1px solid #e8c9b5"
          }}>
            <h2>
              <CheckCircle size={22} style={{ verticalAlign: "middle" }} />
              {" "}Enquiry Preview
            </h2>

            <p><strong>Name:</strong> {form.name}</p>
            <p><strong>Email:</strong> {form.email}</p>
            <p><strong>Subject:</strong> {form.subject}</p>
            <p style={{ overflowWrap: "anywhere" }}>
              <strong>Message:</strong> {form.message}
            </p>

            <p style={{
              color: "#80644f",
              fontSize: 13
            }}>
              This is a preview only. Your enquiry has not been sent.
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
        <p>We make every moment sweeter.</p>
        <a href="/menu" style={{ color: "#f4d7b9" }}>
          Explore Our Menu
        </a>
      </footer>
    </div>
  );
}

export default Contact;
