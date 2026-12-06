import React from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

export default function Header() {
  const { user, loading, apiOk, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="site-head">
      <div className="wrap head-row">
        <Link className="brand" to="/" aria-label="BriefReady home">
          <img src="/assets/logo.png" alt="BriefReady logo" width="42" height="42" className="brand-logo" />
          <span className="brand-text">
            <span className="brand-name">BriefReady</span>
            <span className="brand-tag">for freelancers and small studios</span>
          </span>
        </Link>
        <nav className="nav">
          <NavLink to="/review">Review</NavLink>
          <NavLink to="/how-it-works" className="hide-xs">How it works</NavLink>
          <NavLink to="/packs" className="hide-sm">Packs</NavLink>
          <NavLink to="/about" className="hide-sm">About</NavLink>
          {!loading && user && <NavLink to="/dashboard" className="hide-sm">Dashboard</NavLink>}
          {!loading && user && <NavLink to="/history" className="hide-sm">My briefs</NavLink>}
          {!loading && user && <span className="nav-user" title={user.email}>{user.name}</span>}
          {!loading && user && <button className="nav-signout" type="button" onClick={() => { logout(); navigate("/"); }}>Sign out</button>}
          {!loading && apiOk && !user && <NavLink to="/login" className="nav-signin">Sign in</NavLink>}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
