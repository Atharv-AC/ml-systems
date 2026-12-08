import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  AlertCircle,
  LoaderCircle,
  Database,
  ChevronRight,
} from "lucide-react";
import { number } from "../utils/formatters";

export function PageHeader({ eyebrow, title, description, children }) {
  return (
    <header className="page-header">
      <div className="breadcrumb">
        <Link to="/">Studio</Link>
        <ChevronRight size={13} />
        <span>{eyebrow}</span>
      </div>
      <div className="heading-row">
        <div>
          <div className="eyebrow">{eyebrow}</div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {children}
      </div>
    </header>
  );
}
export function SectionHeading({ eyebrow, title, children }) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}
export function Loading() {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="spin" size={20} />
      <div>
        Connecting to the hosted model…
        <small>
          Render services may need a moment to wake up. Requests can take up to
          two minutes.
        </small>
      </div>
    </div>
  );
}
export function ErrorMessage({ message, retry }) {
  return (
    <div className="error" role="alert">
      <AlertCircle size={20} />
      <div>
        <strong>Service unavailable</strong>
        <p>{message}</p>
        {retry && (
          <button className="text-button" onClick={retry}>
            Try again <ArrowUpRight size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
export function EmptyState({
  title = "No predictions yet",
  description = "Real prediction records will appear here when the service has history available.",
}) {
  return (
    <div className="empty">
      <Database size={28} />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
export function MetricCard({ label, value, description }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {description && <small>{description}</small>}
    </div>
  );
}
export const metricFields = [
  ["train_r2", "Training R²", 3],
  ["test_r2", "Testing R²", 3],
  ["cv_score", "Cross-validation R²", 3],
  ["RMSE", "RMSE", 2],
  ["MAE", "MAE", 2],
  ["MAPE", "MAPE", 2],
];
export function Metrics({ data, onlyReturned = false }) {
  return (
    <div className="metrics">
      {metricFields
        .filter(([key]) => !onlyReturned || data?.[key] != null)
        .map(([key, label, digits]) => (
          <MetricCard
            key={key}
            label={label}
            value={
              number(data?.[key], digits) +
              (key === "MAPE" && data?.[key] != null ? "%" : "")
            }
          />
        ))}
    </div>
  );
}
export function ChartCard({ title, description, children }) {
  return (
    <section className="panel chart-card">
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </section>
  );
}
