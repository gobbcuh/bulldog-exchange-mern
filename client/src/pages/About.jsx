import { Link } from "react-router-dom";
import "./About.css";

function About() {
  return (
    <main
      className="about-page"
      id="main-content"
      tabIndex="-1"
    >
      <div className="about-container">
        <Link className="about-back-link" to="/">
          ← Home
        </Link>

        <p className="about-eyebrow">ABOUT THIS PROJECT</p>
        <h1>
          Bulldog Exchange
          <span>Storefront concept</span>
        </h1>

        <p className="about-intro">
          A student-built merchandise storefront prototype
          created for a course lab activity.
        </p>

        <div className="about-details">
          <article>
            <h2>What it demonstrates</h2>
            <p>
              The prototype explores product browsing, cart
              management, checkout, and basic store
              administration.
            </p>
          </article>

          <article>
            <h2>Project status</h2>
            <p>
              This is not an official National University
              store and is not affiliated with or endorsed
              by the university. Product images and
              listings are illustrative and do not
              represent actual official merchandise.
            </p>
          </article>
        </div>

        <Link className="about-shop-link" to="/shop">
          Browse the catalog <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}

export default About;
