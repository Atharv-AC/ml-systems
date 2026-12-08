import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Prediction from "./pages/Prediction";
import { lazy, Suspense } from "react";
import { Loading } from "./components/UI";
const Documentation = lazy(() => import("./pages/Documentation"));
const ModelInsights = lazy(() => import("./pages/ModelInsights"));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="car" element={<Prediction key="car" type="car" />} />
            <Route
              path="house"
              element={<Prediction key="house" type="house" />}
            />
            <Route
              path="car/about"
              element={<Documentation key="car-docs" type="car" />}
            />
            <Route
              path="house/about"
              element={<Documentation key="house-docs" type="house" />}
            />
            <Route
              path="frontend/about"
              element={<Documentation key="frontend-docs" type="frontend" />}
            />
            <Route path="model" element={<ModelInsights />} />
            {Object.entries({
              "index.html": "/",
              "car.html": "/car",
              "house.html": "/house",
              "car_about.html": "/car/about",
              "house_about.html": "/house/about",
              "model.html": "/model",
            }).map(([old, to]) => (
              <Route
                key={old}
                path={old}
                element={<Navigate to={to} replace />}
              />
            ))}
            <Route
              path="*"
              element={
                <section className="not-found">
                  <div className="eyebrow">404 / Uncharted territory</div>
                  <h1>This page is out of the model.</h1>
                  <p>Let’s get you back to a more predictable place.</p>
                  <Link className="button" to="/">
                    Back to studio
                  </Link>
                </section>
              }
            />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
