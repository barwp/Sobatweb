import type { SectionItem } from './section'
import type { WebsitePage } from './page'

export type LinkTarget =
  | { type: 'section'; sectionId: string }
  | { type: 'page'; pageId: string }
  | { type: 'page-section'; pageId: string; sectionId: string }
  | { type: 'external'; url: string; newTab?: boolean }
  | { type: 'none' }

export interface NavigationItem {
  id: string
  label: string
  linkTarget: LinkTarget
  url: string
  target: '_self' | '_blank'
  order: number
  isSystem: boolean
}

export type EditorSelection =
  | { type: 'section'; sectionId: string }
  | { type: 'text'; key: string }
  | { type: 'image'; key: string }
  | { type: 'button'; key: string }
  | { type: 'navigation'; key: string; navigationId: string }
  | { type: 'page'; pageId: string }
  | { type: 'none' }

export interface LinkResolution {
  href: string
  valid: boolean
  newTab: boolean
  label: string
}

export interface LinkContext { pages: WebsitePage[]; sections: SectionItem[] }
