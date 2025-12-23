import { useState } from "react";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Login failed");
      } else {
        setMessage("Login successful");
        localStorage.setItem("userEmail", email);
        setTimeout (() => {
            window.location.href = "/dashboard";
        }, 1000);
      }
    } catch (error) {
      setMessage("Something went wrong");
    }
  };

  return (
    <div className="app-container">
      <div className="card">
        <h1>Digital Health Wallet</h1>
<p style={{ marginBottom: "20px", color: "#555" }}>
  Your health records. Secure. Anywhere. Anytime.
</p>


        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Login</button>
        </form>

        <p>{message}</p>
      </div>
    </div>
  );
}
<div className="footer">
  Digital Health Wallet © 2025
</div>

export default Login;
