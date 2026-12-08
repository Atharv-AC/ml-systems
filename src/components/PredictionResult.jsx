import { CircleCheck, RotateCcw } from "lucide-react";
import { money } from "../utils/formatters";
export default function PredictionResult({ result, reset }) {
  return (
    <section className="prediction-result" role="status">
      <span className="chip">
        <CircleCheck size={14} /> Prediction received
      </span>
      <p>Estimated market value</p>
      <strong className="result-price">{money(result.price)}</strong>
      <small>
        Actual response from the hosted model. Dollar formatting follows the
        original studio; no currency conversion is applied.
      </small>
      <details>
        <summary>Submitted specifications</summary>
        <dl className="record-details">
          {Object.entries(result.payload).map(([key, value]) => (
            <div key={key}>
              <dt>{key.replaceAll("_", " ")}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </details>
      <p className="disclaimer">
        An estimate, not a market guarantee. Local demand, condition, and other
        factors can affect the final price.
      </p>
      <button className="button secondary" onClick={reset}>
        <RotateCcw size={15} /> Make another prediction
      </button>
    </section>
  );
}
