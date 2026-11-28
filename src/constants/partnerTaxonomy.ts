export interface PartnerCategoryMeta {
  id: string;
  label: string;
  icon: string;
  hint: string;
  defaultUnit: 'PER_EVENT' | 'PER_PLATE' | 'PER_DAY' | 'PER_HOUR';
}

export const PARTNER_CATEGORIES: PartnerCategoryMeta[] = [
  { id: 'VENUE', label: 'Venues, Banquets & Lawns', icon: '🏛️', hint: 'Marriage halls, open lawns, resorts & palaces', defaultUnit: 'PER_DAY' },
  { id: 'RESTAURANT', label: 'Restaurants, Cafes & Restros', icon: '🍽️', hint: 'Fine dining, rooftop lounges & party cabins', defaultUnit: 'PER_EVENT' },
  { id: 'CATERING', label: 'Catering & Royal Buffets', icon: '🍛', hint: 'Per-plate buffets, live counters & halwai', defaultUnit: 'PER_PLATE' },
  { id: 'PHOTOGRAPHY', label: 'Photography & 4K Cinema', icon: '📸', hint: 'Pre-wedding, candid, drones & film studio', defaultUnit: 'PER_DAY' },
  { id: 'DJ_MUSIC', label: 'DJ, Live Sound & FX', icon: '🎵', hint: 'Bass DJs, Punjabi dhol, pyro & LED floors', defaultUnit: 'PER_EVENT' },
  { id: 'DECORATION', label: 'Themes, Mandap & Decor', icon: '🌸', hint: 'Floral mandaps, stage themes & balloons', defaultUnit: 'PER_EVENT' },
  { id: 'MAKEUP', label: 'Bridal Makeup & Styling', icon: '💄', hint: 'HD & airbrush bridal makeovers & draping', defaultUnit: 'PER_EVENT' },
  { id: 'MEHNDI', label: 'Mehndi & Henna Artists', icon: '🌿', hint: 'Bridal mehendi, portraits & family groups', defaultUnit: 'PER_EVENT' },
  { id: 'PRIEST_PANDIT', label: 'Vedic Pandits & Rituals', icon: '🪔', hint: 'Marriage pheras, griha pravesh & katha', defaultUnit: 'PER_EVENT' },
  { id: 'CHOREOGRAPHY', label: 'Sangeet Choreography', icon: '💃', hint: 'Wedding dance trainers & family troupes', defaultUnit: 'PER_EVENT' },
  { id: 'ENTERTAINER', label: 'Magicians, Hosts & Artists', icon: '🪄', hint: 'Emcees, magicians, anchors & kids fun', defaultUnit: 'PER_EVENT' },
  { id: 'PACKAGE', label: 'Complete Event Combos', icon: '🎁', hint: 'Full wedding, birthday & corporate bundles', defaultUnit: 'PER_EVENT' },
];

export const SUBCATEGORIES_BY_CATEGORY: Record<string, string[]> = {
  VENUE: [
    'Grand AC Banquet Halls',
    'Spacious Open Lawns & Farmhouses',
    'Heritage Resorts & Palaces',
    'Mandaps & Wedding Venues',
    'Rooftop & Poolside Venues',
    'Conference & Boardrooms',
    'Intimate Party Venues & Cafes',
  ],
  RESTAURANT: [
    'Family Restros & Fine Dining',
    'Rooftop Lounges & Cafes',
    'Private Dining & Party Sections',
    'Cocktail Lounges & VIP Tables',
    'Buffet & Unlimited Feasts',
  ],
  CATERING: [
    'Royal Wedding Buffets',
    'Live Chaat & Tandoor Stalls',
    '100% Pure Veg & Satvik',
    'Mughlai & Non-Veg Special',
    'Artisan Sweets & Desserts',
    'Executive Lunch & Hi-Tea',
    'Theme Cakes & Party Buffets',
    'Barbecue & Grill Buffets',
  ],
  PHOTOGRAPHY: [
    'Pre-Wedding & 4K Cinema',
    'Candid Wedding Photography',
    'Drone & Traditional Video',
    'Party Photo & Instant Reels',
    'Couple Portraits & Films',
    'Corporate Shoots & Headshots',
    'Family Portrait Photography',
  ],
  DJ_MUSIC: [
    'Baraat DJ & Punjabi Dhol',
    'Sangeet DJ & Dhol Troupe',
    'Party DJ & Games Host',
    'Private Party DJ & Sound',
    'Poolside DJ & Weatherproof Sound',
    'AV Projectors & Mic Sound',
    'Gala Night Live Bands',
    'Violin & Acoustic Serenade',
  ],
  DECORATION: [
    'Mandap & Stage Decor',
    'Phoolon Ki Haldi Decor',
    'Balloon & Theme Decor',
    'Candlelight & Floral Decor',
    'Pastel Floral & Cradle Decor',
    'Hawaiian & Summer Theme Decor',
    'Temple Style Floral Decor',
    'Photo Booth & Memory Wall',
  ],
  MAKEUP: [
    'Bridal Makeup & Styling',
    'HD & Airbrush Bridal Makeover',
    'Engagement & Party Glam',
    'Groom Styling & Draping',
    'Family & Bridesmaid Makeup',
  ],
  MEHNDI: [
    'Bridal Mehndi & Henna',
    'Arabic & Indo-Western Henna',
    'Portrait Bridal Mehndi',
    'Guest & Haldi Mehndi Team',
  ],
  PRIEST_PANDIT: [
    'Vedic Pandits & Hawan',
    'Vivah Sanskar & Pheras',
    'Griha Pravesh & Satyanarayan Katha',
    'Vedic Acharya for Naamkaran',
  ],
  CHOREOGRAPHY: [
    'Sangeet Choreography & Troupe',
    'Couple First Dance Training',
    'Flashmob & Family Performances',
  ],
  ENTERTAINER: [
    'Magicians & Kids Fun',
    'Emcee & Game Anchors',
    'Corporate Anchors & Moderators',
    'Cartoon Mascots & Tattoo Artists',
    'Live Caricature & Instant Booth',
  ],
  PACKAGE: [
    'Complete Wedding Combos',
    'All-in-One Birthday Combos',
    'Corporate Event Packages',
    'Haldi & Sangeet Full Package',
  ],
  OTHER: [
    'Custom Celebration Service',
    'Event Logistics & Transport',
    'Hospitality & Gift Hampers',
  ],
};

export const POPULAR_TAGS_BY_CATEGORY: Record<string, string[]> = {
  VENUE: [
    'Central AC Hall', 'Open Lawn', 'Valet Parking', 'Bridal Suites', 'Power Backup',
    'Pure Veg Allowed', 'Non-Veg Permitted', 'In-House Catering', 'Outside Catering Allowed',
    'DJ Permitted', 'Rooftop', 'Poolside', 'Mandap Ready', 'Pillarless Hall', 'Instant Booking',
  ],
  RESTAURANT: [
    'Rooftop Dining', 'Private Cabin', 'Family Friendly', 'Pure Veg Option', 'Multi-Cuisine',
    'Mocktail Bar', 'Live Music', 'Birthday Table Decor', 'Unlimited Buffet', 'Kitty Party Special',
  ],
  CATERING: [
    '100% Pure Veg', 'Jain Food Available', 'Veg & Non-Veg', 'Live Chaat Counters',
    'Live Tandoor', 'North Indian', 'Mughlai', 'South Indian', 'Mocktail Counter',
    'Bone China Crockery', 'Uniformed Staff', 'Halwai Special',
  ],
  PHOTOGRAPHY: [
    '4K Teaser Reel', 'Licensed Drone', 'Candid Photography', 'Pre-Wedding Shoot',
    'Traditional Video', 'Hardcover Album', 'Same Day Edits', 'RAW Files Included',
  ],
  DJ_MUSIC: [
    'JBL Dual Bass', 'Punjabi Dhol', 'Cold Pyro', 'Dry Ice Fog', 'LED Dance Floor',
    'Wireless Mics', 'Stage Lighting', 'Baraat Mobile DJ', 'Acoustic Singer', 'Corporate AV',
  ],
  DECORATION: [
    'Fresh Exotic Flowers', 'Marigold Haldi Decor', 'Balloon Arch', 'Neon Sign Custom',
    'Floral Mandap', 'Rose Petal Walk', 'Pastel Backdrop', 'LED Entrance', 'Theme Birthday',
  ],
  MAKEUP: [
    'HD Makeup', 'Airbrush Bridal', 'MAC & Huda Products', 'Doorstep Service',
    'Saree & Lehenga Draping', 'Hairstyling & Flowers', 'Trial Available',
  ],
  MEHNDI: [
    'Organic Pure Henna', 'Bridal Full Hands & Legs', 'Rajasthani Portrait', 'Arabic Designs',
    'Home Visit Available', 'Fast Stain', 'Bulk Family Team',
  ],
  PRIEST_PANDIT: [
    'Vedic mantras', 'Pure Ghee Hawan Kit', 'Hindi & Sanskrit', 'Maithili / Bhojpuri Rituals',
    'Muhurat Consultation', 'All Samagri Included',
  ],
  CHOREOGRAPHY: [
    'Sangeet Family Routine', 'Home Rehearsal', 'Video Tutorial Backup', 'Background Dancers',
  ],
  ENTERTAINER: [
    'Magic Show', 'Kids Games Host', 'Wedding Emcee', 'Corporate Anchor',
    'Mask & Mascots', '360 Selfie Booth',
  ],
  PACKAGE: [
    'All-Inclusive Deal', 'Venue + Catering + Decor', 'Zero Hidden Charges', '20% Token Lock',
  ],
};

export const GLOBAL_QUICK_TAGS: string[] = [
  '20% Token Lock',
  'Verified Partner',
  'Budget Friendly',
  'Luxury Premium',
  'Same-Week Booking',
  'Flexible Cancellation',
  'Family Celebration',
  'Corporate Approved',
];

export function getSubCategoriesForCategory(category: string): string[] {
  const key = (category || 'OTHER').toUpperCase();
  return SUBCATEGORIES_BY_CATEGORY[key] || SUBCATEGORIES_BY_CATEGORY.OTHER;
}

export function getSuggestedTagsForCategory(category: string): string[] {
  const key = (category || 'VENUE').toUpperCase();
  const specific = POPULAR_TAGS_BY_CATEGORY[key] || [];
  return Array.from(new Set([...specific, ...GLOBAL_QUICK_TAGS]));
}
