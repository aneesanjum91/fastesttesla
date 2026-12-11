import { describe, it, expect } from 'vitest'
import {
  parseSize, normalizeAd, isConfigured, creativeHtml, recommendedSizes, effectiveSize,
  cleanSpacing, cleanAppearance, cleanLayout, appearanceCss, positionInfo, hasSpacing, DEFAULT_APPEARANCE,
} from '../../lib/ads'

describe('parseSize', () => {
  it.each([['728x90', [728, 90]], ['728×90', [728, 90]], [' 468 X 60 ', [468, 60]], ['320*50', [320, 50]]])('%s', (i, o) => expect(parseSize(i as string)).toEqual(o))
  it.each([[''], [null], [undefined], ['abc'], ['7x9'], ['728']])('rejects %s', (i) => expect(parseSize(i as any)).toBeNull())
})

describe('normalizeAd / isConfigured', () => {
  it('treats html-without-code-but-with-image as banner', () => expect(normalizeAd({ format: 'html', snippet: '', mediaUrl: '/a.png' }).format).toBe('banner'))
  it('keeps html when it has a snippet', () => expect(normalizeAd({ format: 'html', snippet: '<b>x</b>', mediaUrl: '/a.png' }).format).toBe('html'))
  it('banner/video need mediaUrl', () => { expect(isConfigured({ format: 'banner', mediaUrl: '' })).toBe(false); expect(isConfigured({ format: 'video', mediaUrl: '/v.mp4' })).toBe(true) })
  it('native needs a title', () => { expect(isConfigured({ format: 'native', native: { title: ' ' } })).toBe(false); expect(isConfigured({ format: 'native', native: { title: 'Hi' } })).toBe(true) })
  it('html needs a snippet', () => { expect(isConfigured({ format: 'html', snippet: '  ' })).toBe(false); expect(isConfigured({ format: 'html', snippet: 'x' })).toBe(true) })
  it('empty ad is not configured', () => expect(isConfigured({})).toBe(false))
})

describe('creativeHtml (XSS)', () => {
  it('escapes quotes in banner alt/name', () => expect(creativeHtml({ format: 'banner', mediaUrl: '/a.png', name: '"><script>x</script>' })).not.toContain('<script>'))
  it('drops javascript: media URL', () => expect(creativeHtml({ format: 'banner', mediaUrl: 'javascript:alert(1)' })).not.toContain('javascript:'))
  it('drops javascript: click URL', () => expect(creativeHtml({ format: 'banner', mediaUrl: '/a.png', clickUrl: 'javascript:alert(1)' })).not.toContain('javascript:'))
  it('drops data: URLs', () => expect(creativeHtml({ format: 'banner', mediaUrl: 'data:text/html,<script>1</script>' })).not.toContain('data:'))
  it('allows https and relative URLs', () => { expect(creativeHtml({ format: 'banner', mediaUrl: 'https://x.io/a.png' })).toContain('https://x.io/a.png'); expect(creativeHtml({ format: 'banner', mediaUrl: '/a.png' })).toContain('/a.png') })
  it('escapes native title/excerpt/sponsor', () => {
    const h = creativeHtml({ format: 'native', native: { title: '<img onerror=1>', excerpt: '<b>', sponsorName: '<i>' } })
    expect(h).not.toContain('<img onerror'); expect(h).not.toContain('<b>'); expect(h).not.toContain('<i>')
  })
  it('html format returns the snippet unchanged (it is sandboxed in an iframe by AdSlot)', () => expect(creativeHtml({ format: 'html', snippet: '<b>x</b>' })).toBe('<b>x</b>'))
  it('video has autoplay muted loop', () => expect(creativeHtml({ format: 'video', mediaUrl: '/v.mp4' })).toMatch(/autoplay muted loop/))
})

describe('recommendedSizes / effectiveSize', () => {
  const rec = recommendedSizes('Top Leaderboard (ATF — Desktop 728×90 / Tablet 468×60 / Mobile 320×50)')
  it('parses all 3 devices from the position name', () => expect(rec).toEqual({ desktop: [728, 90], tablet: [468, 60], mobile: [320, 50] }))
  it('missing devices -> null', () => expect(recommendedSizes('Sidebar Box (571×483)')).toEqual({ desktop: null, tablet: null, mobile: null }))
  it('own size wins', () => expect(effectiveSize({ mobile: '300x100' }, rec, 'mobile')).toEqual([300, 100]))
  it('falls back to desktop size, then recommendation', () => {
    expect(effectiveSize({ desktop: '970x90' }, rec, 'tablet')).toEqual([970, 90])
    expect(effectiveSize({}, rec, 'tablet')).toEqual([468, 60])
  })
})

describe('cleanSpacing / cleanAppearance / cleanLayout', () => {
  it('clamps to 0..80 and rounds', () => expect(cleanSpacing({ padX: 999, padY: -5, marginX: 3.6, marginY: NaN as any })).toEqual({ padX: 80, padY: 0, marginX: 4, marginY: 0 }))
  it('defaults for missing', () => expect(cleanSpacing(null)).toEqual({ padX: 0, padY: 0, marginX: 0, marginY: 0 }))
  it('rejects non-hex colours (CSS injection)', () => {
    const a = cleanAppearance({ borderColor: 'red;} body{display:none', background: 'url(javascript:1)' })
    expect(a.borderColor).toBe(DEFAULT_APPEARANCE.borderColor); expect(a.background).toBe('transparent')
  })
  it('accepts #abc, #aabbcc and transparent', () => {
    expect(cleanAppearance({ borderColor: '#abc' }).borderColor).toBe('#abc')
    expect(cleanAppearance({ background: '#AABBCC' }).background).toBe('#AABBCC')
    expect(cleanAppearance({ background: 'TRANSPARENT' }).background).toBe('transparent')
  })
  it('rejects unknown enums', () => { const a = cleanAppearance({ borderStyle: 'groove' as any, shadow: 'xl' as any }); expect(a.borderStyle).toBe('none'); expect(a.shadow).toBe('none') })
  it('border width/radius clamped', () => { const a = cleanAppearance({ borderWidth: 99, borderRadius: 999 }); expect([a.borderWidth, a.borderRadius]).toEqual([12, 60]) })
  it('cleanLayout fills all devices', () => expect(Object.keys(cleanLayout(undefined))).toEqual(['desktop', 'tablet', 'mobile']))
})

describe('appearanceCss / hasSpacing / positionInfo', () => {
  it('default appearance produces no css', () => expect(appearanceCss(null)).toEqual({}))
  it('border only when style != none and width > 0', () => {
    expect(appearanceCss({ borderStyle: 'solid', borderWidth: 0 })).toEqual({})
    expect(appearanceCss({ borderStyle: 'solid', borderWidth: 2, borderColor: '#fff' }).border).toBe('2px solid #fff')
  })
  it('shadow maps to a box-shadow', () => expect(appearanceCss({ shadow: 'md' }).boxShadow).toContain('rgba'))
  it('hasSpacing detects any non-zero value', () => { const l = cleanLayout({ tablet: { padX: 4 } }); expect(hasSpacing(l, ['padX'])).toBe(true); expect(hasSpacing(l, ['marginX'])).toBe(false) })
  it('positionInfo names standard sizes', () => { expect(positionInfo(728, 90).name).toBe('Leaderboard'); expect(positionInfo(1, 1).name).toBe('Custom size') })
})
