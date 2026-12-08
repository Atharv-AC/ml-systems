import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CarFront,
  House,
  ShieldCheck,
  BookOpen,
  Activity,
} from "lucide-react";
import { carSections, houseSections, defaults } from "../utils/forms";
import { predictCar, getCarHealth } from "../services/carApi";
import { predictHouse, getHouseHealth } from "../services/houseApi";
import { useResource, invalidateHistory } from "../hooks/useResource";
import { available } from "../utils/formatters";
import { PageHeader, Loading, ErrorMessage } from "../components/UI";
import FormField from "../components/FormField";
import PredictionResult from "../components/PredictionResult";
import ModelMetadata from "../components/ModelMetadata";

export default function Prediction({ type }) {
  const car = type === "car";
  const sections = car ? carSections : houseSections;
  const [values, setValues] = useState(() => defaults(sections));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const mounted = useRef(true);
  const health = useResource(
    `${type}-health`,
    car ? getCarHealth : getHouseHealth,
  );
  const Icon = car ? CarFront : House;
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function submit(event) {
    event.preventDefault();
    if (loading) return;
    const payload = { ...values };
    for (const field of sections.flatMap((s) => s.fields)) {
      if (field.min === undefined) continue;
      const number = Number(payload[field.key]);
      if (payload[field.key] === "" || !Number.isFinite(number)) {
        setError(`${field.label} requires a numeric value.`);
        return;
      }
      if (number < field.min || number > field.max) {
        setError(
          `${field.label} must be between ${field.min.toLocaleString()} and ${field.max.toLocaleString()}${field.unit ? ` ${field.unit}` : ""}. Please change the value.`,
        );
        return;
      }
      payload[field.key] = number;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await (car ? predictCar : predictHouse)(payload);
      if (!available(response.Prediction))
        throw new Error("The service did not return a valid Prediction value.");
      if (car) invalidateHistory();
      if (mounted.current) setResult({ price: response.Prediction, payload });
    } catch (err) {
      if (mounted.current) setError(err.message);
    } finally {
      if (mounted.current) setLoading(false);
    }
  }
  return (
    <div className={`prediction-page ${type} theme-${type}`}>
      <PageHeader
        eyebrow={car ? "Automotive intelligence" : "Property intelligence"}
        title={
          car
            ? "A clearer view of your car’s value."
            : "Find the potential in your property."
        }
        description={
          car
            ? "Tell us what drives it. Our hosted model takes care of the patterns."
            : "From living space to the little extras. A data-driven perspective on property value."
        }
      />
      <div className="prediction-layout">
        <form onSubmit={submit} className="prediction-form">
          <div className="form-intro">
            <span className="icon-box">
              <Icon size={23} />
            </span>
            <div>
              <h2>
                {car ? "Vehicle specifications" : "Property specifications"}
              </h2>
              <p>{car ? "9 inputs" : "12 inputs"} · All fields required</p>
            </div>
          </div>
          <fieldset disabled={loading}>
            {sections.map((section, i) => (
              <section className="form-section" key={section.title}>
                <div className="form-section-title">
                  <span>0{i + 1}</span>
                  <div>
                    <h3>{section.title}</h3>
                    <p>{section.description}</p>
                  </div>
                </div>
                <div className="fields">
                  {section.fields.map((field) => (
                    <FormField
                      key={field.key}
                      field={field}
                      value={values[field.key]}
                      onChange={(key, value) => {
                        setValues((current) => ({ ...current, [key]: value }));
                        setResult(null);
                      }}
                    />
                  ))}
                </div>
              </section>
            ))}
          </fieldset>
          <div className="form-bottom">
            <ShieldCheck size={16} />
            <span>Sent securely to the deployed ML service.</span>
            <button className="button" type="submit" disabled={loading}>
              {loading
                ? "Calculating…"
                : error
                  ? "Retry estimate"
                  : "Estimate value"}
              <ArrowRight size={16} />
            </button>
          </div>
          {loading && <Loading />}
          {error && <ErrorMessage message={error} />}
        </form>
        <aside className="prediction-aside">
          <div className="valuation-visual">
            <Icon size={90} strokeWidth={0.8} />
            <div className="eyebrow">
              {car ? "Random Forest" : "Ridge Regression"}
            </div>
            <h3>
              Real data.
              <br />A fresh perspective.
            </h3>
            <p>
              {car
                ? "Age, power, efficiency, and ownership — brought together in one prediction."
                : "Space, structure, amenities, and location context — connected by a trained pipeline."}
            </p>
          </div>
          {result ? (
            <PredictionResult
              result={result}
              reset={() => {
                setResult(null);
                document.getElementById(car ? "mileage" : "area")?.focus();
              }}
            />
          ) : (
            <div className="panel result-placeholder">
              <Activity size={25} />
              <h3>Your valuation starts here</h3>
              <p>
                Complete the specifications and request an estimate. Your actual
                model response will appear here.
              </p>
            </div>
          )}
          <div className="health-box">
            <Activity size={16} />
            <div>
              <strong>Model service</strong>
              <small>
                {health.loading
                  ? "Checking hosted service…"
                  : health.error
                    ? "Health check unavailable"
                    : "Health response received"}
              </small>
              <details>
                <summary>Health details</summary>
                {health.error ? (
                  <ErrorMessage message={health.error} retry={health.retry} />
                ) : (
                  <pre>{JSON.stringify(health.data, null, 2)}</pre>
                )}
              </details>
            </div>
          </div>
          <Link className="guide-link" to={`/${type}/about`}>
            <BookOpen size={17} /> Understand this model{" "}
            <ArrowRight size={16} />
          </Link>
          {car && (
            <Link className="guide-link" to="/model">
              Explore model insights <ArrowRight size={16} />
            </Link>
          )}
        </aside>
      </div>
      {car && <ModelMetadata service={type} />}
    </div>
  );
}
