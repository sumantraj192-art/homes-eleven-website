// Central data module for Homes Eleven.
// Designed so swapping these static arrays for Node/MongoDB API responses later is seamless.

export const SITE_CONTACT = {
  brandName: 'Homes Eleven',
  phoneDisplay: '+91 87663 21346',
  phoneHref: 'tel:+918766321346',
  whatsappNumber: '918766321346',
  email: 'Homeseleven07@gmail.com',
  emailHref: 'mailto:Homeseleven07@gmail.com',
  websiteDisplay: 'homeseleven.in',
  websiteHref: 'https://homeseleven.in',
  defaultWhatsappMessage:
    'Hello Homes Eleven, I would like to know more about your property opportunities.',
  marketsLine:
    'Noida · Greater Noida · Yamuna Expressway · Hapur · Garh Mukteshwar',
};

export const HERO_MEDIA = {
  homeImage:
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2000&q=85',
  projectsImage:
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80',
};

export const PROPERTY_CATEGORIES = [
  {
    id: 'authority-plots',
    slug: 'authority-plots',
    label: 'LAND',
    title: 'Authority Plots',
    description:
      'Residential and other authority-allotted plots in Noida, Greater Noida and Yamuna Expressway.',
    artClass: 'art-authority',
    image: '/categories/authority-plots.jpg',
    spanClass: 'card-large',
  },
  {
    id: 'kisan-quota-plots',
    slug: 'kisan-quota-plots',
    label: 'LAND',
    title: 'Kisan Quota Plots',
    description:
      'Opportunities under farmer compensation schemes, subject to applicable transfer and authority regulations.',
    artClass: 'art-kisan',
    image: '/categories/kisan-quota-plots.jpg',
    spanClass: '',
  },
  {
    id: 'residential-plots',
    slug: 'residential-plots',
    label: 'LAND',
    title: 'Residential Plots',
    description:
      'Land options for building a home or exploring property investment opportunities.',
    artClass: 'art-residential',
    image: '/categories/residential-plots.jpg',
    spanClass: '',
  },
  {
    id: 'residential-apartments',
    slug: 'residential-apartments',
    label: 'HOMES',
    title: 'Residential Apartments',
    description:
      'Flats, apartments and residential projects across various budgets and locations.',
    artClass: 'art-apartment',
    image: '/categories/residential-apartments.jpg',
    spanClass: '',
  },
  {
    id: 'industrial-plots',
    slug: 'industrial-plots',
    label: 'BUSINESS',
    title: 'Industrial Plots',
    description:
      'Land opportunities for manufacturing, warehousing, logistics and business expansion.',
    artClass: 'art-industrial',
    image: '/categories/industrial-plots.jpg',
    spanClass: '',
  },
  {
    id: 'agricultural-land',
    slug: 'agricultural-land',
    label: 'LAND',
    title: 'Agricultural Land',
    description:
      'Land opportunities for farming, ownership and suitable long-term investment purposes.',
    artClass: 'art-agri',
    image: '/categories/agricultural-land.jpg',
    spanClass: '',
  },
  {
    id: 'farmhouse-land',
    slug: 'farmhouse-land',
    label: 'LIFESTYLE LAND',
    title: 'Farmhouse Land',
    description:
      'Agricultural and farmhouse land opportunities around Garh Mukteshwar and Hapur.',
    artClass: 'art-farmhouse',
    image: '/categories/farmhouse-land.jpg',
    spanClass: '',
  },
  {
    id: 'institutional-plots',
    slug: 'institutional-plots',
    label: 'INSTITUTIONAL',
    title: 'Institutional Plots',
    description:
      'Authority-allotted institutional land and buildings for schools, hostels, vocational institutes and coaching centres.',
    artClass: 'art-institutional',
    image: '/categories/institutional-plots.jpg',
    spanClass: '',
  },
];

export const ENQUIRY_INTEREST_OPTIONS = [
  ...PROPERTY_CATEGORIES.map((category) => category.title),
  'Construction & Interiors',
  'Property Selling Assistance',
  'Investment Consultancy',
];

export const CONSTRUCTION_SERVICE_CARD = {
  id: 'construction-interiors',
  label: 'SERVICES',
  title: 'Construction & Interiors',
  description:
    'End-to-end residential and commercial construction, turnkey interiors, renovation, and architectural execution.',
  image: '/categories/construction-interiors.jpg',
  artClass: 'art-institutional',
  spanClass: 'card-full',
  to: '/#contact',
};

export const LOCATIONS = [
  {
    number: '01',
    slug: 'noida',
    name: 'Noida',
    description:
      'Residential and authority plots, apartments, and selected commercial and industrial opportunities.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Noida%2C+Uttar+Pradesh',
  },
  {
    number: '02',
    slug: 'greater-noida',
    name: 'Greater Noida',
    description:
      'Authority plots, residential townships, apartments, industrial properties and investments.',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Greater+Noida%2C+Uttar+Pradesh',
  },
  {
    number: '03',
    slug: 'yamuna-expressway',
    name: 'Yamuna Expressway',
    description:
      'Emerging residential, industrial and authority-allotted land opportunities.',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Yamuna+Expressway%2C+Uttar+Pradesh',
  },
  {
    number: '04',
    slug: 'hapur',
    name: 'Hapur',
    description:
      'Agricultural land, farmhouse land and suitable countryside property opportunities.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Hapur%2C+Uttar+Pradesh',
  },
  {
    number: '05',
    slug: 'garh-mukteshwar',
    name: 'Garh Mukteshwar',
    description:
      'Agricultural and farmhouse land opportunities near the Ganga corridor and scenic rural belts.',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Garh+Mukteshwar%2C+Uttar+Pradesh',
  },
];

export const SERVICES = [
  {
    number: '01',
    title: 'Property Buying Assistance',
    description:
      'Identify suitable properties based on your budget, location preferences and investment objectives.',
  },
  {
    number: '02',
    title: 'Property Selling Assistance',
    description:
      'Connect property owners with prospective buyers and support the selling process.',
  },
  {
    number: '03',
    title: 'Investment Consultancy',
    description:
      'Explore property options and relevant market information to evaluate opportunities.',
  },
  {
    number: '04',
    title: 'Authority Property Assistance',
    description:
      'Guidance on identifying and evaluating allotted properties, documentation and transfer requirements.',
  },
  {
    number: '05',
    title: 'Industrial & Commercial Land',
    description:
      'Explore suitable land opportunities for industrial and commercial purposes.',
  },
  {
    number: '06',
    title: 'Agricultural & Farmhouse Land',
    description:
      'Explore agricultural and farmhouse land opportunities in Hapur and Garh Mukteshwar.',
  },
];

// Add each new verified project as an entry in this array.
// Every detail page section (cover, facts, highlights, allotment, FAR, pricing, map, gallery) renders dynamically per project.
export const PROJECTS = [
  {
    slug: 'the-sephyra',
    name: 'The Sephyra',
    tag: 'FEATURED PROJECT',
    featured: true,
    category: 'Residential Apartments',
    categorySlug: 'residential-apartments',
    shortLocation: 'YAMUNA EXPRESSWAY',
    location: 'Sector 25, Yamuna Expressway, Greater Noida',
    sizeSummary: '1,200 – 2,680 sq. ft.',
    priceSummary: '₹12,999 / sq. ft. (BSP)',
    cardSummary:
      'Explore the project overview, location information and enquiry details.',
    directorySummary:
      'Open the dedicated project page for the overview, location context and enquiry options.',
    description:
      'The Sephyra by Imperia Structures Ltd. is a residential development at JP Sports City, Yamuna Expressway, Greater Noida. Explore the project overview, apartment configurations and payment-plan information below. Confirm current details with the sales team before making a decision.',
    locationDescription:
      'Plot No. GH A-4, Sector 25, SDZ, JP Sports City, Yamuna Expressway, Greater Noida, Uttar Pradesh.',
    mapQuery:
      'Plot No. GH A-4, Sector 25, SDZ, JP Sports City, Yamuna Expressway, Greater Noida, Uttar Pradesh',
    mapUrl: 'https://maps.app.goo.gl/eymTMzQsByoKK9Vv6',
    coverImage:
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85',
    coverAlt: 'Architectural view representing The Sephyra residential development',
    status: 'available',
    facts: [
      { label: 'Developer', value: 'Imperia Structures Ltd.' },
      { label: 'Project area', value: '4.7 acres' },
      { label: 'Towers / units', value: '6 towers / 552 units' },
      { label: 'Configurations', value: '2 BHK · 4 BHK + Servant Room' },
      { label: 'BSP', value: '₹12,999 per sq. ft.' },
      { label: 'RERA', value: 'UPRERAPRJ761382/10/2025' },
      { label: 'Availability', value: 'Confirm with our team' },
    ],
    pricing: {
      intro:
        'The following figures are taken from the payment plan document valid from 14 May 2026. Please confirm current prices, availability and terms with our sales team before booking.',
      bspLabel: 'Basic Sale Price (BSP)',
      bspValue: '₹12,999',
      bspUnit: '/ sq. ft.',
      unitPrices: [
        {
          type: '2 BHK',
          size: '1,200 sq. ft.',
          price: 'Approx. ₹1,55,98,800',
          note: 'Estimated basic sale price',
        },
        {
          type: '4 BHK + Servant Room',
          size: '2,680 sq. ft.',
          price: 'Approx. ₹3,48,37,320',
          note: 'Estimated basic sale price',
        },
      ],
      note: 'Estimated basic sale prices are calculated using the stated BSP and unit sizes. They exclude parking, PLC, EDC/IDC, other additional charges, GST, stamp duty, registration and applicable government charges.',
      tables: [
        {
          title: 'Down Payment Plan',
          columns: ['Stage', 'Payment'],
          rows: [
            ['At the time of booking', '10% of BSP'],
            ['Within 45 days from booking', '90% of BSP'],
            [
              'At application of Occupation Certificate',
              'Car Parking + EDC/IDC + PLC + ESSC + IFMS + Lease Rent + Club Membership + other applicable charges',
            ],
          ],
        },
        {
          title: 'Special Payment Plan',
          columns: ['Stage', 'Payment'],
          rows: [
            ['At the time of booking', '10% of BSP'],
            ['Within 45 days from booking', '40% of BSP'],
            ['On completion of super structure', '25% of BSP'],
            [
              'At application of Occupation Certificate',
              '25% of BSP + Car Parking + EDC/IDC + PLC + ESSC + IFMS + Lease Rent + Club Membership + other applicable charges',
            ],
          ],
        },
        {
          title: 'Construction Linked Payment Plan — 2 BHK',
          columns: ['Construction stage', 'Payment'],
          rows: [
            ['At the time of booking', '10% of BSP'],
            ['Within 45 days of booking', '10% of BSP'],
            ['Start of excavation', '10% of BSP'],
            ['Start of basement roof slab', '10% of BSP'],
            ['Start of 2nd floor roof slab', '10% of BSP'],
            ['Start of 5th floor roof slab', '10% of BSP'],
            ['Start of 8th floor roof slab', '5% of BSP + Car Parking'],
            ['Start of 11th floor roof slab', '5% of BSP + PLC'],
            ['Start of 14th floor roof slab', '5% of BSP + EDC/IDC'],
            ['Start of 17th floor roof slab', '5% of BSP + ESSC'],
            [
              'Start of 20th floor roof slab',
              '5% of BSP + Electric infrastructure and backup charges',
            ],
            ['Start of 23rd floor roof slab', '5% of BSP + EEC'],
            ['Completion of super structure of tower', '5% of BSP + FFC'],
            [
              'Offer of possession',
              '5% of BSP + IFMS + Lease Rent + Club Charges',
            ],
          ],
        },
        {
          title: 'Construction Linked Payment Plan — 4 BHK',
          columns: ['Construction stage', 'Payment'],
          rows: [
            ['At the time of booking', '10% of BSP'],
            ['Within 45 days of booking', '10% of BSP'],
            ['Start of excavation', '10% of BSP'],
            ['Start of basement roof slab', '10% of BSP'],
            ['Start of 2nd floor roof slab', '10% of BSP'],
            ['Start of 5th floor roof slab', '10% of BSP'],
            ['Start of 8th floor roof slab', '10% of BSP'],
            ['Start of 11th floor roof slab', '10% of BSP'],
            ['Start of 14th floor roof slab', '5% of BSP + Car Parking'],
            ['Start of 17th floor roof slab', '5% of BSP + PLC'],
            [
              'Completion of super structure of tower',
              '5% of BSP + EDC/IDC + ESSC + Electric infrastructure and backup charges + EEC + FFC',
            ],
            [
              'Offer of possession',
              '5% of BSP + IFMS + Lease Rent + Club Charges',
            ],
          ],
        },
        {
          title: 'Additional Charges',
          columns: ['Particular', 'Amount'],
          rows: [
            ['Car Parking', '₹4,00,000'],
            ['Club Membership', '₹1,50,000'],
            ['EDC/IDC', '₹125 per sq. ft.'],
            ['Lease Rent', '₹50 per sq. ft.'],
            ['IFMS', '₹50 per sq. ft.'],
            ['ESSC', '₹40 per sq. ft.'],
            ['Electric Power & Power Backup', '₹100 per sq. ft.'],
            ['Additional Electric Power & Power Backup', '₹25,000 per KVA'],
          ],
        },
        {
          title: 'Preferential Location Charges (PLC)',
          columns: ['Unit preference', 'Amount'],
          rows: [
            ['F1 Facing Units', '₹250 per sq. ft.'],
            ['Green Facing Units', '₹150 per sq. ft.'],
            ['Road Facing (2 BHK only)', '₹150 per sq. ft.'],
            ['Corner Units', '₹100 per sq. ft.'],
            ['Units on 1–11 Floors', '₹100 per sq. ft.'],
            ['Units on 12–17 Floors', '₹75 per sq. ft.'],
            ['Units on 18–25 Floors', '₹100 per sq. ft.'],
          ],
        },
      ],
      disclaimer:
        'GST will be applicable as per government norms. Stamp duty, registration, administration and government charges are additional as applicable. Terms and conditions apply. Figures are based on the payment plan dated 14 May 2026 and are subject to confirmation with the developer.',
    },
    // Add approved gallery items here as { src, alt, caption } when available.
    gallery: [],
  },
  {
    slug: 'knowledge-park-1-plot-39',
    name: 'Knowledge Park-1 Institutional Hostel Building (Plot No. 39)',
    tag: 'INSTITUTIONAL',
    featured: true,
    category: 'Institutional Plots',
    categorySlug: 'institutional-plots',
    shortLocation: 'GREATER NOIDA',
    location: 'Tugalpur, Greater Noida (Near Pari Chowk Metro Station)',
    sizeSummary: '5,000.14 sq m (~55,000 sq ft covered)',
    priceSummary: '₹32 Lakh / month (stated rent)',
    cardSummary:
      'Stilt + 7-storey fully furnished 98-room institutional hostel building near Pari Chowk with major FAR expansion potential.',
    directorySummary:
      '5,000.14 sq m institutional plot with a 98-room hostel building, ₹32 Lakh/month stated rent, and substantial unused FAR.',
    description:
      'A fully furnished Stilt + 7-storey institutional hostel building situated on a 5,000.14 sq m plot at Plot No. 39, Knowledge Park-1, Tugalpur, Greater Noida—just ~500m from Pari Chowk Metro Station and ~300m from Ansal Plaza Mall. With 98 operational rooms, ₹32 Lakh/month stated rent, and significant unutilized FAR potential, the property suits institutional operators and long-term investors.',
    locationDescription:
      'Plot No. 39, Knowledge Park-1, Tugalpur, Greater Noida, Uttar Pradesh. Located on a 24m-wide road, South-East facing, approximately 500m from Pari Chowk Metro Station and 300m from Ansal Plaza Mall.',
    mapQuery:
      'Knowledge Park 1, Tugalpur, Near Pari Chowk Metro Station, Greater Noida, Uttar Pradesh',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Knowledge+Park+1+Pari+Chowk+Greater+Noida+Uttar+Pradesh',
    coverImage: '',
    coverAlt:
      'Knowledge Park-1 Institutional Hostel Building (Plot No. 39), Greater Noida',
    status: 'available',
    facts: [
      { label: 'Plot Area', value: '5,000.14 sq m' },
      { label: 'Covered Area', value: '~55,000 sq ft' },
      { label: 'Rooms / Occupancy', value: '98 rooms (84 triple + 14 double)' },
      { label: 'Stated Rent', value: '₹32 Lakh / month' },
      { label: 'Road & Facing', value: '24m-wide road · South-East facing' },
      { label: 'Proximity', value: '~500m Pari Chowk · ~300m Ansal Plaza Mall' },
      { label: 'Building Structure', value: 'Stilt + 7-storey RCC building' },
      { label: 'Lease & Transfer', value: 'Rent paid till 2032 · Lease till 2095 · No loan' },
    ],
    highlights: [
      'Stilt + 7-storey RCC building with ~55,000 sq ft covered area on a 5,000.14 sq m plot.',
      '98 fully furnished rooms: 84 triple-occupancy + 14 double-occupancy rooms.',
      '2 HYBON 13-passenger lifts and building-wide fire sprinkler system.',
      'Quality fit-out: Kajaria tiles, Grohe fittings, Supreme CPVC piping, Hitachi split ACs, and Century Ply furniture.',
      '24m-wide road frontage, South-East facing, ~500m from Pari Chowk Metro Station and ~300m from Ansal Plaza Mall.',
      'Lease rent paid till 2032, lease tenure till 2095, society-transfer available, and no loan availed.',
    ],
    allotmentDetails: {
      title: 'Allotment extract',
      items: [
        { label: 'Unique ID', value: 'KNOWLEDGE PARK-01NULL39INSTL' },
        { label: 'Allotment ID', value: 'INS0326078' },
        { label: 'Allotment Date', value: '31/03/2005' },
        { label: 'Lease Date', value: '19-AUG-09' },
        { label: 'Status', value: 'Under Production' },
      ],
      note: 'Allotment and lease details are reproduced as provided and remain subject to independent verification against official GNIDA records before any transaction.',
    },
    farPotential: {
      title: 'FAR & development potential',
      intro:
        'Significant expansion capacity exists on the plot under revised and purchasable FAR norms, subject to applicable GNIDA approvals and policy.',
      columns: ['FAR Parameter', 'Value / Potential'],
      rows: [
        ['Base FAR (Previously Allotted)', '1.30'],
        ['FAR Currently Used', '0.35'],
        [
          'Revised Base FAR',
          '2.0 (460 additional rooms / ~₹1.50 Cr/month stated potential)',
        ],
        [
          'Purchasable FAR (Up to)',
          '5.0 (1,400 additional rooms / ~₹4.50 Cr/month stated potential)',
        ],
      ],
      note: 'All FAR limits, room counts, revenue projections, approvals and charges must be independently verified with GNIDA and qualified consultants prior to reliance.',
    },
    permissibleUses: [
      'School',
      'Vocational Institute',
      'Hostel',
      'Coaching Centre',
      'Other permissible institutional uses',
    ],
    gallery: [],
  },
];

export function getCategoryBySlug(slug) {
  return (
    PROPERTY_CATEGORIES.find(
      (category) => category.slug === slug || category.id === slug
    ) ?? null
  );
}

export function getProjectsByCategorySlug(slug) {
  return PROJECTS.filter((project) => project.categorySlug === slug);
}

export function getProjectBySlug(slug) {
  return PROJECTS.find((project) => project.slug === slug) ?? null;
}

export function getFeaturedProjects() {
  return PROJECTS.filter((project) => project.featured);
}

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${SITE_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
