import type { CategoryId } from './types'

export interface Category { id: CategoryId; label: string; short: string; blurb: string }

export const CATEGORIES: Category[] = [
  { id: 'conference-posters', label: 'Conference Posters', short: 'Posters', blurb: 'Promotional posters for conferences and research meetings.' },
  { id: 'brochures', label: 'Brochures', short: 'Brochures', blurb: 'Conference and sponsorship brochures, page by page.' },
  { id: 'final-programs', label: 'Final Programs', short: 'Programs', blurb: 'Final program booklets for conferences and webinars.' },
  { id: 'id-cards', label: 'ID Cards', short: 'ID Cards', blurb: 'Delegate and participant ID card layouts.' },
  { id: 'certificates', label: 'Certificates', short: 'Certificates', blurb: 'Participation and presentation certificate layouts.' },
  { id: 'abstract-books', label: 'Abstract Books', short: 'Abstract Books', blurb: 'Abstract books designed and typeset for conferences.' },
  { id: 'branding-logos', label: 'Branding & Logos', short: 'Branding', blurb: 'Logo files, mockups and brand marks.' },
  { id: 'event-branding', label: 'Event Branding', short: 'Event Branding', blurb: 'Speaker posters, banners and backdrops for events.' },
  { id: 'social-media', label: 'Social Media Designs', short: 'Social Media', blurb: 'Social media creatives and ad designs.' },
  { id: 'ui-ux', label: 'Website UI & UX', short: 'UI & UX', blurb: 'Website and mobile interface designs.' },
]

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id)
