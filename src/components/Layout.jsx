import { useEffect, useLayoutEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Activity, ArrowUpRight, Menu, X, BookOpen } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navTheme = pathname.startsWith("/car") || pathname === "/model"
    ? "theme-car"
    : pathname.startsWith("/house")
      ? "theme-house"
      : "";
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (navTheme) root.dataset.product = navTheme.slice(6);
    else delete root.dataset.product;
  }, [navTheme]);
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
    document.title = `${{ "/": "Overview", "/car": "Car valuation", "/house": "Property valuation", "/model": "Model insights", "/car/about": "Car documentation", "/house/about": "House documentation", "/frontend/about": "Frontend architecture" }[pathname] || "Page not found"} · ML Prediction Studio`;
  }, [pathname]);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className={`navbar ${navTheme}`}>
        <div className="nav-inner">
          <Link to="/" className="brand">
            <span className="brand-icon">
              <Activity size={22} />
            </span>
            <span>
              ML Prediction<span className="brand-light"> Studio</span>
            </span>
          </Link>
          <button
            className="menu-button"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav
            aria-label="Main navigation"
            className={open ? "nav-links open" : "nav-links"}
          >
            <NavLink to="/" end>
              Overview
            </NavLink>
            <NavLink to="/car" end>
              Car Prediction
            </NavLink>
            <NavLink to="/house" end>
              House Prediction
            </NavLink>
            <NavLink to="/model">Model Insights</NavLink>
            <details className="docs-menu" key={pathname}>
              <summary>
                <BookOpen size={15} /> Docs
              </summary>
              <div>
                <Link to="/car/about">Car system guide</Link>
                <Link to="/house/about">House system guide</Link>
                <Link to="/frontend/about">Frontend guide</Link>
              </div>
            </details>
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main id="main" className="container">
        <Outlet />
      </main>
      <footer className="footer">
        <div>
          <Link className="brand" to="/">
            <Activity size={20} /> ML Prediction Studio
          </Link>
          <p>Real models. Transparent insights. Informed decisions.</p>
        </div>
        <div>
          <Link to="/car/about">
            Car documentation <ArrowUpRight size={13} />
          </Link>
          <Link to="/house/about">
            House documentation <ArrowUpRight size={13} />
          </Link>
          <Link to="/frontend/about">
            Frontend guide <ArrowUpRight size={13} />
          </Link>
          <span>Built with Random Forest & Ridge Regression</span>
        </div>
      </footer>
    </>
  );
}
