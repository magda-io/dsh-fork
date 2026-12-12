/** Consumer-owned navigation for Markdown links. */
import { createContext, useContext, useMemo } from 'react'
import type { ReactNode } from 'react'
import type { ImageLightboxLabels } from '../ImageLightbox.tsx'

/**
 * Handle one sanitized absolute HTTP(S) URL selected from Markdown.
 * @param href - destination URL.
 */
export type MarkdownExternalLinkHandler = (href: string) => void

/** A Markdown destination the owner recognized and resolved. */
export interface MarkdownResolvedLink {
  /** Absolute HTTP(S) URL rendered as the anchor's href; a new tab opens it unless `activate` handles the click. */
  readonly href: string
  /** Handle an unmodified primary click instead of the browser; absent keeps native new-tab behavior. */
  readonly activate?: (() => void) | undefined
}

/**
 * Recognize one authored Markdown link destination before local-file
 * classification and URL sanitization.
 * @param url - destination exactly as authored.
 * @returns the resolved link, or undefined to keep default handling.
 */
export type MarkdownLinkResolver = (url: string) => MarkdownResolvedLink | undefined

/** Navigation capabilities supplied by the nearest Markdown owner. */
export interface MarkdownDelegate {
  /** Image previews for decoded local paths in this owner's workspace. */
  readonly fileImages?: {
    resolve: (path: string) => string | undefined
    labels: ImageLightboxLabels & { open: string; loading: string; failed: string }
  } | undefined
  /** Ordinary HTTP(S) activation; absent handlers retain native anchor behavior. */
  readonly openExternalLink?: MarkdownExternalLinkHandler | undefined
  /**
   * Open a decoded local destination from settled Markdown; absent handlers leave plain text.
   * @param path - Absolute or workspace-relative file path.
   * @param options - First line to reveal when the destination specifies a line or range.
   */
  readonly openFile?: ((path: string, options?: { line?: number }) => void) | undefined
  /** Owner-recognized links, consulted for settled and streaming Markdown before any default handling. */
  readonly resolveLink?: MarkdownLinkResolver | undefined
}

const MarkdownDelegateContext = createContext<MarkdownDelegate>({})

/** Props for one Markdown navigation scope. */
export interface MarkdownDelegateProviderProps extends MarkdownDelegate {
  readonly children: ReactNode
}

/**
 * Scope Markdown navigation without threading callbacks through renderers.
 * Nested providers replace the enclosing capabilities. Handler changes reach cached links.
 * @param props - Child tree and its file, HTTP(S) and owner-recognized link handlers.
 * @returns the scoped child tree.
 */
export function MarkdownDelegateProvider({
  children,
  openExternalLink,
  openFile,
  fileImages,
  resolveLink,
}: MarkdownDelegateProviderProps): ReactNode {
  const delegate = useMemo(
    () => ({ openExternalLink, openFile, fileImages, resolveLink }),
    [openExternalLink, openFile, fileImages, resolveLink],
  )
  return (
    <MarkdownDelegateContext.Provider value={delegate}>
      {children}
    </MarkdownDelegateContext.Provider>
  )
}

/**
 * Read the nearest Markdown navigation capabilities.
 * @returns Owner callbacks, or an empty delegate outside a provider.
 */
export function useMarkdownDelegate(): MarkdownDelegate {
  return useContext(MarkdownDelegateContext)
}
