import { describe, expect, it } from 'vitest'
import { manualRefreshUrl, missingGameId, recoveryUrl } from '../src/lib/catalogRecovery'

const manifest = { revision: '1234567890abcdef', ids: ['skyline-shots', 'lantern-bastion'] }
describe('new game catalogue recovery', () => {
  it('only checks game and play routes with safe catalogue IDs', () => {
    expect(missingGameId('/play/skyline-shots')).toBe('skyline-shots')
    expect(missingGameId('/game/lantern-bastion/')).toBe('lantern-bastion')
    for (const p of ['/login','/play/../admin','/play/abc/def','/play/%2f','/game/abc?x=1','/play/foo--bar']) expect(missingGameId(p)).toBeNull()
  })
  it('preserves path, query and hash under a fresh catalogue URL', () => {
    const url = new URL(recoveryUrl('https://example.test/portal/?x=1#/play/skyline-shots', 'skyline-shots', manifest)!)
    expect(url.pathname).toBe('/portal/')
    expect(url.searchParams.get('catalog')).toBe(manifest.revision)
    expect(url.searchParams.get('x')).toBe('1')
    expect(url.hash).toBe('#/play/skyline-shots')
    expect(recoveryUrl(url.href, 'skyline-shots', manifest)).toBeNull()
  })
  it('does not auto-reload for missing IDs, malformed manifests or unsafe revisions', () => {
    const href = 'https://example.test/#/play/unknown'
    for (const value of [null,[],{}, { ...manifest, revision:'https://evil.example' }, { revision:manifest.revision,ids:'unknown' }, manifest]) expect(recoveryUrl(href,'unknown',value)).toBeNull()
  })
  it('offers a manually fresh URL without losing the game route or other parameters', () => {
    const url = new URL(manualRefreshUrl('https://example.test/?x=1&lja-retry=old#\/play/skyline-shots', 123))
    expect(url.searchParams.get('catalog')).toBe('123')
    expect(url.searchParams.get('lja-retry')).toBeNull()
    expect(url.searchParams.get('x')).toBe('1')
    expect(url.hash).toBe('#/play/skyline-shots')
  })
})
