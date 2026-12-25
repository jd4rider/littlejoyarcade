import {describe,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
describe('arcade no-ad-break boundary', () => {
  it('keeps site ownership verification without loading display ad code in the play portal', () => {
    const index = read('../index.html')
    const publisher = index.match(/name="google-adsense-account" content="ca-(pub-\d+)"/)?.[1]
    expect(publisher).toBeTruthy()
    expect(read('../public/ads.txt')).toContain(`google.com, ${publisher}, DIRECT,`)
    expect(index).not.toMatch(/<script[^>]*src=["'][^"']*(googlesyndication|adsbygoogle|doubleclick)/i)
  })
  it('shares crawlable privacy, support and terms content', () => {
    const pages = JSON.parse(read('../src/data/site-info.json'))
    for (const slug of ['privacy','support','terms']) {
      expect(pages[slug].title).toBeTruthy()
      expect(pages[slug].sections.length).toBeGreaterThan(1)
    }
    expect(pages.privacy.sections.find(s => s.heading === 'Analytics and advertising').body.join(' ')).toContain('do not load Google display advertising code')
  })
})
