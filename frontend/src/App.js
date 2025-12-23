import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import "./App.css";

function Home() {
  return (
    <div className="app-container">
      <div className="card">
        <h1>Digital Health Wallet</h1>
        <p style={{ marginBottom: "20px", color: "#555" }}>
          Your health records. Secure. Anywhere. Anytime.
        </p>

        <Link to="/login">
          <button>Login</button>
        </Link>

        <Link to="/register">
          <button className="secondary">Register</button>
        </Link>
        <div className="footer">
  Digital Health Wallet © 2025
</div>

      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
