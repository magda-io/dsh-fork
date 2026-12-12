// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MarkdownDelegateProvider } from '../src/index.ts'
import type { MarkdownLinkResolver } from '../src/index.ts'
import { MarkdownText } from './markdown-test-components.tsx'

afterEach(cleanup)

const resolver = (activate?: () => void): MarkdownLinkResolver => url => url.startsWith('/dataset/')
  ? { href: `https://catalogue.example${url}`, activate }
  : undefined

describe('Markdown owner-resolved links', () => {
  it('resolves an app-relative destination before file classification and activates it on a plain click', () => {
    const activate = vi.fn()
    const openFile = vi.fn()
    const view = render(
      <MarkdownDelegateProvider openFile={openFile} resolveLink={resolver(activate)}>
        <MarkdownText text="[Water](/dataset/ds-1) [source](src/a.ts)" />
      </MarkdownDelegateProvider>,
    )
    const link = view.getByRole('link', { name: 'Water' })
    expect(link.getAttribute('href')).toBe('https://catalogue.example/dataset/ds-1')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
    fireEvent.click(link)
    expect(activate).toHaveBeenCalledOnce()
    fireEvent.click(link, { ctrlKey: true })
    expect(activate).toHaveBeenCalledOnce()
    fireEvent.click(view.getByRole('button', { name: 'source' }))
    expect(openFile).toHaveBeenCalledExactlyOnceWith('src/a.ts', undefined)
  })

  it('keeps native new-tab behavior without an activation handler, also while streaming', () => {
    const view = render(
      <MarkdownDelegateProvider resolveLink={resolver()}>
        <MarkdownText text="[Water](/dataset/ds-1)" streaming />
      </MarkdownDelegateProvider>,
    )
    const link = view.getByRole('link', { name: 'Water' })
    expect(link.getAttribute('href')).toBe('https://catalogue.example/dataset/ds-1')
    expect(fireEvent.click(link)).toBe(true)
  })

  it('renders plain text for a resolved destination that is not HTTP(S)', () => {
    const view = render(
      <MarkdownDelegateProvider resolveLink={() => ({ href: 'javascript:alert(1)' })}>
        <MarkdownText text="[Water](/dataset/ds-1)" />
      </MarkdownDelegateProvider>,
    )
    expect(view.queryByRole('link')).toBeNull()
    expect(view.getByText('Water')).toBeTruthy()
  })
})
