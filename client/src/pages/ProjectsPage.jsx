import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HERO_MEDIA, PROJECTS, getCategoryBySlug } from '../data/properties.js';
import { fetchProperties, isApiConfigured } from '../services/api.js';
import {
  FadeUp,
  PageTransition,
  REVEAL_EASE,
  SPRING_HOVER,
} from '../components/MotionPrimitives.jsx';

export function ProjectsPage() {
  const [heroHovered, setHeroHovered] = useState(false);
  const [projects, setProjects] = useState(() =>
    isApiConfigured ? [] : PROJECTS
  );
  const [loading, setLoading] = useState(isApiConfigured);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Our Projects | Homes Eleven';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Explore real estate projects and property opportunities presented by Homes Eleven.'
      );
    }
  }, []);

  useEffect(() => {
    if (!isApiConfigured) return undefined;
    let active = true;
    setLoading(true);
    setError('');

    fetchProperties({ limit: 50 })
      .then((res) => {
        if (!active) return;
        setProjects(res.items);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Unable to load projects.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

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
          style={{ backgroundImage: `url("${HERO_MEDIA.projectsImage}")` }}
          animate={{ scale: heroHovered ? 1.035 : 1 }}
          transition={{ duration: 0.9, ease: REVEAL_EASE }}
        />
        <span className="inner-hero-overlay" aria-hidden="true" />
        <div className="container">
          <motion.div
            className="eyebrow light"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: REVEAL_EASE }}
          >
            <i /> HOMES ELEVEN PORTFOLIO
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: REVEAL_EASE }}
          >
            Projects &amp;
            <br />
            <em>opportunities.</em>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: REVEAL_EASE }}
          >
            Explore the projects currently presented by Homes Eleven. Select a
            project to open its dedicated information page.
          </motion.p>
        </div>
      </section>

      <section className="section project-listing">
        <div className="container">
          <FadeUp className="project-listing-head">
            <div>
              <div className="eyebrow">
                <i /> PROJECT DIRECTORY
              </div>
              <h2>
                Discover what&apos;s
                <br />
                <em>on the horizon.</em>
              </h2>
            </div>
            <p>
              Project details, availability, pricing and applicable approvals
              should always be confirmed with the Homes Eleven team before
              making a decision.
            </p>
          </FadeUp>

          {loading ? (
            <div className="api-state-box" role="status">
              Loading projects...
            </div>
          ) : error ? (
            <div className="api-state-box is-error" role="alert">
              {error}
            </div>
          ) : projects.length === 0 ? (
            <div className="api-state-box">
              No projects are currently published.
            </div>
          ) : (
            <div className="project-directory-grid">
              {projects.map((project, index) => {
              const cat = getCategoryBySlug(project.categorySlug);
              return (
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
                      aria-label={`Open ${project.name} project details`}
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
                    <div className="directory-copy">
                      <span className="project-location">
                        {project.shortLocation}
                      </span>
                      <h3>{project.name}</h3>
                      <p>{project.directorySummary}</p>
                      <Link
                        className="text-link"
                        to={`/projects/${project.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Explore this project <span>→</span>
                      </Link>
                    </div>
                  </motion.article>
                </FadeUp>
              );
            })}
          </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
