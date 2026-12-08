import { useState } from "react";
import { useResource } from "../hooks/useResource";
import { getCarModelInfo } from "../services/carApi";
import { getHouseModelInfo } from "../services/houseApi";
import { modelName, date } from "../utils/formatters";
import { Loading, ErrorMessage, Metrics, SectionHeading } from "./UI";

export default function ModelMetadata({ service, switchable = false }) {
  const [selected, setSelected] = useState(service || "car");
  const { data, loading, error, retry } = useResource(
    `${selected}-metadata`,
    selected === "car" ? getCarModelInfo : getHouseModelInfo,
  );
  return (
    <section className={`panel theme-${selected}`}>
      <SectionHeading
        eyebrow="Transparent by design"
        title="Behind the prediction"
      >
        {switchable && (
          <div className="segmented">
            {["car", "house"].map((v) => (
              <button
                key={v}
                aria-pressed={selected === v}
                className={selected === v ? "selected" : ""}
                onClick={() => setSelected(v)}
              >
                {v === "car" ? "Car model" : "House model"}
              </button>
            ))}
          </div>
        )}
      </SectionHeading>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} retry={retry} />
      ) : (
        <>
          <div className="metadata-title">
            <h3>{modelName(data?.model_type)}</h3>
            <span className="chip">Hosted model metadata</span>
          </div>
          <Metrics data={data} onlyReturned />
          <small>Training report: {date(data?.timestamp)}</small>
        </>
      )}
    </section>
  );
}
