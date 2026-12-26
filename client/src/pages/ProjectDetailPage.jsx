import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  SITE_CONTACT,
  buildWhatsAppUrl,
  getCategoryBySlug,
  getProjectBySlug,
} from '../data/properties.js';
import { fetchPropertyBySlug, isApiConfigured } from '../services/api.js';
import {
  FadeUp,
  PageTransition,
  REVEAL_EASE,
  SPRING_HOVER,
} from '../components/MotionPrimitives.jsx';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const [heroHovered, setHeroHovered] = useState(false);
  const [project, setProject] = useState(() =>
    isApiConfigured ? null : getProjectBySlug(slug)
  );
  const [loading, setLoading] = useState(isApiConfigured);
  const [error, setError] = useState('');
  const category = project ? getCategoryBySlug(project.categorySlug) : null;

  useEffect(() => {
    if (!isApiConfigured) {
      setProject(getProjectBySlug(slug));
      setLoading(false);
      setError('');
      return undefined;
    }

    let active = true;
    setLoading(true);
    setError('');

    fetchPropertyBySlug(slug)
      .then((data) => {
        if (!active) return;
        setProject(data);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404) {
          setProject(null);
        } else {
          setError(err.message || 'Unable to load project details.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    const metaDesc = document.querySelector('meta[name="description"]');

    if (loading) return;

    if (!project) {
      document.title = 'Project Not Found | Homes Eleven';
      if (metaDesc) {
        metaDesc.setAttribute(
          'content',
          'Return to the Homes Eleven project directory to explore available real estate opportunities.'
        );
      }
      return;
    }

    document.title = `${project.name} | Homes Eleven`;
    if (metaDesc) {
      metaDesc.setAttribute('content', project.description);
    }
  }, [project, loading]);

  if (loading) {
    return (
      <PageTransition>
        <section className="section">
          <div className="container">
            <div className="api-state-box" role="status">
              Loading project details...
            </div>
          </div>
        </section>
      </PageTransition>
    );
  }

  if (error) {
    return (
      <PageTransition>
        <section className="section">
          <div className="container">
            <div className="api-state-box is-error" role="alert">
              <p>{error}</p>
              <Link className="btn btn-blue" to="/projects">
                View all projects
              </Link>
            </div>
          </div>
        </section>
      </PageTransition>
    );
  }

  if (!project) {
    return (
      <PageTransition>
        <section className="section">
          <div className="container">
            <h1>Project not found</h1>
            <p>Please return to the project directory.</p>
            <Link className="btn btn-blue" to="/projects">
              View all projects
            </Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  const enquiryMessage = `Hello Homes Eleven, I am interested in ${project.name} (${project.location}). Please share the latest verified project details and availability.`;
  const waHref = buildWhatsAppUrl(enquiryMessage);
  const mapHref =
    project.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      project.mapQuery || project.location
    )}`;

  return (
    <PageTransition>
      <section
        className="project-detail-hero"
        onMouseEnter={() => setHeroHovered(true)}
        onMouseLeave={() => setHeroHovered(false)}
      >
        <div className="project-detail-image" aria-hidden="true">
          {project.coverImage ? (
            <motion.div
              className="project-detail-image-bg"
              style={{ backgroundImage: `url("${project.coverImage}")` }}
              animate={{ scale: heroHovered ? 1.035 : 1 }}
              transition={{ duration: 0.9, ease: REVEAL_EASE }}
            />
          ) : (
            <motion.div
              className={`property-art-zoom ${category?.artClass || 'art-institutional'}`}
              animate={{ scale: heroHovered ? 1.035 : 1 }}
              transition={{ duration: 0.9, ease: REVEAL_EASE }}
            >
              <span className="art-shape" />
            </motion.div>
          )}
        </div>
        <div className="container project-detail-heading">
          <div className="detail-back-links">
            {category ? (
              <Link className="back-link" to={`/category/${category.slug}`}>
                ← {category.title}
              </Link>
            ) : null}
            <Link className="back-link" to="/projects">
              ← All projects
            </Link>
          </div>
          <motion.div
            className="eyebrow light"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: REVEAL_EASE }}
          >
            <i /> {project.category ? project.category.toUpperCase() : 'HOMES ELEVEN PROJECT SPOTLIGHT'}
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: REVEAL_EASE }}
          >
            {project.name}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: REVEAL_EASE }}
          >
            {project.location}
          </motion.p>
          <motion.a
            className="btn btn-gold"
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING_HOVER}
          >
            Enquire about this project <span>↗</span>
          </motion.a>
        </div>
      </section>

      <section className="section project-detail-section">
        <div className="container project-detail-layout">
          <div className="project-main-info">
            <FadeUp>
              <div className="eyebrow">
                <i /> PROJECT OVERVIEW
              </div>
              <h2>
                Get to know
                <br />
                <em>the project.</em>
              </h2>
              <p>{project.description}</p>
            </FadeUp>

            {project.facts?.length ? (
              <FadeUp className="project-info-grid" delay={0.08}>
                {project.facts.map((fact) => (
                  <div className="project-fact" key={fact.label}>
                    <span>{fact.label}</span>
                    <strong>{fact.value}</strong>
                  </div>
                ))}
              </FadeUp>
            ) : null}

            {project.highlights?.length ? (
              <FadeUp className="project-content-block">
                <h3>Key specifications &amp; highlights</h3>
                <ul className="detail-highlights">
                  {project.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </FadeUp>
            ) : null}

            {project.farPotential ? (
              <section
                className="sephyra-pricing"
                aria-labelledby="project-far-title"
              >
                <FadeUp>
                  <div className="eyebrow">
                    <i /> DEVELOPMENT POTENTIAL
                  </div>
                  <h2 id="project-far-title">
                    FAR &amp; <em>expansion potential.</em>
                  </h2>
                  {project.farPotential.intro ? (
                    <p className="pricing-intro">
                      {project.farPotential.intro}
                    </p>
                  ) : null}
                  <div className="payment-plan-block">
                    <div
                      className="table-scroll"
                      role="region"
                      aria-label={project.farPotential.title}
                      tabIndex={0}
                    >
                      <table>
                        <thead>
                          <tr>
                            {project.farPotential.columns.map((col) => (
                              <th scope="col" key={col}>
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {project.farPotential.rows.map((row, rowIndex) => (
                            <tr key={`far-row-${rowIndex}`}>
                              {row.map((cell, cellIndex) => (
                                <td key={`far-${rowIndex}-${cellIndex}`}>
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  {project.farPotential.note ? (
                    <p className="pricing-disclaimer">
                      {project.farPotential.note}
                    </p>
                  ) : null}
                </FadeUp>
              </section>
            ) : null}

            {project.allotmentDetails?.items?.length ? (
              <FadeUp className="project-content-block">
                <h3>{project.allotmentDetails.title || 'Allotment extract'}</h3>
                <div className="project-info-grid">
                  {project.allotmentDetails.items.map((item) => (
                    <div className="project-fact" key={item.label}>
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
                {project.allotmentDetails.note ? (
                  <p className="allotment-note">
                    {project.allotmentDetails.note}
                  </p>
                ) : null}
              </FadeUp>
            ) : null}

            {project.permissibleUses?.length ? (
              <FadeUp className="project-content-block">
                <h3>Permissible institutional uses</h3>
                <div className="uses-chips">
                  {project.permissibleUses.map((use) => (
                    <span className="use-chip" key={use}>
                      {use}
                    </span>
                  ))}
                </div>
              </FadeUp>
            ) : null}

            {project.pricing ? (
              <section
                className="sephyra-pricing"
                aria-labelledby="project-pricing-title"
              >
                <FadeUp>
                  <div className="eyebrow">
                    <i /> PRICE &amp; PAYMENT DETAILS
                  </div>
                  <h2 id="project-pricing-title">
                    Pricing &amp; <em>payment plans.</em>
                  </h2>
                  <p className="pricing-intro">{project.pricing.intro}</p>

                  <div className="price-highlight">
                    <span>{project.pricing.bspLabel}</span>
                    <strong>
                      {project.pricing.bspValue}{' '}
                      <small>{project.pricing.bspUnit}</small>
                    </strong>
                  </div>

                  {project.pricing.unitPrices?.length ? (
                    <div className="unit-price-grid">
                      {project.pricing.unitPrices.map((unit) => (
                        <article key={unit.type}>
                          <span>{unit.type}</span>
                          <strong>{unit.size}</strong>
                          <b>{unit.price}</b>
                          <small>{unit.note}</small>
                        </article>
                      ))}
                    </div>
                  ) : null}

                  {project.pricing.note ? (
                    <p className="pricing-note">{project.pricing.note}</p>
                  ) : null}
                </FadeUp>

                {project.pricing.tables?.map((table) => (
                  <FadeUp
                    className="payment-plan-block"
                    key={table.title}
                    distance={18}
                  >
                    <h3>{table.title}</h3>
                    <div
                      className="table-scroll"
                      role="region"
                      aria-label={table.title}
                      tabIndex={0}
                    >
                      <table>
                        <thead>
                          <tr>
                            {table.columns.map((col) => (
                              <th scope="col" key={col}>
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {table.rows.map((row, rowIndex) => (
                            <tr key={`${table.title}-${rowIndex}`}>
                              {row.map((cell, cellIndex) => (
                                <td key={`${table.title}-${rowIndex}-${cellIndex}`}>
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </FadeUp>
                ))}

                {project.pricing.disclaimer ? (
                  <p className="pricing-disclaimer">
                    {project.pricing.disclaimer}
                  </p>
                ) : null}
              </section>
            ) : null}

            <FadeUp className="project-content-block">
              <h3>Location overview</h3>
              <p>{project.locationDescription}</p>
              <a
                className="text-link"
                href={mapHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                Explore the area on Google Maps <span>↗</span>
              </a>
            </FadeUp>

            {project.gallery?.length ? (
              <FadeUp className="project-content-block">
                <h3>Photos &amp; project gallery</h3>
                <div className="gallery-grid">
                  {project.gallery.map((item) => (
                    <figure
                      className="gallery-item"
                      key={item.src}
                      data-cursor="zoom"
                      data-cursor-label="ZOOM"
                    >
                      <motion.img
                        src={item.src}
                        alt={item.alt || project.name}
                        loading="lazy"
                        whileHover={{ scale: 1.04 }}
                        transition={{ duration: 0.45, ease: REVEAL_EASE }}
                      />
                      {item.caption ? (
                        <figcaption>{item.caption}</figcaption>
                      ) : null}
                    </figure>
                  ))}
                </div>
              </FadeUp>
            ) : null}
          </div>

          <FadeUp as="aside" className="project-enquiry-card" delay={0.1}>
            <span className="project-location">
              INTERESTED IN THIS PROJECT?
            </span>
            <h3>
              Let&apos;s discuss
              <br />
              your requirements.
            </h3>
            <p>
              Speak with Homes Eleven for current details, availability and a
              guided discussion.
            </p>
            <motion.a
              className="btn btn-blue"
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING_HOVER}
            >
              Enquire on WhatsApp <span>↗</span>
            </motion.a>
            <a className="project-call" href={SITE_CONTACT.phoneHref}>
              Call {SITE_CONTACT.phoneDisplay}
            </a>
            <small>
              Project information, prices, availability, approvals and terms
              must be confirmed directly before any transaction.
            </small>
          </FadeUp>
        </div>
      </section>
    </PageTransition>
  );
}
