
import React from "react";
import { Link } from "react-router-dom";
import "./LandingPage.css";

export default function LandingPage() {
  return (
    <div className="landing-page">
      {/* Navbar */}
      <nav className="landing-navbar">
        <Link to="/" className="landing-logo">
          <span className="logo-icon">✚</span>
          <span>CareSync</span>
        </Link>

        <div className="landing-nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <Link to="/login" className="nav-login">
            Login
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero" id="home">
        <div className="hero-content">
          <span className="hero-tag">
            SMARTER HEALTHCARE MANAGEMENT
          </span>

          <h1>
            Better Patient Care,
            <span> Smarter Clinical Workflows.</span>
          </h1>

          <p>
            A centralized platform for managing patient records,
            clinical notes, and shift handovers. Helping healthcare
            professionals work together efficiently and deliver
            better patient care.
          </p>

          <div className="hero-buttons">
            <Link to="/login" className="primary-btn">
              Get Started →
            </Link>

            <a href="#features" className="secondary-btn">
              Explore Features
            </a>
          </div>

          <div className="hero-trust">
            <span>✓ Patient Management</span>
            <span>✓ Clinical Documentation</span>
            <span>✓ Seamless Handover</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="medical-circle">
            <div className="medical-cross">✚</div>
          </div>

          <div className="floating-card card-one">
            <span className="floating-icon">♡</span>
            <div>
              <strong>Patient Care</strong>
              <small>Organized records</small>
            </div>
          </div>

          <div className="floating-card card-two">
            <span className="floating-icon">✓</span>
            <div>
              <strong>Clinical Notes</strong>
              <small>Easy documentation</small>
            </div>
          </div>

          <div className="floating-card card-three">
            <span className="floating-icon">↔</span>
            <div>
              <strong>Shift Handover</strong>
              <small>Better coordination</small>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section" id="features">
        <div className="section-heading">
          <span>OUR FEATURES</span>
          <h2>Everything You Need in One Place</h2>
          <p>
            Simplifying everyday clinical operations through
            one connected platform.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">♙</div>
            <h3>Patient Management</h3>
            <p>
              Maintain and access organized patient information
              from a centralized system.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">▤</div>
            <h3>Clinical Notes</h3>
            <p>
              Create, update, and review clinical documentation
              efficiently.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⇄</div>
            <h3>Shift Handover</h3>
            <p>
              Support smooth communication between healthcare
              professionals during shift changes.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⌑</div>
            <h3>Role-Based Access</h3>
            <p>
              Provide separate access and permissions for
              administrators, doctors, staff, and viewers.
            </p>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="about-section" id="about">
        <div>
          <span className="about-label">ABOUT THE PLATFORM</span>
          <h2>Connecting Healthcare Teams Through Technology</h2>
        </div>

        <p>
          CareSync is designed to simplify clinical workflows by
          bringing patient information, clinical documentation,
          and shift handover activities together in one platform.
          It aims to improve coordination, accessibility, and
          efficiency in healthcare environments.
        </p>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <Link to="/" className="landing-logo">
          <span className="logo-icon">✚</span>
          <span>CareSync</span>
        </Link>

        <p>© 2026 CareSync. All rights reserved.</p>
      </footer>
    </div>
  );
}
