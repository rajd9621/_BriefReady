import React, { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import BackgroundMotion from "./components/BackgroundMotion.jsx";
import RouteProgress from "./components/RouteProgress.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ThemeProvider, useTheme } from "./context/ThemeContext.jsx";
import Home from "./pages/Home.jsx";
import Review from "./pages/Review.jsx";
import HowItWorks from "./pages/HowItWorks.jsx";
import Packs from "./pages/Packs.jsx";
import About from "./pages/About.jsx";
import Login from "./pages/Login.jsx";
import Admin from "./pages/Admin.jsx";
import History from "./pages/History.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Settings from "./pages/Settings.jsx";
import Privacy from "./pages/Privacy.jsx";
import Terms from "./pages/Terms.jsx";
import NotFound from "./pages/NotFound.jsx";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "auto" }); }, [pathname]);
  return null;
}

function Shell() {
  const { pathname } = useLocation();
  const { theme } = useTheme();
  /* The sign-up page is the lamp page, full screen, exactly as designed:
     no site header, footer or background motion over it. */
  const lamp = pathname === "/login";
  const routes = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/review" element={<Review />} />
      <Route path="/how-it-works" element={<HowItWorks />} />
      <Route path="/packs" element={<Packs />} />
      <Route path="/about" element={<About />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/history" element={<History />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
  return (
    <AuthProvider>
      {!lamp && <BackgroundMotion pulseKey={pathname} theme={theme} />}
      {!lamp && <RouteProgress />}
      <ScrollToTop />
      {!lamp && <Header />}
      {lamp ? routes : (
        <main className="page" key={pathname}>
          {routes}
        </main>
      )}
      {!lamp && <Footer />}
    </AuthProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Shell />
    </ThemeProvider>
  );
}
