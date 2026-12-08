import { useState } from "react";
import { ChevronDown, History as HistoryIcon, RefreshCw } from "lucide-react";
import { useResource } from "../hooks/useResource";
import { getCarPredictions } from "../services/carApi";
import { date, money } from "../utils/formatters";
import { Loading, ErrorMessage, EmptyState, SectionHeading } from "./UI";

export default function History({ compact = false }) {
  const { data, loading, error, retry } = useResource(
    "history",
    getCarPredictions,
  );
  const [fuel, setFuel] = useState("All");
  const [sort, setSort] = useState("newest");
  const [count, setCount] = useState(5);
  const records = Array.isArray(data) ? data : [];
  const filtered = records
    .filter((item) => fuel === "All" || item.fuel === fuel)
    .sort((a, b) =>
      sort === "price"
        ? b.price - a.price
        : (new Date(b.timestamp).getTime() || 0) -
          (new Date(a.timestamp).getTime() || 0),
    );
  return (
    <section className="panel history-panel">
      <SectionHeading eyebrow="Inference activity" title="Prediction history">
        <button
          className="icon-button"
          aria-label="Refresh prediction history"
          onClick={retry}
          disabled={loading}
        >
          <RefreshCw size={16} />
        </button>
      </SectionHeading>
      <p>
        Recent car valuations, directly from the hosted service.{" "}
        {data && `${records.length} returned records`}
      </p>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} retry={retry} />
      ) : !Array.isArray(data) ? (
        <ErrorMessage
          message="The service returned an unexpected history format."
          retry={retry}
        />
      ) : (
        <>
          <div className="toolbar">
            <span className="chip">
              <HistoryIcon size={13} /> {filtered.length} records
            </span>
            <label>
              Fuel
              <select
                aria-label="Filter history by fuel"
                value={fuel}
                onChange={(e) => {
                  setFuel(e.target.value);
                  setCount(5);
                }}
              >
                <option>All</option>
                {["Petrol", "Diesel", "LPG", "CNG"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Sort
              <select
                aria-label="Sort history"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="newest">Newest first</option>
                <option value="price">Highest price</option>
              </select>
            </label>
          </div>
          {!filtered.length ? (
            <EmptyState
              title={records.length ? "No matching predictions" : undefined}
            />
          ) : (
            <div className="history-list">
              {filtered.slice(0, count).map((item, index) => (
                <details
                  className="history-record"
                  key={`${item.timestamp}-${index}`}
                >
                  <summary>
                    <span className="record-icon">
                      <HistoryIcon size={17} />
                    </span>
                    <span>
                      <strong>
                        {item.fuel
                          ? `${item.fuel} · ${item.transmission || "Transmission unavailable"}`
                          : `Car valuation ${index + 1}`}
                      </strong>
                      <small>{date(item.timestamp)}</small>
                    </span>
                    <b>{money(item.price)}</b>
                    <ChevronDown size={16} />
                  </summary>
                  <dl className="record-details">
                    {[
                      "mileage",
                      "engine",
                      "max_power",
                      "torque",
                      "km_driven_per_year",
                      "car_age",
                      "fuel",
                      "transmission",
                      "owner",
                    ].map((key) => (
                      <div key={key}>
                        <dt>{key.replaceAll("_", " ")}</dt>
                        <dd>{item[key] ?? "Not available"}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              ))}
            </div>
          )}
          {filtered.length > count && (
            <button
              className="button secondary"
              onClick={() => setCount(compact ? count + 5 : filtered.length)}
            >
              Load more predictions
            </button>
          )}
        </>
      )}
    </section>
  );
}
