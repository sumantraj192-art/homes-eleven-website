import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CONSTRUCTION_SERVICE_CARD,
  LOCATIONS,
  PROPERTY_CATEGORIES,
  SERVICES,
  SITE_CONTACT,
  getCategoryBySlug,
  getFeaturedProjects,
} from '../data/properties.js';
import { fetchProperties, isApiConfigured } from '../services/api.js';
import { EnquiryForm } from '../components/EnquiryForm.jsx';
import {
  FadeUp,
  PageTransition,
  REVEAL_EASE,
  SPRING_HOVER,
} from '../components/MotionPrimitives.jsx';

const HOME_DESCRIPTION =
  'Homes Eleven offers real estate advisory and property investment assistance across Noida, Greater Noida, Yamuna Expressway, Hapur and Garh Mukteshwar.';

export function HomePage() {
  const [heroHovered, setHeroHovered] = useState(false);
  const [featuredProjects, setFeaturedProjects] = useState(() =>
    isApiConfigured ? [] : getFeaturedProjects()
  );
  const [featuredLoading, setFeaturedLoading] = useState(isApiConfigured);
  const [featuredError, setFeaturedError] = useState('');

  useEffect(() => {
    document.title = 'Homes Eleven | Real Estate Advisory & Property Investment';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', HOME_DESCRIPTION);
  }, []);

  useEffect(() => {
    if (!isApiConfigured) return undefined;
    let active = true;
    setFeaturedLoading(true);
    setFeaturedError('');

    fetchProperties({ featured: 'true', limit: 6 })
      .then((res) => {
        if (!active) return;
        setFeaturedProjects(res.items);
      })
      .catch((error) => {
        if (!active) return;
        setFeaturedError(error.message || 'Unable to load featured projects.');
      })
      .finally(() => {
        if (active) setFeaturedLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <PageTransition>
      <section
        className="hero"
        id="home"
        onMouseEnter={() => setHeroHovered(true)}
        onMouseLeave={() => setHeroHovered(false)}
      >
        <motion.div
          className="hero-bg"
          aria-hidden="true"
          animate={{ scale: heroHovered ? 1.035 : 1 }}
          transition={{ duration: 0.9, ease: REVEAL_EASE }}
        />
        <div className="hero-shade" aria-hidden="true" />
        <div className="container hero-content">
          <motion.div
            className="eyebrow light"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: REVEAL_EASE }}
          >
            <i /> YOUR TRUSTED PARTNER IN REAL ESTATE
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: REVEAL_EASE }}
          >
            Discover the right property.
            <br />
            <em>Build your future.</em>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16, ease: REVEAL_EASE }}
          >
            Thoughtful real estate guidance for homes, land and investment
            opportunities across key growth markets.
          </motion.p>
          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: REVEAL_EASE }}
          >
            <motion.a
              className="btn btn-gold"
              href="#properties"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING_HOVER}
            >
              Explore Properties <span>↗</span>
            </motion.a>
            <motion.a
              className="btn btn-outline-light"
              href="#contact"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING_HOVER}
            >
              Connect with our experts
            </motion.a>
          </motion.div>
          <motion.div
            className="hero-foot"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.36 }}
          >
            <span>01 / 05</span>
            <span className="hero-line" />
            <span>PROPERTY. PERSPECTIVE. POSSIBILITIES.</span>
          </motion.div>
        </div>
        <div className="hero-note">
          <strong>HOMES ELEVEN</strong>
          <span>Real estate, considered.</span>
        </div>
      </section>

      <section className="trust-strip">
        <FadeUp className="container trust-grid" distance={14}>
          <div>
            <strong>{LOCATIONS.length}</strong>
            <span>Focus markets</span>
          </div>
          <div>
            <strong>{PROPERTY_CATEGORIES.length}</strong>
            <span>Property categories</span>
          </div>
          <div>
            <strong>360°</strong>
            <span>Client-focused guidance</span>
          </div>
          <div className="trust-message">
            The right move starts
            <br />
            <b>with the right guidance.</b>
          </div>
        </FadeUp>
      </section>

      <section className="section intro-section" id="about">
        <div className="container two-col">
          <FadeUp>
            <div className="eyebrow">
              <i /> ABOUT HOMES ELEVEN
            </div>
            <h2>
              Building trust.
              <br />
              <em>Creating opportunities.</em>
            </h2>
          </FadeUp>
          <FadeUp className="intro-copy" delay={0.1}>
            <p className="lead">
              A property decision is more than a transaction. It is a step
              towards a home, a business goal or a long-term investment.
            </p>
            <p>
              Homes Eleven is a real estate advisory and property investment
              consultancy helping individuals, families, investors and
              businesses explore suitable property opportunities. We simplify
              the search with relevant options, location insights and
              professional assistance.
            </p>
            <a className="text-link" href="#services">
              Discover how we help <span>→</span>
            </a>
          </FadeUp>
        </div>
      </section>

      <section className="section properties-section" id="properties">
        <div className="container">
          <FadeUp className="section-heading">
            <div>
              <div className="eyebrow">
                <i /> EXPLORE OUR PORTFOLIO
              </div>
              <h2>
                Find your place
                <br />
                <em>in the possibilities.</em>
              </h2>
            </div>
            <p>
              Explore property categories suited to different requirements,
              locations and investment objectives.
            </p>
          </FadeUp>

          <div className="property-grid">
            {PROPERTY_CATEGORIES.map((category, index) => (
              <FadeUp
                key={category.id}
                className={category.spanClass}
                delay={Math.min(index * 0.05, 0.25)}
                distance={18}
              >
                <motion.article
                  className="property-card"
                  data-cursor="zoom"
                  data-cursor-label="VIEW"
                  initial="rest"
                  whileHover="hover"
                  variants={{
                    rest: { y: 0 },
                    hover: { y: -4 },
                  }}
                  transition={SPRING_HOVER}
                >
                  <Link
                    to={`/category/${category.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="property-card-link"
                    data-cursor="zoom"
                    data-cursor-label="VIEW"
                    aria-label={`View ${category.title} listings`}
                  >
                    <div className="property-art">
                      {category.image ? (
                        <motion.img
                          src={category.image}
                          alt={category.title}
                          className="property-art-img"
                          loading="lazy"
                          variants={{
                            rest: { scale: 1 },
                            hover: { scale: 1.05 },
                          }}
                          transition={{ duration: 0.45, ease: REVEAL_EASE }}
                        />
                      ) : (
                        <motion.div
                          className={`property-art-zoom ${category.artClass}`}
                          variants={{
                            rest: { scale: 1 },
                            hover: { scale: 1.05 },
                          }}
                          transition={{ duration: 0.45, ease: REVEAL_EASE }}
                        >
                          <span className="art-shape" />
                        </motion.div>
                      )}
                      <span className="property-art-overlay" aria-hidden="true" />
                      <span className="art-label">{category.label}</span>
                      {category.id === 'authority-plots' ? (
                        <span className="art-click-hint">
                          Click here <span>→</span>
                        </span>
                      ) : null}
                    </div>
                    <div className="property-info">
                      <div>
                        <h3>{category.title}</h3>
                        <p>{category.description}</p>
                        {category.id !== 'authority-plots' ? (
                          <span className="property-click-hint">
                            Click here <span>→</span>
                          </span>
                        ) : null}
                      </div>
                      <motion.span
                        className="round-arrow"
                        aria-hidden="true"
                        whileHover={{ scale: 1.08 }}
                        transition={SPRING_HOVER}
                      >
                        ↗
                      </motion.span>
                    </div>
                  </Link>
                </motion.article>
              </FadeUp>
            ))}

            <FadeUp
              className={CONSTRUCTION_SERVICE_CARD.spanClass}
              delay={0.25}
              distance={18}
            >
              <motion.article
                className="property-card"
                data-cursor="zoom"
                data-cursor-label="ENQUIRE"
                initial="rest"
                whileHover="hover"
                variants={{
                  rest: { y: 0 },
                  hover: { y: -4 },
                }}
                transition={SPRING_HOVER}
              >
                <Link
                  to={CONSTRUCTION_SERVICE_CARD.to}
                  className="property-card-link"
                  data-cursor="zoom"
                  data-cursor-label="ENQUIRE"
                  aria-label="Request a quote for Construction and Interiors"
                >
                  <div className="property-art">
                    <motion.img
                      src={CONSTRUCTION_SERVICE_CARD.image}
                      alt={CONSTRUCTION_SERVICE_CARD.title}
                      className="property-art-img"
                      loading="lazy"
                      variants={{
                        rest: { scale: 1 },
                        hover: { scale: 1.05 },
                      }}
                      transition={{ duration: 0.45, ease: REVEAL_EASE }}
                    />
                    <span className="property-art-overlay" aria-hidden="true" />
                    <span className="art-label">
                      {CONSTRUCTION_SERVICE_CARD.label}
                    </span>
                    <span className="art-click-hint">
                      Click here <span>→</span>
                    </span>
                  </div>
                  <div className="property-info">
                    <div>
                      <h3>{CONSTRUCTION_SERVICE_CARD.title}</h3>
                      <p>{CONSTRUCTION_SERVICE_CARD.description}</p>
                    </div>
                    <motion.span
                      className="round-arrow"
                      aria-hidden="true"
                      whileHover={{ scale: 1.08 }}
                      transition={SPRING_HOVER}
                    >
                      ↗
                    </motion.span>
                  </div>
                </Link>
              </motion.article>
            </FadeUp>
          </div>

          <p className="fine-print">
            Property availability, title, approvals, transferability and
            applicable regulations should be independently verified before any
            transaction.
          </p>
        </div>
      </section>

      <section className="section featured-projects" id="featured-projects">
        <div className="container">
          <FadeUp className="section-heading">
            <div>
              <div className="eyebrow">
                <i /> FEATURED OPPORTUNITIES
              </div>
              <h2>
                Explore our
                <br />
                <em>featured projects.</em>
              </h2>
            </div>
            <p>
              Discover projects introduced by Homes Eleven. Open any project to
              view its dedicated information page.
            </p>
          </FadeUp>

          {featuredLoading ? (
            <div className="api-state-box" role="status">
              Loading featured projects...
            </div>
          ) : featuredError ? (
            <div className="api-state-box is-error" role="alert">
              {featuredError}
            </div>
          ) : featuredProjects.length === 0 ? (
            <div className="api-state-box">
              No featured projects are currently published.
            </div>
          ) : (
            <div className="featured-project-grid">
              {featuredProjects.map((project, index) => {
                const cat = getCategoryBySlug(project.categorySlug);
                return (
                  <FadeUp key={project.slug} delay={index * 0.08}>
                    <motion.article
                      className="featured-project-card"
                      data-cursor="zoom"
                      data-cursor-label="VIEW"
                      initial="rest"
                      whileHover="hover"
                      variants={{
                        rest: { y: 0 },
                        hover: { y: -4 },
                      }}
                      transition={SPRING_HOVER}
                    >
                      <Link
                        className="project-cover"
                        to={`/projects/${project.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.name} project details`}
                      >
                        {project.coverImage ? (
                          <motion.div
                            className="project-cover-bg"
                            style={{
                              backgroundImage: `url("${project.coverImage}")`,
                            }}
                            variants={{
                              rest: { scale: 1 },
                              hover: { scale: 1.05 },
                            }}
                            transition={{ duration: 0.55, ease: REVEAL_EASE }}
                          />
                        ) : (
                          <motion.div
                            className={`property-art-zoom ${cat?.artClass || 'art-institutional'}`}
                            variants={{
                              rest: { scale: 1 },
                              hover: { scale: 1.05 },
                            }}
                            transition={{ duration: 0.55, ease: REVEAL_EASE }}
                          >
                            <span className="art-shape" />
                          </motion.div>
                        )}
                        <span
                          className="project-cover-overlay"
                          aria-hidden="true"
                        />
                        <span className="project-tag">{project.tag}</span>
                        <motion.span
                          className="project-open"
                          variants={{
                            rest: { scale: 1 },
                            hover: { scale: 1.08 },
                          }}
                          transition={SPRING_HOVER}
                        >
                          ↗
                        </motion.span>
                      </Link>
                      <div className="featured-project-copy">
                        <div>
                          <span className="project-location">
                            {project.shortLocation}
                          </span>
                          <h3>{project.name}</h3>
                          <p>{project.cardSummary}</p>
                        </div>
                        <Link
                          className="text-link"
                          to={`/projects/${project.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View project details <span>→</span>
                        </Link>
                      </div>
                    </motion.article>
                  </FadeUp>
                );
              })}
            </div>
          )}

          <div className="project-directory-link">
            <motion.div
              style={{ display: 'inline-block' }}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING_HOVER}
            >
              <Link className="btn btn-blue" to="/projects">
                View all projects <span>↗</span>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="location-section" id="locations">
        <div className="container location-layout">
          <FadeUp className="location-intro">
            <div className="eyebrow light">
              <i /> WHERE WE WORK
            </div>
            <h2>
              Local insight.
              <br />
              <em>Wider horizons.</em>
            </h2>
            <p>
              Our primary focus is the Noida region&apos;s property markets,
              alongside agricultural and farmhouse land opportunities in Hapur
              and Garh Mukteshwar.
            </p>
            <motion.a
              className="btn btn-gold"
              href="#contact"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING_HOVER}
            >
              Discuss a location <span>↗</span>
            </motion.a>
          </FadeUp>

          <div className="location-list">
            {LOCATIONS.map((loc, index) => (
              <FadeUp key={loc.slug} delay={index * 0.06} distance={16}>
                <motion.a
                  className="location-item"
                  href={loc.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="link"
                  data-cursor-label="MAP"
                  whileHover={{ x: 4 }}
                  transition={SPRING_HOVER}
                >
                  <span>{loc.number}</span>
                  <div>
                    <h3>{loc.name}</h3>
                    <p>{loc.description}</p>
                  </div>
                  <b>↗</b>
                </motion.a>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      <section className="section services-section" id="services">
        <div className="container">
          <FadeUp className="section-heading">
            <div>
              <div className="eyebrow">
                <i /> HOW WE SUPPORT YOU
              </div>
              <h2>
                Guidance at every
                <br />
                <em>step of the journey.</em>
              </h2>
            </div>
            <p>
              Real estate services designed to support buyers, sellers and
              property investors with their individual requirements.
            </p>
          </FadeUp>

          <div className="service-grid">
            {SERVICES.map((service, index) => (
              <FadeUp
                as="article"
                key={service.number}
                delay={Math.min(index * 0.05, 0.25)}
                distance={18}
              >
                <span>{service.number}</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      <section className="commitment">
        <FadeUp className="container commitment-inner">
          <div className="eyebrow light">
            <i /> THE HOMES ELEVEN APPROACH
          </div>
          <h2>
            Good decisions begin
            <br />
            with <em>clear conversations.</em>
          </h2>
          <p>
            Relevant options. Location understanding. Personalised assistance.
            A client-first approach built around informed decisions and
            long-term relationships.
          </p>
          <motion.a
            href="#contact"
            className="btn btn-light"
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING_HOVER}
          >
            Start a conversation <span>↗</span>
          </motion.a>
        </FadeUp>
      </section>

      <section className="section contact-section" id="contact">
        <div className="container contact-layout">
          <FadeUp>
            <div className="eyebrow">
              <i /> CONTACT HOMES ELEVEN
            </div>
            <h2>
              Let&apos;s find your
              <br />
              <em>next property.</em>
            </h2>
            <p className="contact-lead">
              Tell us what you&apos;re looking for. Our team will help you
              explore suitable options.
            </p>
            <div className="contact-details">
              <a href={SITE_CONTACT.phoneHref}>
                <span>CALL US</span>
                <strong>{SITE_CONTACT.phoneDisplay}</strong>
              </a>
              <a href={SITE_CONTACT.emailHref}>
                <span>EMAIL</span>
                <strong>{SITE_CONTACT.email}</strong>
              </a>
              <div>
                <span>OUR MARKETS</span>
                <strong>{SITE_CONTACT.marketsLine}</strong>
              </div>
            </div>
          </FadeUp>

          <FadeUp delay={0.1}>
            <EnquiryForm />
          </FadeUp>
        </div>
      </section>
    </PageTransition>
  );
}
