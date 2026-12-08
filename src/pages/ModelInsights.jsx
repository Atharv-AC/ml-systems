import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { RefreshCw } from "lucide-react";
import { useResource } from "../hooks/useResource";
import { useTheme } from "../hooks/useTheme";
import { getCarModelInfo } from "../services/carApi";
import { available, number, modelName, date } from "../utils/formatters";
import {
  PageHeader,
  Metrics,
  ChartCard,
  Loading,
  ErrorMessage,
  SectionHeading,
} from "../components/UI";
import History from "../components/History";

export const FEATURE_IMPORTANCE = [
  { name: "Vehicle Age", value: 0.613105 },
  { name: "Max Power (HP)", value: 0.109581 },
  { name: "Torque", value: 0.095946 },
  { name: "Mileage", value: 0.036146 },
  { name: "Engine Capacity", value: 0.031487 },
  { name: "Owner Count", value: 0.02222 },
  { name: "Fuel Type", value: 0.014741 },
  { name: "Km Driven / Year", value: 0.011628 },
  { name: "Transmission", value: 0.003838 },
];
const methodology = [
  [
    "Data preprocessing",
    "Feature cleaning, categorical encoding for fuel and transmission, numeric scaling, and missing-value handling before training.",
  ],
  [
    "Logarithmic target transform",
    "Log-transforming the right-skewed price target stabilizes variance across budget and premium vehicles.",
  ],
  [
    "Cross-validation training",
    "K-fold evaluation across different data splits and GridSearchCV hyperparameter tuning support generalization.",
  ],
  [
    "Real-scale evaluation",
    "MAE, RMSE, and MAPE are computed after predictions return to the original price scale via exponential transformation.",
  ],
];
const applications = [
  [
    "Price prediction",
    "Estimate used-car selling prices from specifications, age, efficiency, and ownership history.",
  ],
  [
    "Feature-based estimation",
    "Learn relationships between vehicle attributes and historical sale prices.",
  ],
  [
    "Real-time API inference",
    "Integrate the existing FastAPI inference endpoint into application workflows.",
  ],
  [
    "Prediction logging & monitoring",
    "Database records support tracking, debugging, and analysis of model behavior.",
  ],
  [
    "Reproducible ML pipeline",
    "Preprocessing, feature engineering, and inference follow a structured pipeline.",
  ],
  [
    "Extensible system",
    "Future improvements may include more data sources, better models, and advanced evaluation.",
  ],
];
export default function ModelInsights() {
  const { data, loading, error, retry } = useResource(
    "car-metadata",
    getCarModelInfo,
  );
  const { theme } = useTheme();
  const dark = theme === "dark";
  const chartGrid = dark ? "#29382f" : "#e7ece9";
  const chartTick = { fontSize: 11, fill: dark ? "#84948a" : "#697772" };
  const tooltipStyle = dark
    ? {
        contentStyle: {
          background: "#1d2922",
          border: "1px solid #304038",
          color: "#e8f0ea",
          fontSize: 11,
        },
      }
    : { contentStyle: { fontSize: 11 } };
  const scores = [
    ["Cross-validation", "cv_score"],
    ["Training", "train_r2"],
    ["Testing", "test_r2"],
  ].map(([name, key]) => ({
    name,
    value: available(data?.[key]) ? data[key] : null,
  }));
  const gap =
    available(data?.train_r2) && available(data?.test_r2)
      ? Math.abs(data.train_r2 - data.test_r2)
      : null;
  return (
    <div className="theme-car">
      <PageHeader
        eyebrow="Model intelligence report"
        title="Car Price Prediction"
        description="Model performance, feature importance, and the engineering behind car price prediction."
      >
        <button className="button secondary" onClick={retry} disabled={loading}>
          <RefreshCw size={15} />{" "}
          {loading ? "Loading model…" : "Refresh model info"}
        </button>
      </PageHeader>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} retry={retry} />
      ) : (
        <>
          <div className="model-report-strip">
            <span className="chip">{modelName(data?.model_type)}</span>
            <span>Training report · {date(data?.timestamp)}</span>
            <span>GET /model-info-car</span>
          </div>
          <Metrics data={data} />
          <div className="chart-grid">
            <ChartCard
              title="Explained variance across splits"
              description="Live R² metrics. Higher is better; consistency across splits helps assess generalization."
            >
              <div className="chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={scores} margin={{ left: -20, right: 10 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={chartGrid}
                    />
                    <XAxis dataKey="name" tick={chartTick} />
                    <YAxis domain={[0, 1]} tick={chartTick} />
                    <Tooltip
                      formatter={(v) => number(v, 4)}
                      {...tooltipStyle}
                    />
                    <Bar
                      dataKey="value"
                      fill="#2563EB"
                      radius={[5, 5, 0, 0]}
                      isAnimationActive={false}
                      maxBarSize={66}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="callout">
                {gap === null
                  ? "Generalization comparison is not available: training or test R² is missing."
                  : `Train/test R² gap: ${number(gap, 3)}. ${gap < 0.05 ? "The small gap suggests good generalization." : "The gap suggests possible overfitting; review validation performance and the intended use case."}`}
              </div>
            </ChartCard>
            <ChartCard
              title="What drives the prediction?"
              description="Original feature-importance dataset preserved from the project, not live recalculated values."
            >
              <div className="chart feature-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={FEATURE_IMPORTANCE}
                    layout="vertical"
                    margin={{ left: 0, right: 20 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={120}
                      tick={chartTick}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(v) => `${number(v * 100, 4)}%`}
                      {...tooltipStyle}
                    />
                    <Bar
                      dataKey="value"
                      fill="#2563EB"
                      radius={[0, 3, 3, 0]}
                      isAnimationActive={false}
                      barSize={12}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <details>
                <summary>Exact importance values</summary>
                <dl className="record-details">
                  {FEATURE_IMPORTANCE.map((f) => (
                    <div key={f.name}>
                      <dt>{f.name}</dt>
                      <dd>{f.value.toFixed(6)}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            </ChartCard>
          </div>
          <div className="chart-grid">
            <ChartCard
              title="Error analysis · original price scale"
              description="No arbitrary quality ratings or confidence intervals are inferred from these metrics."
            >
              <dl className="error-metrics">
                {[
                  [
                    "MAE",
                    "Mean absolute error",
                    "Average distance from the actual price.",
                  ],
                  [
                    "RMSE",
                    "Root mean squared error",
                    "More sensitive to large errors and outliers.",
                  ],
                  [
                    "MAPE",
                    "Mean absolute percentage error",
                    "Average error relative to the actual price.",
                  ],
                ].map(([key, title, text]) => (
                  <div key={key}>
                    <span>
                      <strong>{title}</strong>
                      <small>{text}</small>
                    </span>
                    <b>
                      {number(data?.[key])}
                      {key === "MAPE" && available(data?.[key]) ? "%" : ""}
                    </b>
                  </div>
                ))}
              </dl>
            </ChartCard>
            <ChartCard
              title="Logarithmic target transformation"
              description="Documented methodology from the original project — no synthetic distribution values are plotted."
            >
              <p>
                Used-car prices are right-skewed: a small number of premium
                vehicles sit far above the typical range. Training the model on
                the raw price would let those extreme values dominate the error
                signal.
              </p>
              <p>
                The pipeline therefore log-transforms the target before
                training and exponentiates the model output back to the
                original price scale for evaluation. All MAE, RMSE, and MAPE
                figures shown here are computed on that original scale.
              </p>
              <code>log(price) → model → exp(output)</code>
            </ChartCard>
          </div>
          <section className="panel">
            <SectionHeading
              eyebrow="System design"
              title="How the model was built"
            />
            <div className="info-grid">
              {methodology.map(([title, body], i) => (
                <div key={title}>
                  <span className="step-number">0{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="panel">
            <SectionHeading
              eyebrow="Practical applications"
              title="What this model can do"
            />
            <div className="info-grid three">
              {applications.map(([title, body]) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="panel">
            <SectionHeading
              eyebrow="Model registry"
              title="Summary & training configuration"
            />
            <p>
              Testing R²: {number(data?.test_r2, 3)} · Average percentage error:{" "}
              {number(data?.MAPE)}
              {available(data?.MAPE) ? "%" : ""}. These are training-report
              metrics, not guarantees for an individual estimate.
            </p>
            <dl className="record-details">
              <div>
                <dt>Model</dt>
                <dd>{modelName(data?.model_type)}</dd>
              </div>
              <div>
                <dt>Artifact</dt>
                <dd>{data?.model_file || "Not available"}</dd>
              </div>
              <div>
                <dt>Training timestamp</dt>
                <dd>{date(data?.timestamp)}</dd>
              </div>
            </dl>
            <h3>Selected hyperparameters</h3>
            <pre>
              {data?.best_alpha
                ? JSON.stringify(data.best_alpha, null, 2)
                : "Not available"}
            </pre>
            <p className="disclaimer">
              Estimates reflect historical patterns, not exact pricing
              authority. Location, demand, and vehicle condition may not be
              fully captured. Legacy project documentation reports approximately
              85% backend test coverage; this is not a live measurement.
            </p>
          </section>
        </>
      )}
      <History />
    </div>
  );
}
