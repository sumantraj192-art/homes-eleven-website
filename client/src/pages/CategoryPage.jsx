import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HERO_MEDIA,
  buildWhatsAppUrl,
  getCategoryBySlug,
  getProjectsByCategorySlug,
} from '../data/properties.js';
import { fetchProperties, isApiConfigured } from '../services/api.js';
import {
  FadeUp,
  PageTransition,
  REVEAL_EASE,
  SPRING_HOVER,
} from '../components/MotionPrimitives.jsx';

export function CategoryPage() {
  const { categorySlug } = useParams();
  const [heroHovered, setHeroHovered] = useState(false);

  const category = getCategoryBySlug(categorySlug);
  const [listings, setListings] = useState(() =>
    !isApiConfigured && category ? getProjectsByCategorySlug(category.slug) : []
  );
  const [loading, setLoading] = useState(isApiConfigured && Boolean(category));
  const [error, setError] = useState('');

  useEffect(() => {
    const metaDesc = document.querySelector('meta[name="description"]');

    if (!category) {
      document.title = 'Category Not Found | Homes Eleven';
      if (metaDesc) {
        metaDesc.setAttribute(
          'content',
          'Return to Homes Eleven to explore all property categories and real estate opportunities.'
        );
      }
      setLoading(false);
      return;
    }

    document.title = `${category.title} | Homes Eleven`;
    if (metaDesc) {
      metaDesc.setAttribute('content', category.description);
    }

    if (!isApiConfigured) {
      setListings(getProjectsByCategorySlug(category.slug));
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError('');

    fetchProperties({ category: category.title, limit: 50 })
      .then((res) => {
        if (!active) return;
        setListings(res.items);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Unable to load category listings.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category]);

  if (!category) {
    return (
      <PageTransition>
        <section className="section">
          <div className="container">
            <h1>Category not found</h1>
            <p>Please return to the home page to browse all property categories.</p>
            <Link className="btn btn-blue" to="/#properties">
              Explore Categories <span>↗</span>
            </Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  const emptyWaUrl = buildWhatsAppUrl(
    `Hello Homes Eleven, I am looking for options under ${category.title}. Please share currently available verified properties.`
  );

  return (
    <PageTransition>
      <section
        className="inner-hero"
        onMouseEnter={() => setHeroHovered(true)}
        onMouseLeave={() => setHeroHovered(false)}
      >
        <motion.div
          className="inner-hero-bg"
          aria-hidden="true"
          style={{
            backgroundImage: `url("${category.image || HERO_MEDIA.projectsImage}")`,
          }}
          animate={{ scale: heroHovered ? 1.035 : 1 }}
          transition={{ duration: 0.9, ease: REVEAL_EASE }}
        />
        <span className="inner-hero-overlay" aria-hidden="true" />
        <div className="container">
          <Link className="back-link" to="/#properties">
            ← All categories
          </Link>
          <motion.div
            className="eyebrow light"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: REVEAL_EASE }}
          >
            <i /> {category.label}
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: REVEAL_EASE }}
          >
            {category.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: REVEAL_EASE }}
          >
            {category.description}
          </motion.p>
        </div>
      </section>

      <section className="section project-listing">
        <div className="container">
          <FadeUp className="project-listing-head">
            <div>
              <div className="eyebrow">
                <i /> CATEGORY LISTINGS
              </div>
              <h2>
                {loading ? (
            <div className="api-state-box" role="status">
              Loading {category.title.toLowerCase()}...
            </div>
          ) : error ? (
            <div className="api-state-box is-error" role="alert">
              <p>{error}</p>
              <a
                className="btn btn-gold"
                href={emptyWaUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Enquire on WhatsApp <span>↗</span>
              </a>
            </div>
          ) : listings.length > 0 ? (
                  <>
                    Available in
                    <br />
                    <em>{category.title}.</em>
                  </>
                ) : (
                  <>
                    Curated options
                    <br />
                    <em>on request.</em>
                  </>
                )}
              </h2>
            </div>
            <p>
              {listings.length > 0
                ? `Showing ${listings.length} ${
                    listings.length === 1 ? 'property' : 'properties'
                  } in ${category.title}. Confirm availability, pricing and approvals directly with our team.`
                : `Share your requirement with Homes Eleven and our advisory team will assist with verified ${category.title.toLowerCase()} opportunities.`}
            </p>
          </FadeUp>

          {loading ? (
            <div className="api-state-box" role="status">
              Loading {category.title.toLowerCase()}...
            </div>
          ) : error ? (
            <div className="api-state-box is-error" role="alert">
              <p>{error}</p>
              <a
                className="btn btn-gold"
                href={emptyWaUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Enquire on WhatsApp <span>↗</span>
              </a>
            </div>
          ) : listings.length > 0 ? (
            <div className="project-directory-grid">
              {listings.map((project, index) => (
                <FadeUp key={project.slug} delay={index * 0.08}>
                  <motion.article
                    className="directory-card"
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
                      to={`/projects/${project.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="directory-image"
                      aria-label={`View details for ${project.name}`}
                    >
                      {project.coverImage ? (
                        <motion.div
                          className="directory-image-bg"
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
                          className={`property-art-zoom ${category.artClass}`}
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

                    <div className="directory-copy">
                      <span className="project-location">
                        {project.shortLocation}
                      </span>
                      <h3>{project.name}</h3>
                      <p>{project.location}</p>

                      {project.sizeSummary || project.priceSummary ? (
                        <div className="category-card-meta">
                          {project.sizeSummary ? (
                            <div>
                              <span>Size</span>
                              <strong>{project.sizeSummary}</strong>
                            </div>
                          ) : null}
                          {project.priceSummary ? (
                            <div>
                              <span>Price / Rent</span>
                              <strong>{project.priceSummary}</strong>
                            </div>
                          ) : null}
                        </div>
                      ) : null}

                      <Link
                        className="text-link"
                        to={`/projects/${project.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Details <span>→</span>
                      </Link>
                    </div>
                  </motion.article>
                </FadeUp>
              ))}
            </div>
          ) : (
            <FadeUp className="category-empty-state">
              <div className="eyebrow">
                <i /> {category.title.toUpperCase()}
              </div>
              <h3>No listings published yet in this category.</h3>
              <p>
                We actively source {category.title.toLowerCase()} across Noida,
                Greater Noida, Yamuna Expressway, Hapur and Garh Mukteshwar.
                Reach out on WhatsApp for the latest available options.
              </p>
              <div className="category-empty-actions">
                <motion.a
                  className="btn btn-gold"
                  href={emptyWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING_HOVER}
                >
                  Enquire on WhatsApp <span>↗</span>
                </motion.a>
                <Link className="btn btn-blue" to="/projects">
                  View all projects <span>↗</span>
                </Link>
              </div>
            </FadeUp>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
