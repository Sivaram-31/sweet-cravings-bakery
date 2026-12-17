
import { useState } from "react";
import { Cake, UserRound, ShieldCheck } from "lucide-react";
import API from "../services/api";
import "./Login.css";

function Login() {
  const [role, setRole] = useState("customer");
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

 // Admin login will now use backend authentication
    // CUSTOMER SIGNUP VALIDATION
    if (isSignup && form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      let response;

    if (role === "admin") {
  // ADMIN LOGIN
  response = await API.post("/auth/login", {
    email: form.email.trim().toLowerCase(),
    password: form.password
  });

  const data = response.data;

  // Only allow accounts with admin role
  if (data.role !== "ROLE_ADMIN") {
    setError("Access denied. This account is not an admin.");
    return;
  }

  localStorage.setItem("bakeryToken", data.token);
  localStorage.setItem("bakeryAdminLoggedIn", "true");

  localStorage.setItem(
    "bakeryCurrentAdmin",
    JSON.stringify({
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role
    })
  );

  window.location.href = "/admin";
  return;
} else if (isSignup) {
  // CUSTOMER REGISTRATION
  response = await API.post("/auth/register", {
    name: form.name.trim(),
    email: form.email.trim().toLowerCase(),
    phone: form.phone.trim(),
    password: form.password
  });
} else {
  // CUSTOMER LOGIN
  response = await API.post("/auth/login", {
    email: form.email.trim().toLowerCase(),
    password: form.password
  });
}
      const data = response.data;

      // Store JWT token
      localStorage.setItem("bakeryToken", data.token);

      // Store customer profile (never store the password)
    const customer = {
  id: data.id,
  name: data.name,
  email: data.email,
  phone: data.phone || ""
};

      localStorage.setItem(
        "bakeryCurrentCustomer",
        JSON.stringify(customer)
      );

      // Save phone locally after registration
    if (isSignup) {
  alert("Account created successfully!");
}

      window.location.href = "/";
    } catch (err) {
      const message =
        err.response?.data?.message ||
        (err.response?.status === 401
          ? "Invalid email or password."
          : "Something went wrong. Please try again.");

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <a href="/" className="login-logo">
          <Cake size={34} />
          <span>Sweet Cravings</span>
        </a>

        <h1>Welcome Back!</h1>
        <p className="login-subtitle">
          Sign in to enjoy your favourite treats.
        </p>

        <div className="login-role-tabs">
          <button
            type="button"
            className={role === "customer" ? "active" : ""}
            onClick={() => {
              setRole("customer");
              setIsSignup(false);
              setError("");
            }}
          >
            <UserRound size={18} />
            Customer
          </button>

          <button
            type="button"
            className={role === "admin" ? "active" : ""}
            onClick={() => {
              setRole("admin");
              setIsSignup(false);
              setError("");
            }}
          >
            <ShieldCheck size={18} />
            Admin
          </button>
        </div>

        <h2>
          {role === "admin"
            ? "Admin Login"
            : isSignup
              ? "Create Customer Account"
              : "Customer Login"}
        </h2>

        <form onSubmit={handleSubmit} className="login-form">

          {role === "customer" && isSignup && (
            <>
              <label>Full Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />

              <label>Mobile Number</label>
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                pattern="[0-9]{10}"
                maxLength="10"
                required
              />
            </>
          )}

          <label>
            {role === "admin" ? "Username" : "Email Address"}
          </label>

          <input
  name="email"
  type="email"
  value={form.email}
  onChange={handleChange}
  placeholder={
    role === "admin"
      ? "Enter admin email"
      : "Enter your email"
  }
  required
/>

          <label>Password</label>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            required
          />

          {role === "customer" && isSignup && (
            <>
              <label>Confirm Password</label>
              <input
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
              />
            </>
          )}

          {error && <p className="login-error">{error}</p>}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : role === "admin"
                ? "Login as Admin"
                : isSignup
                  ? "Create Account"
                  : "Login as Customer"}
          </button>
        </form>

        {role === "customer" && (
          <p className="login-switch">
            {isSignup
              ? "Already have an account?"
              : "New to Sweet Cravings?"}

            <button
              type="button"
              onClick={() => {
                setIsSignup(!isSignup);
                setError("");
              }}
            >
              {isSignup ? "Login" : "Create Account"}
            </button>
          </p>
        )}

        <a href="/" className="login-back">
          Back to Home
        </a>

      </div>
    </div>
  );
}

export default Login;
