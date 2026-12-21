// All facts below come from the resume / details you provided. Nothing is invented.
export const PROFILE = {
  name: 'Radha Krishna Reddi',
  title: 'Senior Graphic Designer',
  tagline: 'DESIGN. CREATE. INSPIRE.',
  years: 4,
  location: 'Visakhapatnam, India',
  email: 'reddiradhakrishna95@gmail.com',
  phone: '+91 9603224290',
  whatsapp: 'https://wa.me/919603224290',
  linkedin: 'https://www.linkedin.com/in/radha-krishna-reddi-332234258',
  intro:
    'Creative and detail-oriented Senior Graphic Designer specializing in event branding, print and digital design, social media creatives and marketing communication.',
  about: [
    'I am a Senior Graphic Designer with 4 years of experience in digital design, print media, social media creatives, event branding and marketing communication.',
    'My work covers high-impact visual content, promotional materials, brand assets, brochures, banners, corporate event creatives and social media campaigns — built around branding, typography, layout design, colour theory and visual storytelling.',
    'I work closely with marketing teams, event teams and stakeholders to deliver brand-consistent creatives and print-ready materials under tight deadlines.',
  ],
}

export const SERVICES = [
  { id: 'conference-branding', title: 'Conference Branding', text: 'Complete visual identity for conferences: posters, banners, brochures and programs.', category: 'conference-posters' },
  { id: 'event-branding', title: 'Event Branding', text: 'Backdrops, speaker banners and event creatives that stay consistent end to end.', category: 'event-branding' },
  { id: 'branding-logo', title: 'Branding & Logo Design', text: 'Logos, brand marks and identity assets.', category: 'branding-logos' },
  { id: 'brochure-print', title: 'Brochure & Print Design', text: 'Brochures, final programs, abstract books, ID cards and certificates, ready for print.', category: 'brochures' },
  { id: 'social-media', title: 'Social Media Design', text: 'Static posts, carousels and campaign creatives for social platforms.', category: 'social-media' },
  { id: 'digital-design', title: 'Digital Design', text: 'Digital ads, web banners and promotional graphics.', category: 'social-media' },
  { id: 'ui-ux', title: 'Website UI/UX Design', text: 'Website and mobile interface designs, from layout to visual polish.', category: 'ui-ux' },
  { id: 'posters', title: 'Posters & Promotional Design', text: 'Posters and promotional materials that communicate quickly.', category: 'conference-posters' },
] as const

export const EXPERIENCE = [
  {
    role: 'Senior Graphic Designer',
    company: 'General Logic Pvt. Ltd.',
    kind: 'Event Management Company (Spectrum Conferences · Pages Conferences · Research Connects · Conplus Meetings)',
    period: 'January 2024 — Present',
    points: [
      'Created 100+ event and social media creatives across multiple campaigns.',
      'Improved campaign engagement through targeted visual creatives.',
      'Delivered print-ready event materials within tight production deadlines.',
      'Managed end-to-end branding for conferences and corporate events.',
    ],
  },
  {
    role: 'Graphic Designer',
    company: 'ASE Technologies Pvt. Ltd.',
    kind: 'Digital Marketing Company',
    period: 'January 2023 — December 2023',
    points: [
      'Designed social media creatives and campaign assets for Instagram, Facebook and LinkedIn.',
      'Created static posts, carousels, advertisements and promotional graphics aligned with campaign goals.',
      'Developed website templates and UI visuals while maintaining modern design standards.',
      'Designed marketing materials, flyers, banners and digital advertisements for online and offline campaigns.',
      'Produced video promotional creatives and thumbnails to improve audience engagement.',
    ],
  },
]

export const EDUCATION = [
  { name: 'Bachelor of Science (B.Sc.) in Computers', place: 'SK Degree College, Vizianagaram', period: '2019 — 2022' },
  { name: 'Intermediate', place: 'Vidwan Junior College, Bobbili', period: '2017 — 2019' },
  { name: 'SSC', place: 'ZP High School, J.N. Peta', period: '2017' },
]

export const SOFTWARE = ['Adobe Photoshop', 'Adobe Illustrator', 'Adobe InDesign', 'Canva', 'Figma']

export const CORE_SKILLS = [
  'Graphic Design', 'Branding & Identity Design', 'Social Media Design', 'Event Branding', 'Brochure Design',
  'Banner Design', 'Typography', 'Layout Design', 'Visual Communication', 'Corporate Branding', 'Creative Strategy',
  'Advertising Design', 'Digital Content Creation', 'UI Design Basics', 'Visual Storytelling',
]

export const REELS = [
  { id: 1, src: '/video/reel-1.mp4', poster: '/video/reel-1-poster.jpg', w: 720, h: 1280, label: 'Reel 01', dur: '0:40' },
  { id: 2, src: '/video/reel-2.mp4', poster: '/video/reel-2-poster.jpg', w: 1280, h: 720, label: 'Reel 02', dur: '0:40' },
  { id: 3, src: '/video/reel-3.mp4', poster: '/video/reel-3-poster.jpg', w: 720, h: 1280, label: 'Reel 03', dur: '0:30' },
  { id: 4, src: '/video/reel-4.mp4', poster: '/video/reel-4-poster.jpg', w: 1024, h: 576, label: 'Reel 04', dur: '1:00' },
]

export const RESUME_URL = '/brand/Radha-Krishna-Reddi-Resume.pdf'
