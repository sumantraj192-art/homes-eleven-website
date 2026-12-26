import { generateId, readCollection, writeCollection } from '../config/localDb.js';
import { sendEnquiryAlert } from '../utils/sendEmail.js';

const COLLECTION = 'enquiries';
const ENQUIRY_STATUSES = ['New', 'Contacted', 'Qualified', 'Closed'];

export async function createEnquiry(req, res, next) {
  try {
    const name = String(req.body?.name || '').trim();
    const phone = String(req.body?.phone || '').trim();
    const propertyCategory = String(req.body?.propertyCategory || '').trim();

    if (name.length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters.' });
    }
    if (!/^\+?\d[\d\s\-()]{8,16}\d$/.test(phone)) {
      return res.status(400).json({ error: 'Please provide a valid phone number.' });
    }
    if (!propertyCategory) {
      return res.status(400).json({ error: 'Property category is required.' });
    }

    const now = new Date().toISOString();
    const enquiry = {
      _id: generateId(),
      name,
      phone,
      email: String(req.body?.email || '').trim().toLowerCase(),
      preferredLocation: String(req.body?.preferredLocation || '').trim(),
      propertyCategory,
      budget: String(req.body?.budget || '').trim(),
      message: String(req.body?.message || '').trim(),
      propertyId: req.body?.propertyId || null,
      status: 'New',
      createdAt: now,
      updatedAt: now,
    };

    const all = await readCollection(COLLECTION);
    all.unshift(enquiry);
    await writeCollection(COLLECTION, all);

    // Optional email alert — logs cleanly if EMAIL_APP_PASSWORD is empty
    sendEnquiryAlert(enquiry)
      .then((sent) => {
        if (!sent) {
          console.log(
            `[enquiry] Saved lead: ${enquiry.name} | ${enquiry.phone} | ${enquiry.propertyCategory} | ${enquiry.preferredLocation || 'Any location'} | ${enquiry.budget || 'No budget'}`
          );
        }
      })
      .catch((error) => {
        console.error('[mail] Failed to send enquiry alert:', error.message);
      });

    return res.status(201).json({
      enquiry,
      message: 'Enquiry submitted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}

export async function getEnquiries(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;
    const search = String(req.query.search || req.query.q || '').trim().toLowerCase();

    const all = await readCollection(COLLECTION);
    const filtered = all
      .filter((item) => {
        if (req.query.status && item.status !== req.query.status) return false;
        if (search) {
          const haystack = [
            item.name,
            item.phone,
            item.email,
            item.propertyCategory,
            item.preferredLocation,
            item.message,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(search)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const total = filtered.length;
    const items = filtered.slice(skip, skip + limit);

    return res.status(200).json({
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateEnquiry(req, res, next) {
  try {
    const { id } = req.params;
    const status = String(req.body?.status || '').trim();

    if (!ENQUIRY_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Allowed values: ${ENQUIRY_STATUSES.join(', ')}.`,
      });
    }

    const all = await readCollection(COLLECTION);
    const index = all.findIndex((item) => item._id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Enquiry not found.' });
    }

    all[index] = {
      ...all[index],
      status,
      updatedAt: new Date().toISOString(),
    };
    await writeCollection(COLLECTION, all);

    return res.status(200).json({ enquiry: all[index] });
  } catch (error) {
    return next(error);
  }
}

export async function deleteEnquiry(req, res, next) {
  try {
    const { id } = req.params;
    const all = await readCollection(COLLECTION);
    const index = all.findIndex((item) => item._id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Enquiry not found.' });
    }

    const [removed] = all.splice(index, 1);
    await writeCollection(COLLECTION, all);

    return res.status(200).json({ deleted: true, id: removed._id });
  } catch (error) {
    return next(error);
  }
}
