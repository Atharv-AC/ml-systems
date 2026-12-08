# ML Prediction Studio

**ML Prediction Studio** is a web platform for real-time machine learning price estimation and transparent model analytics. Built with React and Vite, it unifies two independent production ML pipelines—**Car Price Prediction** (Random Forest) and **House Price Prediction** (Ridge Regression)—under a single studio interface backed by hosted FastAPI inference services.

---

## Platform Overview

ML Prediction Studio connects browser-based estimation workflows directly to live ML inference endpoints without simulating predictions or running local Python runtimes.

### Core Capabilities

- **Dual Estimation Workspaces:** Purpose-built prediction forms with inline range validation, service health status checks, and live valuation output for both vehicles and residential properties.
- **Model Insights (`/model`):** Live training/testing/cross-validation metrics (`R²`, `RMSE`, `MAE`, `MAPE`), feature-importance visualization, and filterable, sortable prediction history for the car valuation pipeline.
- **Engineering Documentation:** Interactive guides at `/car/about`, `/house/about`, and `/frontend/about` featuring a searchable, section-grouped table of contents with reading progress tracking.
- **Product-Aware Light & Dark Themes:** Neutral studio palette on the overview and frontend guide, blue accent palette across car routes, and orange accent palette across house routes.
- **Resilient API Communication:** Centralized request layer (`src/services/apiClient.js`) with a 120-second timeout for Render cold starts, explicit upstream error surfacing, and manual retry controls.

### Application Routes

| Route | Purpose |
| --- | --- |
| `/` | Studio overview, pipeline workflow, and model entry points |
| `/car` | Car price estimator (9 vehicle & ownership features) |
| `/house` | House price estimator (12 property & amenity features) |
| `/model` | Car model metrics, feature importance, and prediction history |
| `/car/about` | Car ML system architecture & engineering guide |
| `/house/about` | House ML system architecture & engineering guide |
| `/frontend/about` | React/Vite frontend architecture guide |

Legacy `.html` URLs (`index.html`, `car.html`, `house.html`, `car_about.html`, `house_about.html`, `model.html`) automatically redirect to their corresponding React routes.

---

## Car Price Prediction

The automotive valuation pipeline predicts used-car prices using a **Random Forest** regression model trained on a log-transformed target and evaluated on the original price scale.

- **Hosted Service:** `https://car-price-ml-system.onrender.com`
- **Features (9 inputs):**
  - *Specifications & drivetrain:* Mileage (`15–25 km/l`), Engine capacity (`800–1,500 cc`), Maximum power (`35–108 hp`), Torque (`60–250 Nm`), Fuel type (`Petrol`, `Diesel`, `LPG`, `CNG`), Transmission (`Automatic`, `Manual`)
  - *Condition & ownership:* Distance driven per year (`5,500–13,000 km/year`), Car age (`10–30 years`), Previous owners (`First Owner`, `Second Owner`, `Third Owner`, `Fourth & Above Owner`)
- **Analytics & History:** The `/model` page displays live metadata from `/model-info-car`, preserved feature-importance weights (led by Vehicle Age at `0.613105`, Max Power at `0.109581`, and Torque at `0.095946`), and expandable prediction records fetched from `/predictions-car` with fuel filtering and price sorting.

### Car API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/predict-car` | Submit 9 vehicle features and receive a price prediction |
| `GET` | `/health` | Service readiness and model status |
| `GET` | `/model-info-car` | Live model metadata and evaluation metrics |
| `GET` | `/predictions-car` | Stored prediction history records |

---

## House Price Prediction

The real-estate valuation pipeline estimates residential property values using **Ridge Regression** with L2 regularization and log-scale target modeling.

- **Hosted Service:** `https://house-price-ml-system.onrender.com` (proxied through `/api/house` in Vite development/preview so upstream responses and statuses reach the browser cleanly)
- **Features (12 inputs):**
  - *Size & structure:* Living area (`300–10,000 sq ft`), Bedrooms (`1–7`), Bathrooms (`1–7`), Stories (`0–7`), Parking spaces (`0–7`)
  - *Amenities & furnishing:* Guest room, Air conditioning, Hot water heating, Basement, Furnishing status (`Furnished` → `"yes"`, `Semi-furnished` → `"no"`)
  - *Location context:* Main road access (`"yes"` / `"no"`), Preferred area (`"yes"` / `"no"`)
- **Payload Schema:** Categorical house inputs transmit `"yes"` / `"no"` string values expected by the hosted FastAPI service.

### House API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/predict-house` | Submit 12 property features and receive a price prediction |
| `GET` | `/health` | Service readiness and model status |
| `GET` | `/model-info` | Model metadata endpoint (note: the deployed service currently returns HTTP 500 `Model Metadata not found`, which the UI surfaces gracefully without blocking predictions) |

---

## Project Structure

- `src/pages/`: Overview (`Home.jsx`), shared estimator (`Prediction.jsx`), car analytics (`ModelInsights.jsx`), documentation viewer (`Documentation.jsx`), and HTML guide archives (`car-guide.html`, `house-guide.html`, `frontend-guide.html`).
- `src/components/`: Navigation and theme layout (`Layout.jsx`, `ThemeToggle.jsx`), form controls (`FormField.jsx`), prediction output (`PredictionResult.jsx`), live metadata (`ModelMetadata.jsx`), prediction history (`History.jsx`), and shared UI primitives (`UI.jsx`).
- `src/services/`: API base URL configuration (`apiConfig.js`), shared HTTP client (`apiClient.js`), and domain wrappers (`carApi.js`, `houseApi.js`).
- `src/hooks/`: Data-fetching cache/deduplication (`useResource.js`) and theme persistence (`useTheme.js`).
- `src/utils/`: Feature schemas/constraints (`forms.js`) and value formatters (`formatters.js`).
- `src/styles/global.css`: Responsive layout, product themes, and light/dark CSS tokens.
- `services/`: Underlying Python service directories (`Car-Price-Prediction/` and `House-Price-Prediction/`).
