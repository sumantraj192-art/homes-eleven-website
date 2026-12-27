import { Property, PROPERTY_CATEGORIES } from '../models/Property.js';
import { Enquiry, ENQUIRY_STATUSES } from '../models/Enquiry.js';

export async function getAdminStats(req, res, next) {
  try {
    const [
      propertyStatusAgg,
      categoryAgg,
      featuredCount,
      enquiryStatusAgg,
      recentEnquiries,
    ] = await Promise.all([
      Property.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Property.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      Property.countDocuments({ isFeatured: true }),
      Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Enquiry.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .select('name phone propertyCategory preferredLocation budget status createdAt'),
    ]);

    const propertyByStatus = {
      Available: 0,
      Reserved: 0,
      Sold: 0,
      Draft: 0,
    };
    let totalProperties = 0;
    for (const row of propertyStatusAgg) {
      if (row._id && row._id in propertyByStatus) {
        propertyByStatus[row._id] = row.count;
      }
      totalProperties += row.count;
    }

    const categoryMap = new Map(categoryAgg.map((r) => [r._id, r.count]));
    const categoryCounts = PROPERTY_CATEGORIES.map((category) => ({
      category,
      count: categoryMap.get(category) || 0,
    }));

    const enquiryByStatus = ENQUIRY_STATUSES.reduce((acc, s) => {
      acc[s] = 0;
      return acc;
    }, {});
    let totalEnquiries = 0;
    for (const row of enquiryStatusAgg) {
      if (row._id && row._id in enquiryByStatus) {
        enquiryByStatus[row._id] = row.count;
      }
      totalEnquiries += row.count;
    }

    return res.status(200).json({
      properties: {
        total: totalProperties,
        featured: featuredCount,
        byStatus: propertyByStatus,
        byCategory: categoryCounts,
      },
      enquiries: {
        total: totalEnquiries,
        newCount: enquiryByStatus.New || 0,
        byStatus: enquiryByStatus,
        recent: recentEnquiries,
      },
    });
  } catch (error) {
    return next(error);
  }
}
