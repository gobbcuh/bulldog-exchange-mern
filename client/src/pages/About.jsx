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

        <p className="about-eyebrow">ABOUT BULLDOG EXCHANGE</p>
        <h1>
          Campus gear
          <span>for every day</span>
        </h1>

        <p className="about-intro">
          Explore campus-inspired apparel, accessories, and everyday
          essentials. Find the details you need, check available options,
          and keep your favorites together in one place.
        </p>

        <div className="about-details">
          <article>
            <h2>Explore the collection</h2>
            <p>
              Browse apparel, drinkware, stationery, and accessories for
              campus and beyond.
            </p>
          </article>

          <article>
            <h2>Easy to shop</h2>
            <p>
              Search or filter by category, review product details, and
              keep your selections together in your cart.
            </p>
          </article>
        </div>

        <Link className="about-shop-link" to="/shop">
          Explore the collection <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}

export default About;
