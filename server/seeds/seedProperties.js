import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { Property } from '../models/Property.js';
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

function mapProjectToDocument(project) {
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

  return {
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
  };
}

async function seedProperties() {
  await connectDB();

  let created = 0;
  let updated = 0;

  for (const project of PROJECTS) {
    const doc = mapProjectToDocument(project);
    const existing = await Property.findOne({ slug: doc.slug }).select('_id');

    await Property.findOneAndUpdate(
      { slug: doc.slug },
      { $set: doc },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    if (existing) {
      updated += 1;
      console.log(`[seedProperties] Updated: ${doc.title} (${doc.slug})`);
    } else {
      created += 1;
      console.log(`[seedProperties] Created: ${doc.title} (${doc.slug})`);
    }
  }

  console.log(
    `[seedProperties] Done — ${created} created, ${updated} updated (${PROJECTS.length} total).`
  );
}

seedProperties()
  .catch((error) => {
    console.error('[seedProperties] Failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
