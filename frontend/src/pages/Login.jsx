import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import "../landing.css"; // We will add specific auth styles here

export default function Login() {
  const [isLogin, setIsLogin] = useState(false); // Default to Signup as per screenshot
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/auth/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            email, 
            password, 
            mode: isLogin ? "login" : "signup" 
        }),
        credentials: "include" 
      });
      
      const data = await res.json();
      
      if (data.success) {
        navigate("/workspaces");
      } else {
        alert(data.error || "Authentication failed");
      }
    } catch (err) {
      alert("Server error");
    }
  };

  return (
    <div className="auth-page-wrapper">
      {/* Background Layer inherited from global styles, but ensure full height */}
      
      {/* Top Left Logo/Back */}
      <div className="auth-header">
        <span className="logo-text" onClick={() => navigate('/')} style={{cursor:'pointer'}}>
          WhisperLearn
        </span>
      </div>

      <div className="auth-card-container">
        <div className="auth-card">
          <h2 className="auth-title">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h2>

          {/* Google Button */}
          <a href="http://localhost:5000/auth/google" className="google-auth-btn">
            <img 
              src="https://www.svgrepo.com/show/475656/google-color.svg" 
              alt="G" 
            />
            Continue with Google
          </a>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="input-group">
              <label>Email</label>
              <input 
                type="email" 
                placeholder="name@company.com" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                required 
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                required 
              />
            </div>

            <button type="submit" className="auth-submit-btn">
              {isLogin ? "LOG IN" : "SIGN UP"}
            </button>
          </form>

          <p className="auth-toggle-text">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? "Sign up" : "Log in"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}