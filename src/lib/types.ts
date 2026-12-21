export type CategoryId =
  | 'conference-posters' | 'brochures' | 'final-programs' | 'id-cards' | 'certificates'
  | 'abstract-books' | 'branding-logos' | 'event-branding' | 'social-media' | 'ui-ux'

export interface PageImage { src: string; w: number; h: number }

export interface Project {
  id: string
  slug: string
  title: string
  code: string
  category: CategoryId
  kind: 'image' | 'pdf'
  variant: string | null
  cover: PageImage
  pages: PageImage[]
  description?: string
  source: 'static' | 'db'
}
