import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CarFront,
  House,
  ScanLine,
  ShieldCheck,
  Workflow,
  ChartNoAxesCombined,
  Keyboard,
  ListChecks,
  SendHorizonal,
  Cpu,
  BadgeCheck,
} from "lucide-react";
import ModelMetadata from "../components/ModelMetadata";
import { SectionHeading } from "../components/UI";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="status-dot" /> Intelligence, made practical
          </div>
          <h1>
            Predict smarter.
            <br />
            <span>Understand better.</span>
          </h1>
          <p>
            Explore intelligent car and property price predictions powered by
            machine learning, real-world data, and transparent model analytics.
          </p>
          <div className="hero-actions">
            <a className="button" href="#models">
              Explore the models <ArrowRight size={17} />
            </a>
            <Link className="text-button" to="/model">
              View model insights <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="hero-footnote">
            <ShieldCheck size={15} /> Real inference. No simulated predictions.
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="art-label">THE PREDICTION ENGINE</div>
          <div className="art-core">
            <ScanLine size={48} strokeWidth={1} />
          </div>
          <span className="art-node node-car">
            <CarFront size={25} />
          </span>
          <span className="art-node node-house">
            <House size={25} />
          </span>
          <span className="art-node node-chart">
            <ChartNoAxesCombined size={23} />
          </span>
          <div className="art-caption">
            <span className="status-dot" /> Data → patterns → perspective
          </div>
          <div className="art-coordinate">ML / 01 — 02</div>
        </div>
      </section>
      <section id="models">
        <SectionHeading
          eyebrow="Two models. A clearer perspective."
          title="What would you like to value?"
        >
          <span className="subtle">
            Purpose-built machine learning pipelines
          </span>
        </SectionHeading>
        <div className="product-grid">
          {[
            {
              type: "car",
              icon: CarFront,
              tag: "01 / AUTOMOTIVE",
              title: "Every car has a story.",
              subtitle: "Find its value.",
              description:
                "Turn vehicle specifications and ownership history into a data-driven valuation with Random Forest.",
              features: [
                "9 vehicle features",
                "Ownership & usage",
                "Prediction history",
              ],
              cta: "Explore car prediction",
            },
            {
              type: "house",
              icon: House,
              tag: "02 / REAL ESTATE",
              title: "A property. A possibility.",
              subtitle: "Know its potential.",
              description:
                "Discover residential property estimates informed by size, amenities, and location-related features using Ridge Regression.",
              features: [
                "12 property features",
                "Amenities & furnishing",
                "Ridge Regression",
              ],
              cta: "Explore house prediction",
            },
          ].map(
            ({
              type,
              icon: Icon,
              tag,
              title,
              subtitle,
              description,
              features,
              cta,
            }) => (
              <article
                className={`product-card theme-${type}`}
                key={type}
              >
                <div className="product-top">
                  <span className="eyebrow">{tag}</span>
                  <span className="product-icon">
                    <Icon size={30} strokeWidth={1.4} />
                  </span>
                </div>
                <h3>
                  {title}
                  <br />
                  <span>{subtitle}</span>
                </h3>
                <p>{description}</p>
                <div className="product-features">
                  {features.map((f) => (
                    <span key={f}>{f}</span>
                  ))}
                </div>
                <Link to={`/${type}`} className="product-link">
                  {cta}
                  <ArrowUpRight size={21} />
                </Link>
              </article>
            ),
          )}
        </div>
      </section>
      <section className="workflow-section">
        <SectionHeading
          eyebrow="Transparent by design"
          title="How the prediction works"
        >
          <Link className="text-button" to="/frontend/about">
            Explore the frontend architecture <ArrowUpRight size={16} />
          </Link>
        </SectionHeading>
        <p className="workflow-intro">
          From your input to a real model response, every estimate follows a
          transparent API-driven workflow.
        </p>
        <ol className="workflow">
          {[
            [
              Keyboard,
              "Your input",
              "Vehicle or property specifications are entered in the React form.",
            ],
            [
              ListChecks,
              "Frontend validation",
              "React checks required fields and configured numeric ranges — values are never rounded or modified.",
            ],
            [
              SendHorizonal,
              "API request",
              "The centralized API client sends JSON to the hosted service; house requests pass through a same-origin proxy during development.",
              true,
            ],
            [
              Cpu,
              "Model inference",
              "The deployed FastAPI service validates the payload and runs the existing trained model.",
            ],
            [
              BadgeCheck,
              "Actual result",
              "React reads the real Prediction value from the JSON response and displays it.",
            ],
          ].map(([Icon, title, text, endpoints], i) => (
            <li className="workflow-stage" key={title}>
              <span className="workflow-num">0{i + 1}</span>
              <span className="workflow-icon">
                <Icon size={19} strokeWidth={1.6} />
              </span>
              <strong>{title}</strong>
              <small>{text}</small>
              {endpoints && (
                <span className="workflow-endpoints">
                  <code className="endpoint-car">POST /predict-car</code>
                  <code className="endpoint-house">POST /predict-house</code>
                </span>
              )}
              {i < 4 && (
                <span className="workflow-arrow" aria-hidden="true">
                  <ArrowRight size={15} />
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>
      <div className="principles">
        {[
          [
            Workflow,
            "End-to-end pipelines",
            "From feature engineering to inference",
          ],
          [
            ChartNoAxesCombined,
            "Explainable performance",
            "Explore metrics, not marketing claims",
          ],
          [
            ShieldCheck,
            "Source-of-truth APIs",
            "Connected to the deployed ML services",
          ],
        ].map(([Icon, title, text]) => (
          <div key={title}>
            <Icon size={22} />
            <span>
              <strong>{title}</strong>
              <small>{text}</small>
            </span>
          </div>
        ))}
      </div>
      <ModelMetadata service="car" />
      <section className="docs-banner">
        <div>
          <div className="eyebrow">Go beyond the output</div>
          <h2>Understand the engineering.</h2>
          <p>
            Follow the journey from notebook experiments to production ML
            systems.
          </p>
        </div>
        <div className="hero-actions">
          <Link className="button secondary" to="/car/about">
            Car system guide <ArrowUpRight size={16} />
          </Link>
          <Link className="button secondary" to="/house/about">
            House system guide <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
