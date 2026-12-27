export type ServiceId = 'erp' | 'web-ui' | 'marketing' | 'hosting';

export interface ServiceItem {
  id: ServiceId;
  index: string;
  title: string;
  shortLabel: string;
  description: string;
  deliverables: string[];
  outcome: string;
}

export type WorkCategory = 'All' | 'ERP & Software' | 'Websites & UI' | 'Marketing & Hosting';

export interface ProjectItem {
  id: string;
  title: string;
  client: string;
  location: string;
  category: Exclude<WorkCategory, 'All'>;
  serviceId: ServiceId;
  year: string;
  metric: string;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  imageUrl: string;
  imageAlt: string;
}

export interface StudioStat {
  id: string;
  target: number;
  suffix: string;
  decimals?: number;
  displayOverride?: string;
  label: string;
  detail: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export const STUDIO_CONTACT = {
  brand: 'NISHKALYA',
  tagline: 'Pure creation, precise craftsmanship.',
  phoneDisplay: '+91 96083 39846',
  phoneHref: 'tel:+919608339846',
  email: 'nishkalya@gmail.com',
  emailHref: 'mailto:nishkalya@gmail.com',
  whatsappNumber: '919608339846',
  whatsappHref:
    'https://wa.me/919608339846?text=Hello%20Nishkalya%20Studio%2C%20I%20would%20like%20to%20discuss%20a%20project.',
  locations: 'Bengaluru & Pune, India',
  hours: 'Mon – Sat · 9:30 AM – 7:00 PM IST',
} as const;

export const SERVICES: ServiceItem[] = [
  {
    id: 'erp',
    index: '01',
    title: 'Software and ERP',
    shortLabel: 'ERP & Custom Software',
    description:
      'Custom ERP applications, GST-ready billing, inventory pipelines, and workflow automation engineered around how your business actually operates.',
    deliverables: ['Multi-branch inventory & billing', 'Role-based staff portals', 'Tally & WhatsApp integrations'],
    outcome: 'Built to eliminate spreadsheet bottlenecks',
  },
  {
    id: 'web-ui',
    index: '02',
    title: 'Websites and UI Design',
    shortLabel: 'Websites & UI Design',
    description:
      'Fast, refined websites, customer portals, and design systems crafted from initial wireframe and visual direction through production launch.',
    deliverables: ['Responsive corporate & retail sites', 'Product & dashboard UI systems', 'Core Web Vitals performance'],
    outcome: 'Designed for immediate clarity and conversion',
  },
  {
    id: 'marketing',
    index: '03',
    title: 'Google Marketing',
    shortLabel: 'Google Marketing',
    description:
      'Targeted Google Search ads, local SEO, Google Business Profile optimization, and clean conversion tracking that bring real buyers, not vanity clicks.',
    deliverables: ['High-intent Google Search & Maps', 'GA4 & call-conversion tracking', 'Monthly ROI reporting'],
    outcome: 'Measurable inbound leads with transparent spend',
  },
  {
    id: 'hosting',
    index: '04',
    title: 'Hosting and Care',
    shortLabel: 'Hosting & Maintenance',
    description:
      'Managed cloud hosting, automated daily backups, SSL and security hardening, and responsive ongoing servicing so you never worry about downtime.',
    deliverables: ['Managed Indian & global cloud nodes', 'Automated daily off-site backups', '24/7 uptime monitoring & patching'],
    outcome: 'Proactive maintenance under one accountable team',
  },
];

export const WORK_CATEGORIES: WorkCategory[] = [
  'All',
  'ERP & Software',
  'Websites & UI',
  'Marketing & Hosting',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'vardhman-textiles',
    title: 'Multi-Branch Textile ERP',
    client: 'Vardhman Textiles & Looms',
    location: 'Surat & Mumbai',
    category: 'ERP & Software',
    serviceId: 'erp',
    year: '2026',
    metric: '42% faster dispatch across 4 warehouses',
    summary:
      'Unified loom scheduling, yarn stock tracking, and automated GST invoicing replacing five disconnected spreadsheets.',
    challenge:
      'Four regional depots tracked grey-fabric stock manually, causing dispatch delays and reconciliation errors every billing cycle.',
    solution:
      'We engineered a browser-based ERP with barcode lot tracking, real-time stock ledgers, and automated WhatsApp dispatch notes for dealers.',
    deliverables: ['Custom ERP Web App', 'GST Billing Module', 'Warehouse Stock Ledger', 'Dealer Notifications'],
    imageUrl: '/src/assets/images/work_erp_textiles_1798395511236.jpg',
    imageAlt: 'Dark enterprise ERP analytics dashboard for Vardhman Textiles displayed on a studio monitor',
  },
  {
    id: 'aarav-diagnostics',
    title: 'Clinic Portal & Patient UI',
    client: 'Aarav Precision Diagnostics',
    location: 'Bengaluru',
    category: 'Websites & UI',
    serviceId: 'web-ui',
    year: '2025',
    metric: '3.1x online lab bookings in 90 days',
    summary:
      'Mobile-first appointment booking, home sample collection scheduling, and encrypted report downloads for a 6-center diagnostic network.',
    challenge:
      'Patients struggled with phone queues to book blood panels and retrieve PDF reports, leading to high call-center load.',
    solution:
      'Designed an accessible dark-and-ivory booking interface with one-tap slot selection, SMS OTP report access, and staff triage views.',
    deliverables: ['Brand Website', 'Appointment Engine UI', 'Patient Report Vault', 'Staff Schedule View'],
    imageUrl: '/src/assets/images/work_diagnostics_ui_1798395511042.jpg',
    imageAlt: 'Aarav Precision Diagnostics web portal and mobile interface on a laptop and smartphone',
  },
  {
    id: 'vaaniha-jewellers',
    title: 'Heritage Storefront & Google Growth',
    client: 'Vaaniha Fine Jewellers',
    location: 'Pune & Hyderabad',
    category: 'Marketing & Hosting',
    serviceId: 'marketing',
    year: '2026',
    metric: '+185% qualified showroom inquiries in 6 months',
    summary:
      'Editorial bridal catalogue paired with high-intent Google Search and Maps campaigns targeting wedding shoppers.',
    challenge:
      'A respected family jeweller had strong walk-in reputation but low online discovery among younger bridal buyers comparing collections online.',
    solution:
      'Launched a fast curated storefront showcasing 22K collections with private viewing appointments, backed by localized Google Search ads.',
    deliverables: ['Editorial Storefront', 'Google Search & Maps Ads', 'Conversion Call Tracking', 'Managed Hosting'],
    imageUrl: '/src/assets/images/work_jewellers_web_1798395511725.jpg',
    imageAlt: 'Luxury fine jewellery website for Vaaniha Fine Jewellers displayed on a frameless dark monitor',
  },
  {
    id: 'sahyadri-logistics',
    title: 'Fleet Telemetry & Managed Cloud',
    client: 'Sahyadri Logistics Group',
    location: 'Navi Mumbai',
    category: 'ERP & Software',
    serviceId: 'hosting',
    year: '2025',
    metric: '99.98% uptime across 18 months live',
    summary:
      'Consignment tracking portal, preventative fleet servicing ledger, and redundant cloud hosting built for round-the-clock dispatch teams.',
    challenge:
      'Frequent server timeouts during peak freight hours disrupted consignment lookups for enterprise shippers and dispatch managers.',
    solution:
      'Rebuilt the fleet operations portal with low-latency route views and migrated infrastructure to monitored high-availability cloud nodes.',
    deliverables: ['Fleet Operations Portal', 'Maintenance Alert Ledger', 'High-Availability Hosting', '24/7 Care SLA'],
    imageUrl: '/src/assets/images/work_logistics_cloud_1798395512554.jpg',
    imageAlt: 'Logistics fleet operations dashboard with glowing amber routes on an ultrawide dark display',
  },
];

export const STUDIO_STATS: StudioStat[] = [
  {
    id: 'projects',
    target: 50,
    suffix: '+',
    label: 'Projects Delivered',
    detail: 'ERPs, websites, and growth engines shipped',
  },
  {
    id: 'years',
    target: 10,
    suffix: '+',
    label: 'Years of Craft',
    detail: 'Serving Indian shops, firms & institutions',
  },
  {
    id: 'support',
    target: 24,
    suffix: '/7',
    label: 'Active Support',
    detail: 'Direct engineer access and uptime monitoring',
  },
  {
    id: 'uptime',
    target: 99.9,
    suffix: '%',
    decimals: 1,
    label: 'Hosting Uptime',
    detail: 'Measured across managed client servers',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Understand the floor',
    description: 'We map how your shop, office, or institution operates before writing a single line of code.',
  },
  {
    number: '02',
    title: 'Design & architect',
    description: 'Clean interfaces and dependable databases designed for speed, clarity, and daily staff adoption.',
  },
  {
    number: '03',
    title: 'Launch & grow',
    description: 'Smooth rollout, team onboarding, and targeted Google campaigns that drive measurable inquiries.',
  },
  {
    number: '04',
    title: 'Host & maintain',
    description: 'Backups, updates, and priority care handled by the same studio that built your system.',
  },
];
