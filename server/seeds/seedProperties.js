import 'dotenv/config';
import { generateId, readCollection, writeCollection } from '../config/localDb.js';
import { PROJECTS } from '../../client/src/data/properties.js';

function mapLocationEnum(project) {
  const combined = `${project.shortLocation || ''} ${project.location || ''}`.toLowerCase();
  if (combined.includes('yamuna expressway')) return 'Yamuna Expressway';
  if (combined.includes('greater noida')) return 'Greater Noida';
  if (combined.includes('garh mukteshwar')) return 'Garh Mukteshwar';
  if (combined.includes('hapur')) return 'Hapur';
  return 'Noida';
}

function mapStatusEnum(status) {
  const normalized = (status || '').toLowerCase();
  if (normalized === 'sold') return 'Sold';
  if (normalized === 'reserved') return 'Reserved';
  if (normalized === 'draft') return 'Draft';
  return 'Available';
}

function extractReraId(facts = []) {
  const match = facts.find((fact) => fact.label?.toLowerCase() === 'rera');
  return match?.value || '';
}

function mapProjectToDocument(project, existingId = null) {
  const images = [];
  if (project.coverImage) {
    images.push({
      url: project.coverImage,
      publicId: '',
      alt: project.coverAlt || project.name,
    });
  }
  if (Array.isArray(project.gallery)) {
    project.gallery.forEach((item) => {
      if (item?.src || item?.url) {
        images.push({
          url: item.src || item.url,
          publicId: item.publicId || '',
          alt: item.alt || project.name,
        });
      }
    });
  }

  const now = new Date().toISOString();
  return {
    _id: existingId || generateId(),
    title: project.name,
    slug: project.slug.toLowerCase(),
    category: project.category,
    location: mapLocationEnum(project),
    sectorOrArea: project.location || '',
    size: project.sizeSummary || '',
    price: null,
    priceLabel: project.priceSummary || '',
    status: mapStatusEnum(project.status),
    isFeatured: Boolean(project.featured),
    summary: project.description || project.cardSummary || '',
    highlights: Array.isArray(project.highlights) ? project.highlights : [],
    images,
    googleMapUrl: project.mapUrl || '',
    googleMapEmbedUrl: '',
    reraId: extractReraId(project.facts),
    keyFacts: Array.isArray(project.facts) ? project.facts : [],
    allotmentDetails: project.allotmentDetails || null,
    farPotential: project.farPotential || null,
    pricingPlans: project.pricing || null,
    permissibleUses: Array.isArray(project.permissibleUses)
      ? project.permissibleUses
      : [],
    createdAt: now,
    updatedAt: now,
  };
}

export async function seedProperties({ onlyIfEmpty = false } = {}) {
  const existing = await readCollection('properties');
  if (onlyIfEmpty && existing.length > 0) {
    return { created: 0, updated: 0, total: existing.length };
  }

  let created = 0;
  let updated = 0;
  const next = [...existing];

  for (const project of PROJECTS) {
    const slug = project.slug.toLowerCase();
    const index = next.findIndex((item) => item.slug === slug);

    if (index === -1) {
      next.push(mapProjectToDocument(project));
      created += 1;
      console.log(`[seedProperties] Created: ${project.name} (${slug})`);
    } else {
      const prev = next[index];
      next[index] = {
        ...mapProjectToDocument(project, prev._id),
        createdAt: prev.createdAt || new Date().toISOString(),
      };
      updated += 1;
      console.log(`[seedProperties] Updated: ${project.name} (${slug})`);
    }
  }

  await writeCollection('properties', next);
  console.log(
    `[seedProperties] Done — ${created} created, ${updated} updated (${next.length} total).`
  );
  return { created, updated, total: next.length };
}

// Allow running directly via `npm run seed:properties`
const isDirectRun =
  process.argv[1] && process.argv[1].endsWith('seedProperties.js');
if (isDirectRun) {
  seedProperties().catch((error) => {
    console.error('[seedProperties] Failed:', error.message);
    process.exit(1);
  });
}
