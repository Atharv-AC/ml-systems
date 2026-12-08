export default function FormField({ field, value, onChange }) {
  const { key, label, options, min, max, unit } = field;
  const bounded = min !== undefined && max !== undefined;
  const numeric = Number(value);
  const rangeError =
    bounded &&
    value !== "" &&
    (!Number.isFinite(numeric) || numeric < min || numeric > max)
      ? `${label} must be between ${min.toLocaleString()} and ${max.toLocaleString()}${unit ? ` ${unit}` : ""}. Please change the value.`
      : null;
  return (
    <div className="field">
      <label htmlFor={key}>
        {label}
        {unit && <span>{unit}</span>}
      </label>
      {options ? (
        <select
          id={key}
          name={key}
          required
          value={value}
          onChange={(e) => onChange(key, e.target.value)}
        >
          {options.map((option) => {
            const { value: optionValue, label: optionLabel } =
              typeof option === "object"
                ? option
                : {
                    value: option,
                    label:
                      typeof option === "number" && option === 7
                        ? "7+"
                        : String(option).replace(/^\w/, (c) =>
                            c.toUpperCase(),
                          ),
                  };
            return (
              <option key={optionValue} value={optionValue}>
                {optionLabel}
              </option>
            );
          })}
        </select>
      ) : (
        <>
          <input
            id={key}
            name={key}
            type="text"
            inputMode="decimal"
            required
            value={value}
            onChange={(e) => onChange(key, e.target.value)}
            aria-invalid={rangeError ? true : undefined}
            aria-describedby={rangeError ? `${key}-error` : undefined}
          />
          <small
            id={`${key}-error`}
            className={rangeError ? "field-error" : undefined}
          >
            {rangeError ||
              `${min.toLocaleString()} – ${max.toLocaleString()} ${unit}`}
          </small>
        </>
      )}
    </div>
  );
}
