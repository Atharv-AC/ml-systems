import { createElement, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  ArrowUpRight,
  ArrowUp,
  Search,
  X,
  ChevronDown,
} from "lucide-react";
import carSource from "./car-guide.html?raw";
import houseSource from "./house-guide.html?raw";
import frontendSource from "./frontend-guide.html?raw";

const sources = { car: carSource, house: houseSource, frontend: frontendSource };
import { PageHeader } from "../components/UI";
import ModelMetadata from "../components/ModelMetadata";

const groupRules = [
  {
    key: "overview",
    label: "Overview",
    ids: new Set(["current-frontend", "intro", "goal", "journey"]),
  },
  {
    key: "modeling",
    label: "Modeling & Evaluation",
    ids: new Set([
      "supervised",
      "algorithm",
      "bias-variance",
      "regularization",
      "crossval",
      "metrics",
      "depreciation",
      "log",
      "residuals",
    ]),
  },
  {
    key: "engineering",
    label: "Architecture & Production",
    ids: new Set([
      "separation",
      "artifacts",
      "structure",
      "config",
      "api",
      "testing",
      "database",
      "docker",
      "health",
      "frontend",
      "fullarch",
    ]),
  },
  {
    key: "summary",
    label: "Reflection",
    ids: new Set(["skills", "future"]),
  },
];

function getGroupMeta(id) {
  for (const group of groupRules) {
    if (group.ids.has(id)) return group;
  }
  if (id.startsWith("summary-")) return groupRules[3];
  return null;
}

const allowed = new Set([
  "div",
  "section",
  "p",
  "strong",
  "em",
  "span",
  "pre",
  "code",
  "h2",
  "h3",
  "ul",
  "li",
  "br",
]);
function renderContent(node, key, type) {
  if (node.nodeType === 3)
    return type === "frontend"
      ? node.textContent
      : node.textContent
          .replace(/\/predict(?![-\w])/g, `/predict-${type}`)
          .replace(
            /\/model-info(?![-\w])/g,
            type === "car" ? "/model-info-car" : "/model-info",
          );
  if (node.nodeType !== 1 || !allowed.has(node.localName)) return null;
  if ((node.getAttribute("class") || "").split(" ").includes("section-num"))
    return null;
  return createElement(
    node.localName,
    { key, className: node.getAttribute("class") || undefined },
    ...Array.from(node.childNodes, (child, i) => renderContent(child, i, type)),
  );
}
export default function Documentation({ type }) {
  const product = type === "car" || type === "house";
  const sections = useMemo(() => {
    const doc = new DOMParser().parseFromString(
      sources[type] || carSource,
      "text/html",
    );
    return Array.from(doc.querySelectorAll("main .doc-section")).map(
      (node, i) => ({
        id: node.id || `summary-${i}`,
        title: node.querySelector("h2")?.textContent || "Summary",
        content: Array.from(node.childNodes, (child, key) =>
          renderContent(child, key, type),
        ),
      }),
    );
  }, [type]);

  const tocItems = useMemo(() => {
    const base = product
      ? [{ id: "current-frontend", title: "React → hosted inference" }, ...sections]
      : sections;
    return base.map(({ id, title }, index) => ({
      id,
      title,
      num: String(index + 1).padStart(2, "0"),
      group: product ? getGroupMeta(id) : null,
    }));
  }, [product, sections]);

  const [active, setActive] = useState(() => tocItems[0]?.id || "intro");
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    setActive(tocItems[0]?.id || "intro");
    setQuery("");
    setMobileOpen(false);
  }, [type, tocItems]);

  useEffect(() => {
    let rafId = 0;
    const updateActiveFromScroll = () => {
      rafId = 0;
      const sectionNodes = Array.from(
        document.querySelectorAll(".documentation section[id]"),
      );
      if (!sectionNodes.length) return;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      if (atBottom) {
        setActive(sectionNodes[sectionNodes.length - 1].id);
        return;
      }
      let currentId = sectionNodes[0].id;
      for (const node of sectionNodes) {
        if (node.getBoundingClientRect().top <= 150) {
          currentId = node.id;
        } else {
          break;
        }
      }
      setActive(currentId);
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateActiveFromScroll);
    };
    updateActiveFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [sections]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || query) return;
    const activeEl = nav.querySelector(".doc-toc-link.active");
    if (!activeEl) return;
    const navRect = nav.getBoundingClientRect();
    const elRect = activeEl.getBoundingClientRect();
    const elTop = elRect.top - navRect.top + nav.scrollTop;
    const elBottom = elTop + elRect.height;
    const viewTop = nav.scrollTop;
    const viewBottom = viewTop + nav.clientHeight;
    const pad = 16;
    if (elTop - pad < viewTop) {
      nav.scrollTo({ top: Math.max(0, elTop - pad), behavior: "smooth" });
    } else if (elBottom + pad > viewBottom) {
      nav.scrollTo({
        top: elBottom + pad - nav.clientHeight,
        behavior: "smooth",
      });
    }
  }, [active, query]);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredItems = useMemo(
    () =>
      normalizedQuery
        ? tocItems.filter((item) =>
            item.title.toLowerCase().includes(normalizedQuery),
          )
        : tocItems,
    [tocItems, normalizedQuery],
  );

  const groupedItems = useMemo(() => {
    if (!product) {
      return filteredItems.length
        ? [{ key: "all", label: null, items: filteredItems }]
        : [];
    }
    const groups = [];
    for (const item of filteredItems) {
      const key = item.group?.key || "other";
      const label = item.group?.label || null;
      const last = groups[groups.length - 1];
      if (last && last.key === key) {
        last.items.push(item);
      } else {
        groups.push({ key, label, items: [item] });
      }
    }
    return groups;
  }, [filteredItems, product]);

  const activeIndex = Math.max(
    0,
    tocItems.findIndex((item) => item.id === active),
  );
  const activeItem = tocItems[activeIndex] || tocItems[0];
  const progress = tocItems.length
    ? ((activeIndex + 1) / tocItems.length) * 100
    : 0;
  const totalCount = String(tocItems.length).padStart(2, "0");

  return (
    <div className={product ? `theme-${type}` : undefined}>
      <PageHeader
        eyebrow={
          product ? `${type === "car" ? "Car" : "House"} system guide` : "Frontend architecture guide"
        }
        title={product ? "From notebook to production." : "Inside the frontend."}
        description={
          product
            ? `The engineering journey behind the ${type === "car" ? "Random Forest car" : "Ridge Regression house"} valuation system. Modeling, architecture, testing, and deployment.`
            : "How React, API services, and hosted machine-learning endpoints work together to deliver real predictions."
        }
      >
        {product && (
          <Link className="button secondary" to={`/${type}`}>
            Open estimator <ArrowUpRight size={15} />
          </Link>
        )}
      </PageHeader>
      <div className="documentation">
        <aside className={`doc-toc${mobileOpen ? " is-open" : ""}`}>
          <div className="doc-toc-header">
            <div className="doc-toc-top">
              <div className="eyebrow">
                <BookOpen size={13} /> In this guide
              </div>
              <span className="doc-toc-count" aria-label="Section progress">
                {activeItem?.num || "01"} / {totalCount}
              </span>
            </div>
            <button
              type="button"
              className="doc-toc-toggle"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((open) => !open)}
            >
              <span className="doc-toc-toggle-label">
                <span className="doc-toc-num">{activeItem?.num}</span>
                <span>{activeItem?.title}</span>
              </span>
              <ChevronDown size={15} />
            </button>
            <div className="doc-toc-search">
              <Search size={13} className="doc-toc-search-icon" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter sections…"
                aria-label="Filter guide sections"
              />
              {query && (
                <button
                  type="button"
                  className="doc-toc-clear"
                  onClick={() => setQuery("")}
                  aria-label="Clear filter"
                >
                  <X size={12} />
                </button>
              )}
            </div>
            <div className="doc-toc-progress" aria-hidden="true">
              <div
                className="doc-toc-progress-bar"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <nav
            ref={navRef}
            className="doc-toc-nav"
            aria-label="Table of contents"
          >
            {groupedItems.length === 0 ? (
              <div className="doc-toc-empty">No matching sections</div>
            ) : (
              groupedItems.map((group) => (
                <div className="doc-toc-group" key={group.key}>
                  {group.label && (
                    <div className="doc-toc-group-label">{group.label}</div>
                  )}
                  {group.items.map((item) => (
                    <a
                      key={item.id}
                      className={`doc-toc-link${active === item.id ? " active" : ""}`}
                      href={`#${item.id}`}
                      aria-current={active === item.id ? "location" : undefined}
                      onClick={() => {
                        setActive(item.id);
                        setMobileOpen(false);
                      }}
                    >
                      <span className="doc-toc-num">{item.num}</span>
                      <span className="doc-toc-title">{item.title}</span>
                    </a>
                  ))}
                </div>
              ))
            )}
          </nav>

          <div className="doc-toc-footer">
            <button
              type="button"
              className="doc-toc-top-btn"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <ArrowUp size={12} /> Back to top
            </button>
            {product ? (
              <Link className="doc-toc-estimator" to={`/${type}`}>
                Estimator <ArrowUpRight size={12} />
              </Link>
            ) : (
              <span className="doc-toc-pct">{Math.round(progress)}%</span>
            )}
          </div>
        </aside>
        <article className="doc-body">
          {product && (
            <>
              <div className="callout">
                <strong>About this guide</strong>
                <p>
                  The original engineering explanations are preserved below.
                  Coverage and evaluation figures in this guide are historical
                  project documentation, not current measurements or
                  guarantees. Current metrics come exclusively from the live
                  metadata panel. Endpoint names have been corrected to the
                  deployed API. The frontend now uses React and Vite; the
                  Python services have not been rewritten.
                </p>
              </div>
              {type === "car" && <ModelMetadata key={type} service={type} />}
              <section className="doc-section" id="current-frontend">
                <div className="eyebrow">Current frontend architecture</div>
                <h2>React → hosted inference</h2>
                <div className="architecture-flow">
                  React forms → validated JSON → hosted FastAPI → saved model →
                  Prediction response
                </div>
                <p>
                  The browser calls the car Render service directly and the
                  house service through a same-origin Vite proxy. The shared
                  API client handles errors and a two-minute cold-start
                  timeout. No Python environment, model artifact, or local
                  database is required to run this frontend.
                </p>
                <pre>
                  {type === "car"
                    ? "POST /predict-car\nGET  /health\nGET  /model-info-car\nGET  /predictions-car"
                    : "POST /predict-house\nGET  /health\nGET  /model-info"}
                </pre>
              </section>
            </>
          )}
          {sections.map((section) => (
            <section className="doc-section" id={section.id} key={section.id}>
              {section.content}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
