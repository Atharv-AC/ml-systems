# ML Prediction Studio

A React frontend for the existing hosted car and house price prediction systems. Frontend development does not require Python, local model artifacts, training, or a database.

## Run

Requires Node.js 20.19+ or Node.js 22+.

```bash
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173. Only Vite starts; the previous local Python service runner is no longer used.

```bash
npm run build
npm run preview
```

The production output is `dist/`. Preview runs on port 4173 and includes the house API proxy. For production deployment, configure your host to proxy `/api/house/*` to the specified hosted house service with the prefix stripped, preserving methods, bodies, and statuses, and allowing a 120-second upstream timeout. Serve `index.html` for non-API application routes, including `/car`, `/house`, `/model`, `/car/about`, and `/house/about`. A static-file-only host without the `/api/house` reverse proxy is insufficient.

## Frontend architecture

- `src/pages/`: overview, shared car/house prediction interface, car model insights, and documentation (car guide, house guide, and the frontend architecture guide at `/frontend/about`).
- `src/components/`: layout/navigation, form controls, prediction results, metadata, history, loading/error states, metrics, and chart containers.
- `src/services/`: centralized API configuration (`apiConfig.js`), the shared request client (`apiClient.js`), and separate car/house API methods.
- `src/hooks/`: resource loading with in-flight deduplication, session caching, and explicit refresh.
- `src/utils/`: original form constraints/categories and shared formatting.
- `src/styles/global.css`: responsive custom design system with reduced-motion support and CSS-variable product themes (neutral green, premium blue for car, premium orange for house).
- `test/frontend.spec.js`: Playwright route, responsive, integration, and failure-path tests.
- `services/`: existing Python services, unchanged by the frontend migration and never started by `npm run dev`.

The original technical guides are retained as content archives in `src/pages/car-guide.html` and `src/pages/house-guide.html`, joined by `src/pages/frontend-guide.html` documenting this React/Vite architecture. They are not application entry pages. React renders their section content through an element allowlist; embedded scripts and inline styles are never executed or inserted into the page. Legacy metric/coverage statements in those guides are explicitly labeled historical. Current metadata is fetched separately.

## Form validation

Numeric inputs are plain text fields (`inputMode="decimal"`) holding raw strings, so values are never reformatted while typing and wheel scrolling cannot change them. Only required-field and configured minimum/maximum range checks apply; arbitrary in-range values such as an engine capacity of 1054 are accepted. Out-of-range values keep the entered text and show an inline message naming the allowed range. Strings are converted with `Number()` exactly once when the payload is built. Backend Pydantic validation remains authoritative — the frontend never rounds, snaps, clamps, or otherwise modifies entered values.

Old `.html` application URLs redirect to the corresponding React routes. All important guide sections, the nine car features, twelve house features, original categorical options and input constraints, exact feature-importance values, analytics explanations, and expandable prediction history are preserved. Unsupported legacy marketing claims about confidence intervals or make/model inputs are not presented as available features.

## Hosted APIs

API base URLs are configured through `VITE_` environment variables in the root `.env` file (see `.env.example`); `src/services/apiConfig.js` reads them for the browser and `vite.config.js` reads the same file for the house proxy target. A missing variable is a startup configuration error — there are no hardcoded fallback URLs.

The browser calls the car service directly. The deployed house service does not return CORS headers on error responses, so Vite development and preview proxy `/api/house/*` to the configured house URL, letting real upstream statuses reach the UI. The proxy preserves HTTP methods, JSON bodies, upstream status codes, and responses; it does not provide substitute predictions.

The house payload schema was verified against the deployed house website's own prediction request: categorical fields send `"yes"`/`"no"` values — including `furnishingstatus`, where `"yes"` is furnished and `"no"` is semi-furnished. Sending label text such as `"furnished"` is rejected by the service with HTTP 500.

| Service | Base URL |
| --- | --- |
| Car | https://car-price-ml-system.onrender.com |
| House | https://house-price-ml-system.onrender.com |

| Service | Method | Path |
| --- | --- | --- |
| Car | POST | `/predict-car` |
| Car | GET | `/health` |
| Car | GET | `/model-info-car` |
| Car | GET | `/predictions-car` |
| House | POST | `/predict-house` |
| House | GET | `/health` |
| House | GET | `/model-info` |

Optional environment overrides are documented in `.env.example`. Default URLs already point to the required hosted services. Do not add secrets to Vite environment variables: all `VITE_` variables are public.

Requests time out after 120 seconds to accommodate Render cold starts. The UI handles network/HTTP/validation errors — including plain-text upstream bodies — preserves real status codes, restores submit controls, and offers explicit retry instead of automatic repeated requests (prediction POSTs are never auto-retried, avoiding duplicate history records). No prediction or metric is fabricated. The legacy dollar currency display is preserved without conversion; it does not establish the training data's currency.

The Model Insights page is car-only (`/model`, heading "Car Price Prediction"). Its metrics come from the live `/model-info-car` response and history from `/predictions-car`. The car feature-importance dataset is a preserved static project artifact, labeled as such — not a live recalculation. No confidence interval, synthetic distribution, or fabricated confidence score is displayed.

## Browser tests

```bash
npx playwright install chromium
```

With `npm run dev` running in another terminal:

```bash
npm test
```

Tests exercise all seven routes at 1440, 1280, 768, 390, and 360 pixels; legacy redirects; mobile navigation; exact real prediction payloads and returned results; metadata; history filtering/sorting/details; and submission recovery after an intentionally aborted network request. Live prediction tests may add car history records to the remote database. There are no mock prediction responses.

## Known upstream limitation

House `GET /model-info` still returns HTTP 500 `{"detail":"Model Metadata not found"}` while `GET /health` reports `model_loaded: true` — an internal failure in the deployed service that React surfaces with a retry; no substitute house metrics are shown, and prediction does not depend on it. House `POST /predict-house` works correctly once the verified payload schema is used. Guide coverage statements remain historical, not newly verified backend coverage.
