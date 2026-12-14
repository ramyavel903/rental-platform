import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="rent-easy-home">

{/* ================= HERO SECTION ================= */}
<section className="home-hero">
  <div className="container">
    <div className="hero-layout">

      {/* LEFT: text */}
      <div className="hero-content">
        <span className="hero-badge">🏠 Find Your Perfect Rental</span>

<h1>
  Find a home                          
  <span> that feels like yours.</span>
</h1>

        <p>
          Discover verified rental properties, connect directly with
          property owners, schedule viewings, and manage your lease
          all in one place.
        </p>

        <div className="hero-buttons">
          <Link to="/properties" className="btn btn-primary btn-lg">
            Browse Properties
          </Link>
          <Link to="/owner/new" className="btn btn-outline-primary btn-lg">
            List Your Property
          </Link>
        </div>
      </div>

      {/* RIGHT: image */}
      <div className="hero-property">
        <div className="hero-image-wrapper">
          <img
            src="https://media.designcafe.com/wp-content/uploads/2023/03/14120252/mansion-interior.jpg"
            alt="Rental house"
          />
        </div>
      </div>

    </div>
  </div>
</section>
      {/* ================= QUICK SEARCH ================= */}
      <section className="quick-search">
        <div className="container">

          <div className="search-card">

            <div className="search-item">
              <span>📍</span>
              <div>
                <small>Location</small>
                <strong>Find properties near you</strong>
              </div>
            </div>

            <div className="search-item">
              <span>🏠</span>
              <div>
                <small>Property Type</small>
                <strong>Apartment, Villa, PG & more</strong>
              </div>
            </div>

            <div className="search-item">
              <span>₹</span>
              <div>
                <small>Budget</small>
                <strong>Choose your price range</strong>
              </div>
            </div>

            <Link
              to="/properties"
              className="search-button"
            >
              Search Properties
            </Link>

          </div>

        </div>
      </section>


      {/* ================= WHY RENTEASY ================= */}
      <section className="why-section">
        <div className="container">

          <div className="section-heading">
            <span>WHY RENTEASY?</span>

            <h2>
              Everything you need for a
              <br />
              smoother rental experience
            </h2>

            <p>
              RentEasy brings tenants and property owners together
              through a simple and organized rental platform.
            </p>
          </div>


          <div className="row g-4 mt-3">

            <div className="col-md-3">
              <div className="feature-card">

                <div className="feature-icon">
                  ✓
                </div>

                <h5>Verified Properties</h5>

                <p>
                  Properties can be reviewed and verified by the
                  administrator before being listed.
                </p>

              </div>
            </div>


            <div className="col-md-3">
              <div className="feature-card">

                <div className="feature-icon">
                  🔎
                </div>

                <h5>Easy Search</h5>

                <p>
                  Find apartments, houses, villas and PGs based
                  on your requirements.
                </p>

              </div>
            </div>


            <div className="col-md-3">
              <div className="feature-card">

                <div className="feature-icon">
                  📅
                </div>

                <h5>Easy Viewing Requests</h5>

                <p>
                  Request a property viewing and receive a response
                  directly from the property owner.
                </p>

              </div>
            </div>


            <div className="col-md-3">
              <div className="feature-card">

                <div className="feature-icon">
                  📄
                </div>

                <h5>Digital Lease</h5>

                <p>
                  Manage lease documents and complete the signing
                  process through the platform.
                </p>

              </div>
            </div>

          </div>

        </div>
      </section>


      {/* ================= PROPERTY CATEGORIES ================= */}
      <section className="categories-section">
        <div className="container">

          <div className="section-heading text-center">

            <span>EXPLORE RENTALS</span>

            <h2>
              Find a place that fits your lifestyle
            </h2>

            <p>
              Explore different types of rental properties available
              on RentEasy.
            </p>

          </div>


          <div className="row g-4 mt-3">

            <div className="col-md-3">
              <Link
                to="/properties"
                className="category-card"
              >
                <div className="category-icon">
                  🏢
                </div>

                <h4>Apartments</h4>

                <p>
                  Comfortable apartments for individuals and families.
                </p>

                <span>
                  Explore →
                </span>

              </Link>
            </div>


            <div className="col-md-3">
              <Link
                to="/properties"
                className="category-card"
              >
                <div className="category-icon">
                  🏡
                </div>

                <h4>Villas</h4>

                <p>
                  Spacious villas with modern facilities and privacy.
                </p>

                <span>
                  Explore →
                </span>

              </Link>
            </div>


            <div className="col-md-3">
              <Link
                to="/properties"
                className="category-card"
              >
                <div className="category-icon">
                  🏠
                </div>

                <h4>Houses</h4>

                <p>
                  Independent homes suitable for comfortable living.
                </p>

                <span>
                  Explore →
                </span>

              </Link>
            </div>


            <div className="col-md-3">
              <Link
                to="/properties"
                className="category-card"
              >
                <div className="category-icon">
                  🛏️
                </div>

                <h4>PG</h4>

                <p>
                  Affordable PG accommodation for students and professionals.
                </p>

                <span>
                  Explore →
                </span>

              </Link>
            </div>

          </div>

        </div>
      </section>


      {/* ================= HOW IT WORKS ================= */}
      <section className="how-section">
        <div className="container">

          <div className="section-heading text-center">

            <span>HOW IT WORKS</span>

            <h2>
              Renting made simple
            </h2>

            <p>
              From finding a property to signing the lease,
              RentEasy keeps the process organized.
            </p>

          </div>


          <div className="row g-4 mt-4">

            <div className="col-md-3">
              <div className="step-card">

                <div className="step-number">
                  01
                </div>

                <h5>Search</h5>

                <p>
                  Browse available rental properties based on
                  location, budget and property type.
                </p>

              </div>
            </div>


            <div className="col-md-3">
              <div className="step-card">

                <div className="step-number">
                  02
                </div>

                <h5>Request</h5>

                <p>
                  Send a viewing or lease request to the property owner.
                </p>

              </div>
            </div>


            <div className="col-md-3">
              <div className="step-card">

                <div className="step-number">
                  03
                </div>

                <h5>Get Approved</h5>

                <p>
                  The owner reviews your request and accepts or rejects it.
                </p>

              </div>
            </div>


            <div className="col-md-3">
              <div className="step-card">

                <div className="step-number">
                  04
                </div>

                <h5>Sign Lease</h5>

                <p>
                  View the lease, sign it online and complete your rental
                  process.
                </p>

              </div>
            </div>

          </div>

        </div>
      </section>


      {/* ================= OWNER SECTION ================= */}
      <section className="owner-section">

        <div className="container">

          <div className="owner-banner">

            <div>
              <span>
                FOR PROPERTY OWNERS
              </span>

              <h2>
                Have a property to rent?
              </h2>

              <p>
                List your property on RentEasy, receive viewing requests,
                manage tenants and organize your lease documents.
              </p>
            </div>

            <Link
              to="/owner/new"
              className="btn btn-light btn-lg"
            >
              List Your Property →
            </Link>

          </div>

        </div>

      </section>


      {/* ================= FINAL CTA ================= */}
      <section className="final-section">

        <div className="container text-center">

          <h2>
            Ready to find your next home?
          </h2>

          <p>
            Start exploring verified rental properties today.
          </p>

          <Link
            to="/properties"
            className="btn btn-primary btn-lg"
          >
            Browse Properties
          </Link>

        </div>

      </section>


      {/* ================= FOOTER ================= */}
      <footer className="home-footer">

        <div className="container">

          <div className="row">

            <div className="col-md-5">

              <h3>
                🏠 RentEasy
              </h3>

              <p>
                A simple rental property listing and management
                platform connecting property owners and tenants.
              </p>

            </div>


            <div className="col-md-3">

              <h6>
                Quick Links
              </h6>

              <Link to="/">
                Home
              </Link>

              <Link to="/properties">
                Browse Properties
              </Link>

              <Link to="/my-bookings">
                My Bookings
              </Link>

            </div>


            <div className="col-md-4">

              <h6>
                Platform
              </h6>

              <p>
                ✓ Verified Listings
              </p>

              <p>
                ✓ Viewing Requests
              </p>

              <p>
                ✓ Digital Lease Management
              </p>

            </div>

          </div>


          <hr />

          <p className="footer-bottom">
            © 2026 RentEasy. Rental made simple.
          </p>

        </div>

      </footer>

    </div>
  );
}