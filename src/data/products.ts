import { Product, ProductCategory } from '../types/store';

export const HERO_BANNER_IMAGE = '/src/assets/images/banner_flipkart_tech_sale_1796963570635.jpg';
export const HERO_LIVING_IMAGE = '/src/assets/images/hero_architectural_living_1796962604387.jpg';
export const HERO_APPLIANCE_IMAGE = '/src/assets/images/dept_appliances_espresso_1796963571786.jpg';

export const FREE_SHIPPING_THRESHOLD = 250;
export const STANDARD_SHIPPING_FEE = 18;
export const EXPRESS_SHIPPING_FEE = 34;

export interface DepartmentMeta {
  id: ProductCategory;
  label: string;
  subtitle: string;
  imageUrl: string;
  startingPrice: number;
}

export const DEPARTMENTS: DepartmentMeta[] = [
  {
    id: 'Fashion',
    label: 'Fashion',
    subtitle: 'Apparel & Leather',
    imageUrl: '/src/assets/images/dept_fashion_showcase_1796963569398.jpg',
    startingPrice: 118,
  },
  {
    id: 'Electronics',
    label: 'Electronics',
    subtitle: 'Audio & Laptops',
    imageUrl: '/src/assets/images/dept_electronics_audio_1796963570800.jpg',
    startingPrice: 289,
  },
  {
    id: 'Mobiles',
    label: 'Mobiles',
    subtitle: '5G Flagships & Buds',
    imageUrl: '/src/assets/images/dept_mobiles_flagship_1796963571053.jpg',
    startingPrice: 169,
  },
  {
    id: 'Beauty',
    label: 'Beauty',
    subtitle: 'Botanical Skincare',
    imageUrl: '/src/assets/images/dept_beauty_skincare_1796963569560.jpg',
    startingPrice: 58,
  },
  {
    id: 'Home',
    label: 'Home',
    subtitle: 'Lighting & Decor',
    imageUrl: '/src/assets/images/product_brass_pendant_1796962604150.jpg',
    startingPrice: 160,
  },
  {
    id: 'Appliances',
    label: 'Appliances',
    subtitle: 'Espresso & Kitchen',
    imageUrl: '/src/assets/images/dept_appliances_espresso_1796963571786.jpg',
    startingPrice: 139,
  },
  {
    id: 'Furniture',
    label: 'Furniture',
    subtitle: 'Solid Wood & Study',
    imageUrl: '/src/assets/images/product_oak_stool_1796962604897.jpg',
    startingPrice: 115,
  },
];

export const PRODUCTS: Product[] = [
  // 1. FASHION
  {
    id: 'linen-tailored-overshirt',
    sku: 'KA-FSH-01',
    name: 'Tailored Slate Linen Overshirt',
    brand: 'Kanso Apparel',
    category: 'Fashion',
    materialSummary: '100% stonewashed Belgian linen',
    origin: 'Porto Atelier',
    price: 118,
    originalPrice: 145,
    rating: 4.7,
    reviewCount: 412,
    description:
      'Relaxed architectural overshirt cut from breathable 240 gsm Belgian flax linen with corozo nut buttons and French interior seams.',
    availabilityNote: 'In Stock',
    imageUrl: '/src/assets/images/dept_fashion_showcase_1796963569398.jpg',
    featuredOrder: 1,
    variants: [
      { id: 'slate', name: 'Slate Indigo', swatchHex: '#4F5A66', priceDelta: 0, inStock: true },
      { id: 'chalk', name: 'Chalk White', swatchHex: '#E8E7E3', priceDelta: 0, inStock: true },
    ],
    specs: [
      { label: 'Fabric', value: '240 gsm European flax linen' },
      { label: 'Fit', value: 'Relaxed boxy architectural cut' },
      { label: 'Hardware', value: 'Matte natural corozo buttons' },
      { label: 'Care', value: 'Cold gentle wash, steam damp' },
    ],
  },
  {
    id: 'saddle-leather-tote-sneakers',
    sku: 'KA-FSH-02',
    name: 'Vegetable-Tanned Leather Carry Tote',
    brand: 'Kanso Apparel',
    category: 'Fashion',
    materialSummary: 'Full-grain Tuscan saddle leather',
    origin: 'Florence Workshop',
    price: 225,
    originalPrice: 265,
    rating: 4.8,
    reviewCount: 289,
    description:
      'Structured everyday carryall crafted from vegetable-tanned full-grain calfskin with solid brushed brass D-rings and 16-inch laptop sleeve.',
    availabilityNote: 'Bestseller',
    imageUrl: '/src/assets/images/dept_fashion_showcase_1796963569398.jpg',
    featuredOrder: 8,
    variants: [
      { id: 'cognac', name: 'Cognac Tan', swatchHex: '#9E6137', priceDelta: 0, inStock: true },
      { id: 'espresso', name: 'Dark Espresso', swatchHex: '#3A2B22', priceDelta: 0, inStock: true },
    ],
    specs: [
      { label: 'Dimensions', value: '380 mm × 310 mm × 135 mm' },
      { label: 'Capacity', value: 'Fits 16-inch notebook + charger' },
      { label: 'Lining', value: 'Raw unbleached cotton twill' },
      { label: 'Origin', value: 'Tuscany, Italy' },
    ],
  },

  // 2. ELECTRONICS
  {
    id: 'aether-anc-headphones',
    sku: 'KA-ELC-01',
    name: 'Aether Studio ANC Wireless Headphones',
    brand: 'Aether Audio',
    category: 'Electronics',
    materialSummary: '40mm beryllium drivers · 45h battery',
    origin: 'Acoustic Lab',
    price: 289,
    originalPrice: 349,
    rating: 4.8,
    reviewCount: 1420,
    description:
      'Reference-grade wireless over-ear headphones featuring hybrid active noise cancellation, machined aluminum yokes, and lossless USB-C DAC playback.',
    availabilityNote: 'Top Rated',
    imageUrl: '/src/assets/images/dept_electronics_audio_1796963570800.jpg',
    featuredOrder: 2,
    variants: [
      { id: 'graphite', name: 'Anodized Graphite', swatchHex: '#3A3B3D', priceDelta: 0, inStock: true },
      { id: 'silver', name: 'Brushed Silver', swatchHex: '#C2C4C6', priceDelta: 0, inStock: true },
    ],
    specs: [
      { label: 'Battery Life', value: '45 hours ANC on · Fast USB-C charge' },
      { label: 'Connectivity', value: 'Bluetooth 5.4 Multipoint + USB-C' },
      { label: 'Weight', value: '268 g memory-foam lambskin pads' },
      { label: 'Warranty', value: '2-year manufacturer coverage' },
    ],
  },
  {
    id: 'nordbook-14-ultrabook',
    sku: 'KA-ELC-02',
    name: 'AetherBook Pro 14 Aluminum Ultrabook',
    brand: 'Aether Compute',
    category: 'Electronics',
    materialSummary: '16GB RAM · 512GB NVMe · 14" OLED',
    origin: 'Taipei Foundry',
    price: 1149,
    originalPrice: 1299,
    rating: 4.9,
    reviewCount: 640,
    description:
      'CNC-milled unibody brushed aluminum workstation with a factory-calibrated 2.8K 120Hz OLED panel, silent vapor cooling, and 18-hour endurance.',
    availabilityNote: 'No-Cost EMI Available',
    imageUrl: '/src/assets/images/dept_electronics_audio_1796963570800.jpg',
    featuredOrder: 9,
    variants: [
      { id: '16-512', name: '16 GB / 512 GB · Steel', swatchHex: '#7A7E85', priceDelta: 0, inStock: true },
      { id: '32-1tb', name: '32 GB / 1 TB · Steel', swatchHex: '#43464B', priceDelta: 250, inStock: true },
    ],
    specs: [
      { label: 'Display', value: '14.2" 2.8K OLED · 120 Hz · 100% P3' },
      { label: 'Ports', value: '2× Thunderbolt 4, HDMI 2.1, SD UHS-II' },
      { label: 'Weight', value: '1.28 kg unibody chassis' },
      { label: 'Battery', value: '72 Wh · Up to 18 hours' },
    ],
  },

  // 3. MOBILES
  {
    id: 'aeon-16-titanium-5g',
    sku: 'KA-MOB-01',
    name: 'Aeon 16 Titanium 5G (256 GB)',
    brand: 'Aeon Mobile',
    category: 'Mobiles',
    materialSummary: 'Grade-5 titanium · 50MP triple camera',
    origin: 'Flagship Series',
    price: 899,
    originalPrice: 999,
    rating: 4.9,
    reviewCount: 3280,
    description:
      'Edge-to-edge 6.5-inch LTPO AMOLED smartphone framed in brushed Grade-5 titanium with 1-inch main sensor optics, 5G dual-SIM, and 45W wired charging.',
    availabilityNote: 'Bank Offer Eligible',
    imageUrl: '/src/assets/images/dept_mobiles_flagship_1796963571053.jpg',
    featuredOrder: 3,
    variants: [
      { id: 'natural-ti-256', name: 'Natural Titanium · 256 GB', swatchHex: '#C8C5BC', priceDelta: 0, inStock: true },
      { id: 'obsidian-512', name: 'Obsidian Black · 512 GB', swatchHex: '#232426', priceDelta: 150, inStock: true },
    ],
    specs: [
      { label: 'Display', value: '6.5" LTPO AMOLED · 1–120 Hz · 2600 nits' },
      { label: 'Camera', value: '50 MP Main + 48 MP Ultrawide + 5× Tele' },
      { label: 'Battery', value: '5000 mAh · 45W USB-C + 25W Qi2' },
      { label: 'Protection', value: 'IP68 water & dust resistance' },
    ],
  },
  {
    id: 'aeon-buds-pro',
    sku: 'KA-MOB-02',
    name: 'Aeon Buds Pro Spatial Earbuds',
    brand: 'Aeon Mobile',
    category: 'Mobiles',
    materialSummary: 'Adaptive ANC · 32h charging case',
    origin: 'Flagship Audio',
    price: 169,
    originalPrice: 219,
    rating: 4.6,
    reviewCount: 1950,
    description:
      'Compact matte-charcoal wireless earbuds engineered with 11mm dual-coaxial drivers, wind-resistant triple microphones, and Qi wireless pocket case.',
    availabilityNote: '23% Off',
    imageUrl: '/src/assets/images/dept_mobiles_flagship_1796963571053.jpg',
    featuredOrder: 10,
    variants: [
      { id: 'matte-graphite', name: 'Matte Graphite', swatchHex: '#2C2E30', priceDelta: 0, inStock: true },
      { id: 'pearl-chalk', name: 'Pearl Chalk', swatchHex: '#E5E4DF', priceDelta: 0, inStock: true },
    ],
    specs: [
      { label: 'Noise Control', value: '48 dB Adaptive Active Cancellation' },
      { label: 'Playback', value: '8 h buds + 24 h wireless case' },
      { label: 'Sweat Rating', value: 'IP54 workout & rain proof' },
      { label: 'Codecs', value: 'LDAC, AAC, SBC' },
    ],
  },

  // 4. BEAUTY
  {
    id: 'botanical-serum-trio',
    sku: 'KA-BTY-01',
    name: 'Botanical Brightening Serum & Cream Trio',
    brand: 'Verge Botanics',
    category: 'Beauty',
    materialSummary: 'Vitamin C + Niacinamide · Dermatologist tested',
    origin: 'Seoul Lab',
    price: 94,
    originalPrice: 118,
    rating: 4.8,
    reviewCount: 876,
    description:
      'Three-step daily barrier ritual combining a pH-balanced botanical gel cleanser, 15% stabilized vitamin C brightening serum, and ceramide hydration cream.',
    availabilityNote: '20% Off Set',
    imageUrl: '/src/assets/images/dept_beauty_skincare_1796963569560.jpg',
    featuredOrder: 4,
    variants: [
      { id: 'full-trio', name: 'Complete 3-Piece Ritual', swatchHex: '#D8CDB9', priceDelta: 0, inStock: true },
      { id: 'sensitive-fragrance-free', name: 'Fragrance-Free Sensitive', swatchHex: '#ECEAE4', priceDelta: 0, inStock: true },
    ],
    specs: [
      { label: 'Volume', value: '150 ml Cleanser + 50 ml Cream + 30 ml Serum' },
      { label: 'Key Actives', value: 'L-Ascorbic Acid, Ceramide NP, Centella' },
      { label: 'Formulation', value: 'Vegan, cruelty-free, paraben-free' },
      { label: 'Packaging', value: 'Refillable frosted glass & ceramic' },
    ],
  },
  {
    id: 'hydrating-barrier-balm',
    sku: 'KA-BTY-02',
    name: 'Ceramide Balancing Night Moisturizer',
    brand: 'Verge Botanics',
    category: 'Beauty',
    materialSummary: '50 ml stoneware jar · Squalane & oat',
    origin: 'Seoul Lab',
    price: 58,
    originalPrice: 72,
    rating: 4.7,
    reviewCount: 514,
    description:
      'Rich yet weightless evening recovery cream formulated with plant squalane, colloidal oat extract, and five biomimetic ceramides in a refillable jar.',
    availabilityNote: 'In Stock',
    imageUrl: '/src/assets/images/dept_beauty_skincare_1796963569560.jpg',
    featuredOrder: 11,
    variants: [
      { id: '50ml-jar', name: '50 ml Oak-Lid Jar', swatchHex: '#C9B391', priceDelta: 0, inStock: true },
      { id: '50ml-refill', name: '50 ml Refill Pod', swatchHex: '#E6E4DE', priceDelta: -12, inStock: true },
    ],
    specs: [
      { label: 'Skin Type', value: 'Dry, combination, and sensitive skin' },
      { label: 'Texture', value: 'Whipped satin balm, non-comedogenic' },
      { label: 'Shelf Life', value: '12 months post-opening' },
      { label: 'Testing', value: 'Hypoallergenic patch tested' },
    ],
  },

  // 5. HOME
  {
    id: 'solis-alabaster-pendant',
    sku: 'KA-HOM-01',
    name: 'Solis Alabaster Dome Pendant',
    brand: 'Kanso Lighting',
    category: 'Home',
    materialSummary: 'Brushed bronze & Spanish alabaster',
    origin: 'Valencia Studio',
    price: 420,
    originalPrice: 490,
    rating: 4.9,
    reviewCount: 318,
    description:
      'Hand-turned solid Spanish alabaster dome suspended from a precision-machined brushed bronze stem. Each shade carries natural mineral veining for warm 2700K light.',
    availabilityNote: 'In Stock',
    imageUrl: '/src/assets/images/product_brass_pendant_1796962604150.jpg',
    featuredOrder: 5,
    variants: [
      { id: 'bronze-32', name: 'Brushed Bronze · 32 cm', swatchHex: '#8A7356', priceDelta: 0, inStock: true },
      { id: 'blackened-32', name: 'Blackened Brass · 32 cm', swatchHex: '#2B2B29', priceDelta: 25, inStock: true },
    ],
    specs: [
      { label: 'Dimensions', value: 'Ø 320 mm × H 240 mm (1.8 m drop)' },
      { label: 'Light Source', value: 'Integrated 8W LED · 2700K · CRI 95+' },
      { label: 'Canopy', value: '110 mm spun solid brass, dimmable' },
      { label: 'Warranty', value: '10-year structural studio warranty' },
    ],
  },
  {
    id: 'kuro-fluted-amphora',
    sku: 'KA-HOM-02',
    name: 'Kuro Fluted Stoneware Vessel',
    brand: 'Kanso Ceramics',
    category: 'Home',
    materialSummary: 'Reduction-fired iron stoneware',
    origin: 'Kyoto Kiln',
    price: 185,
    originalPrice: 220,
    rating: 4.8,
    reviewCount: 204,
    description:
      'Wheel-thrown stoneware amphora carved with twenty-four vertical flutes before a 14-day reduction firing. Sealed internally for fresh botanicals.',
    availabilityNote: 'Limited Run',
    imageUrl: '/src/assets/images/product_stoneware_vessel_1796962605064.jpg',
    featuredOrder: 12,
    variants: [
      { id: 'slate-ash', name: 'Slate Ash Glaze', swatchHex: '#626663', priceDelta: 0, inStock: true },
      { id: 'raw-chalk', name: 'Raw Chalk Slip', swatchHex: '#D8D6CE', priceDelta: 0, inStock: true },
    ],
    specs: [
      { label: 'Dimensions', value: 'Ø 190 mm × H 310 mm' },
      { label: 'Weight', value: '2.4 kg' },
      { label: 'Watertight', value: 'Yes, glazed interior' },
      { label: 'Firing', value: '1280 °C gas reduction kiln' },
    ],
  },
  {
    id: 'flanders-raw-linen-throw',
    sku: 'KA-HOM-03',
    name: 'Flanders Heavyweight Linen Throw',
    brand: 'Kanso Textiles',
    category: 'Home',
    materialSummary: '480 gsm Belgian long-staple flax',
    origin: 'Kortrijk Mill',
    price: 160,
    originalPrice: 195,
    rating: 4.7,
    reviewCount: 392,
    description:
      'Loomed on vintage shuttle machines from unbleached long-staple Belgian flax and yarn-dyed charcoal warp threads. Stonewashed for immediate drape.',
    availabilityNote: 'In Stock',
    imageUrl: '/src/assets/images/product_linen_throw_1796962605002.jpg',
    featuredOrder: 13,
    variants: [
      { id: 'slate-flax', name: 'Slate & Undyed Flax', swatchHex: '#3D4852', priceDelta: 0, inStock: true },
      { id: 'oat-weave', name: 'Pure Undyed Oat', swatchHex: '#CFC9BC', priceDelta: 0, inStock: true },
    ],
    specs: [
      { label: 'Dimensions', value: '145 cm × 210 cm (+ 4 cm fringe)' },
      { label: 'Density', value: '480 gsm double-weave' },
      { label: 'Certification', value: 'OEKO-TEX Standard 100' },
      { label: 'Care', value: 'Cold gentle wash, line dry' },
    ],
  },
  {
    id: 'koma-cordless-lamp',
    sku: 'KA-HOM-04',
    name: 'Koma Cordless Opal Table Lamp',
    brand: 'Kanso Lighting',
    category: 'Home',
    materialSummary: 'Anodized aluminum & mouth-blown opal',
    origin: 'Copenhagen Studio',
    price: 230,
    originalPrice: 270,
    rating: 4.8,
    reviewCount: 540,
    description:
      'CNC-milled cylindrical aluminum base topped with a satin mouth-blown triplex opal glass diffuser with 3-step dimming and 36-hour USB-C battery.',
    availabilityNote: 'In Stock',
    imageUrl: '/src/assets/images/product_table_lamp_1796962605688.jpg',
    featuredOrder: 14,
    variants: [
      { id: 'graphite', name: 'Anodized Graphite', swatchHex: '#3A3B3D', priceDelta: 0, inStock: true },
      { id: 'cobalt-slate', name: 'Royal Slate', swatchHex: '#2874F0', priceDelta: 15, inStock: true },
    ],
    specs: [
      { label: 'Dimensions', value: 'Ø 115 mm × H 205 mm' },
      { label: 'Battery Life', value: '12 h (100%) / 36 h (25%) · USB-C' },
      { label: 'Ingress Rating', value: 'IP44 splash-resistant' },
      { label: 'Dimming', value: '3-stage tactile brass switch' },
    ],
  },

  // 6. APPLIANCES
  {
    id: 'solo-barista-espresso',
    sku: 'KA-APL-01',
    name: 'Solo PID Stainless Espresso Machine',
    brand: 'Solo Kitchen',
    category: 'Appliances',
    materialSummary: '15-bar Italian pump · Walnut portafilter',
    origin: 'Milan Engineering',
    price: 549,
    originalPrice: 649,
    rating: 4.8,
    reviewCount: 730,
    description:
      'Compact brushed-stainless espresso maker equipped with a digital PID temperature controller, integrated pressure gauge, 58mm walnut portafilter, and microfoam steam wand.',
    availabilityNote: 'Free Installation Guide',
    imageUrl: '/src/assets/images/dept_appliances_espresso_1796963571786.jpg',
    featuredOrder: 6,
    variants: [
      { id: 'brushed-steel', name: 'Brushed Steel & Walnut', swatchHex: '#9FA4AA', priceDelta: 0, inStock: true },
      { id: 'matte-obsidian', name: 'Matte Slate Steel', swatchHex: '#35383D', priceDelta: 30, inStock: true },
    ],
    specs: [
      { label: 'Boiler', value: 'Rapid thermoblock PID (±1 °C)' },
      { label: 'Water Tank', value: '2.0 L removable BPA-free reservoir' },
      { label: 'Portafilter', value: '58 mm commercial stainless + walnut' },
      { label: 'Power', value: '1450 W · 2-year service warranty' },
    ],
  },
  {
    id: 'precision-gooseneck-kettle',
    sku: 'KA-APL-02',
    name: 'Variable Temp Gooseneck Kettle (0.9 L)',
    brand: 'Solo Kitchen',
    category: 'Appliances',
    materialSummary: '1200W quick heat · 1°F PID precision',
    origin: 'Milan Engineering',
    price: 139,
    originalPrice: 175,
    rating: 4.7,
    reviewCount: 985,
    description:
      'Matte charcoal stainless pour-over kettle with walnut counterbalance handle, digital OLED degree base, and 60-minute hold mode for specialty coffee and tea.',
    availabilityNote: '21% Off',
    imageUrl: '/src/assets/images/dept_appliances_espresso_1796963571786.jpg',
    featuredOrder: 15,
    variants: [
      { id: 'matte-charcoal', name: 'Matte Charcoal & Walnut', swatchHex: '#3C4045', priceDelta: 0, inStock: true },
      { id: 'chalk-white', name: 'Warm Chalk & Maple', swatchHex: '#EAE8E1', priceDelta: 0, inStock: true },
    ],
    specs: [
      { label: 'Capacity', value: '900 ml 304 surgical stainless' },
      { label: 'Temp Range', value: '40 °C – 100 °C (104 °F – 212 °F)' },
      { label: 'Hold Timer', value: '60-minute automatic keep warm' },
      { label: 'Safety', value: 'Auto shut-off & boil-dry protection' },
    ],
  },

  // 7. FURNITURE
  {
    id: 'nord-smoked-ash-bench',
    sku: 'KA-FRN-01',
    name: 'Nord Joinery Smoked-Ash Bench',
    brand: 'Kanso Furniture',
    category: 'Furniture',
    materialSummary: 'FSC solid smoked European ash',
    origin: 'Aarhus Workshop',
    price: 540,
    originalPrice: 620,
    rating: 4.9,
    reviewCount: 162,
    description:
      'Sculptural low seating crafted from kiln-dried European ash using exposed wedged mortise-and-tenon joinery. Gently dished seat geometry for entryways or dining.',
    availabilityNote: 'White-Glove Delivery',
    imageUrl: '/src/assets/images/product_oak_stool_1796962604897.jpg',
    featuredOrder: 7,
    variants: [
      { id: 'smoked-ash', name: 'Smoked Ash · Matte Oil', swatchHex: '#4E443B', priceDelta: 0, inStock: true },
      { id: 'natural-ash', name: 'Soaped Pale Ash', swatchHex: '#C8B9A6', priceDelta: -20, inStock: true },
    ],
    specs: [
      { label: 'Dimensions', value: 'W 520 mm × D 280 mm × H 390 mm' },
      { label: 'Joinery', value: 'Wedged through-tenons, zero hardware' },
      { label: 'Finish', value: 'Cold-pressed linseed & beeswax' },
      { label: 'Load Rating', value: '160 kg tested' },
    ],
  },
  {
    id: 'tactile-monolith-tray',
    sku: 'KA-FRN-02',
    name: 'Monolith Milled Walnut Desk Console',
    brand: 'Kanso Furniture',
    category: 'Furniture',
    materialSummary: 'Solid machined walnut & cork base',
    origin: 'Zurich Atelier',
    price: 115,
    originalPrice: 135,
    rating: 4.6,
    reviewCount: 148,
    description:
      'Precision-routed from a single billet of oiled walnut with recessed compartments for daily accessories and micro-cork underside to protect timber desks.',
    availabilityNote: 'In Stock',
    diagramType: 'desk-tray',
    featuredOrder: 16,
    variants: [
      { id: 'walnut', name: 'Oiled European Walnut', swatchHex: '#5A4132', priceDelta: 0, inStock: true },
      { id: 'ebonized-oak', name: 'Ebonized Oak', swatchHex: '#222325', priceDelta: 10, inStock: true },
    ],
    specs: [
      { label: 'Dimensions', value: '280 mm × 140 mm × 22 mm' },
      { label: 'Base', value: 'Portuguese micro-cork lining' },
      { label: 'Tolerance', value: '± 0.2 mm CNC milled' },
      { label: 'Care', value: 'Wipe with dry microfiber cloth' },
    ],
  },
];
