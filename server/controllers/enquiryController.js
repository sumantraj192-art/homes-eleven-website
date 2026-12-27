import { Enquiry, ENQUIRY_STATUSES } from '../models/Enquiry.js';
import { sendEnquiryAlert } from '../utils/sendEmail.js';

function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function createEnquiry(req, res, next) {
  try {
    const payload = {
      name: String(req.body?.name || '').trim(),
      phone: String(req.body?.phone || '').trim(),
      email: String(req.body?.email || '').trim().toLowerCase(),
      preferredLocation: String(req.body?.preferredLocation || '').trim(),
      propertyCategory: String(req.body?.propertyCategory || '').trim(),
      budget: String(req.body?.budget || '').trim(),
      message: String(req.body?.message || '').trim(),
      propertyId: req.body?.propertyId || null,
    };

    const enquiry = await Enquiry.create(payload);

    // Fire email alert asynchronously so the saved lead always succeeds
    sendEnquiryAlert(enquiry)
      .then((sent) => {
        if (!sent) {
          console.log(
            `[enquiry] Saved lead: ${enquiry.name} | ${enquiry.phone} | ${enquiry.propertyCategory} | ${enquiry.preferredLocation || 'Any location'}`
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

    const filter = {};
    if (req.query.status) {
      filter.status = String(req.query.status);
    }

    const search = String(req.query.search || req.query.q || '').trim();
    if (search) {
      const safePattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { name: safePattern },
        { phone: safePattern },
        { email: safePattern },
        { propertyCategory: safePattern },
        { preferredLocation: safePattern },
      ];
    }

    const [items, total] = await Promise.all([
      Enquiry.find(filter)
        .populate('propertyId', 'title slug category location')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Enquiry.countDocuments(filter),
    ]);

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
    const updates = {};

    if (req.body?.status !== undefined) {
      const status = String(req.body.status).trim();
      if (!ENQUIRY_STATUSES.includes(status)) {
        return res.status(400).json({
          error: `Invalid status. Allowed values: ${ENQUIRY_STATUSES.join(', ')}.`,
        });
      }
      updates.status = status;
    }

    if (req.body?.notes !== undefined) {
      updates.notes = String(req.body.notes).trim().slice(0, 1000);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update.' });
    }

    const enquiry = await Enquiry.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!enquiry) {
      return res.status(404).json({ error: 'Enquiry not found.' });
    }

    return res.status(200).json({ enquiry });
  } catch (error) {
    return next(error);
  }
}

export async function deleteEnquiry(req, res, next) {
  try {
    const { id } = req.params;
    const enquiry = await Enquiry.findByIdAndDelete(id);

    if (!enquiry) {
      return res.status(404).json({ error: 'Enquiry not found.' });
    }

    return res.status(200).json({ deleted: true, id: enquiry._id });
  } catch (error) {
    return next(error);
  }
}
