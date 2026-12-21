import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'
const BASE = process.env.BASE || 'http://localhost:4173'
const results = []; const ok = (n, c, d = '') => { results.push([c ? 'PASS' : 'FAIL', n, d]); }
const browser = await chromium.launch()
const errors = []
async function newPage(opts = {}, skipIntro = true) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light', ...opts })
  const page = await ctx.newPage()
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${m.text()} @ ${page.url()}`) })
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message))
  page.on('requestfailed', (r) => errors.push('REQFAILED ' + r.url()))
  if (skipIntro) await page.addInitScript(() => sessionStorage.setItem('rk-intro', '1'))
  return page
}
// 1. Loader
{
  const p = await newPage({}, false)
  await p.goto(BASE + '/'); await p.waitForTimeout(900)
  ok('loader visible', await p.locator('.loader').count() === 1)
  await p.screenshot({ path: '/home/claude/shots/01-loader.png' })
  await p.keyboard.press('Space'); await p.waitForTimeout(1500)
  ok('loader skippable by key', await p.locator('.loader').count() === 0)
  await p.close()
}
// 2. Home dark
const p = await newPage()
await p.goto(BASE + '/'); await p.waitForTimeout(1800)
await p.screenshot({ path: '/home/claude/shots/02-hero-dark.png' })
ok('default theme is dark even when OS prefers light', (await p.locator('html').getAttribute('data-theme')) === 'dark')
ok('title', (await p.title()).includes('Radha Krishna Reddi'))
ok('H1 name', (await p.locator('h1').getAttribute('aria-label')) === 'RADHA KRISHNA REDDI')
// scroll through for lazy loading
const H = await p.evaluate(() => document.documentElement.scrollHeight)
for (let y = 0; y < H; y += 700) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(120) }
await p.waitForTimeout(800)
const imgs = await p.evaluate(() => [...document.images].filter(i => i.loading !== 'lazy' || i.getBoundingClientRect().height > 0).map(i => ({ s: i.src, ok: i.complete && i.naturalWidth > 0, w: i.getAttribute('width'), h: i.getAttribute('height'), rw: i.getBoundingClientRect().width, rh: i.getBoundingClientRect().height, nw: i.naturalWidth, nh: i.naturalHeight, obj: getComputedStyle(i).objectFit })))
const broken = imgs.filter(i => !i.ok); ok(`home images loaded (${imgs.length})`, broken.length === 0, broken.map(b => b.s).slice(0, 5).join(' '))
const distorted = imgs.filter(i => i.rw > 20 && i.rh > 20 && i.obj === 'fill' && Math.abs(i.rw / i.rh - i.nw / i.nh) / (i.nw / i.nh) > 0.03)
ok('home aspect ratios preserved', distorted.length === 0, distorted.slice(0, 3).map(d => `${d.s.split('/').pop()} ${d.rw}x${d.rh} vs ${d.nw}x${d.nh}`).join(' | '))
ok('no horizontal overflow (desktop)', await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
for (const [i, id] of ['about', 'works', 'services', 'experience', 'skills', 'showreel', 'resume', 'contact'].entries()) {
  await p.evaluate((id) => document.getElementById(id).scrollIntoView(), id); await p.waitForTimeout(700)
  await p.screenshot({ path: `/home/claude/shots/10-${id}-dark.png` })
}
// nav links
for (const label of ['About', 'Services', 'Resume', 'Contact']) {
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300)
  await p.locator('.nav a.link', { hasText: label }).click(); await p.waitForTimeout(2200)
  const id = label.toLowerCase(); const top = await p.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id)
  ok(`nav ${label} scrolls to #${id}`, Math.abs(top - 0) < 140, `top=${top}`)
}
// filters
await p.evaluate(() => document.getElementById('works').scrollIntoView()); await p.waitForTimeout(500)
await p.locator('.chip', { hasText: 'Brochures' }).first().click(); await p.waitForTimeout(600)
const bro = await p.locator('#works .card').count(); ok('home filter Brochures => 11 cards', bro === 11, String(bro))
await p.locator('.chip', { hasText: 'Certificates' }).first().click(); await p.waitForTimeout(500)
ok('home filter Certificates => 8 cards', (await p.locator('#works .card').count()) === 8)
// theme toggle
await p.locator('.theme-toggle').click(); await p.waitForTimeout(700)
ok('theme toggles to light', (await p.locator('html').getAttribute('data-theme')) === 'light')
await p.reload(); await p.waitForTimeout(1200)
ok('theme persists after reload', (await p.locator('html').getAttribute('data-theme')) === 'light')
await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(1500)
await p.screenshot({ path: '/home/claude/shots/03-hero-light.png' })
for (const id of ['about', 'works', 'services', 'contact', 'showreel']) { await p.evaluate((id) => document.getElementById(id).scrollIntoView(), id); await p.waitForTimeout(900); await p.screenshot({ path: `/home/claude/shots/11-${id}-light.png` }) }
// works page: every category
const cats = { 'conference-posters': 73, 'brochures': 11, 'final-programs': 12, 'id-cards': 10, 'certificates': 8, 'abstract-books': 7, 'branding-logos': 5, 'event-branding': 63, 'social-media': 6, 'ui-ux': 4 }
for (const [c, n] of Object.entries(cats)) {
  await p.goto(`${BASE}/works?cat=${c}`); await p.waitForTimeout(500)
  // load all
  for (let k = 0; k < 6; k++) { const b = p.locator('button.btn', { hasText: 'Load more' }); if (await b.count()) await b.click(); }
  await p.waitForTimeout(300)
  const cnt = await p.locator('main .card').count()
  ok(`works?cat=${c} shows ${n}`, cnt === n, String(cnt))
}
await p.goto(`${BASE}/works`); await p.waitForTimeout(400)
for (let k = 0; k < 12; k++) { const b = p.locator('button.btn', { hasText: 'Load more' }); if (await b.count()) await b.click(); await p.waitForTimeout(50) }
ok('works All => 199', (await p.locator('main .card').count()) === 199, String(await p.locator('main .card').count()))
// detail + lightbox (image)
await p.goto(`${BASE}/works?cat=conference-posters`); await p.waitForTimeout(500)
await p.locator('main .card a').first().click(); await p.waitForTimeout(900)
ok('detail page route', p.url().includes('/work/conference-posters/'), p.url())
await p.screenshot({ path: '/home/claude/shots/04-detail-image.png' })
await p.locator('.single button.card-media').click(); await p.waitForTimeout(600)
ok('lightbox opens', await p.locator('.lb').count() === 1)
await p.locator('.lb-stage').click({ position: { x: 700, y: 400 } }); await p.waitForTimeout(500)
const tf = await p.locator('.lb-img').evaluate(e => e.style.transform); ok('lightbox click zooms', /scale\(2\.2\)/.test(tf), tf)
await p.screenshot({ path: '/home/claude/shots/05-lightbox-zoom.png' })
await p.keyboard.press('Escape'); await p.waitForTimeout(500); ok('lightbox closes with Esc', await p.locator('.lb').count() === 0)
// detail PDF + lightbox navigation
await p.goto(`${BASE}/works?cat=brochures`); await p.waitForTimeout(500)
await p.locator('main .card a').first().click(); await p.waitForTimeout(1200)
const pages = await p.locator('.pages-grid .card').count(); ok('PDF detail shows all pages', pages > 1, String(pages))
await p.screenshot({ path: '/home/claude/shots/06-detail-pdf.png' })
await p.locator('.pages-grid .card-media').first().click(); await p.waitForTimeout(500)
await p.keyboard.press('ArrowRight'); await p.waitForTimeout(500)
ok('lightbox arrow nav', (await p.locator('.lb-top .mono').innerText()).startsWith('2 /'), await p.locator('.lb-top .mono').innerText())
await p.screenshot({ path: '/home/claude/shots/07-lightbox-pdf.png' })
await p.keyboard.press('Escape')
await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(400)
await p.locator('.pager a').last().click(); await p.waitForTimeout(800); ok('pager next works', p.url().includes('/work/brochures/'))
// all detail pages open (sample all projects via data)
const data = await (await p.request.get(BASE + '/')).text()
// 404
await p.goto(BASE + '/nope'); await p.waitForTimeout(400); ok('404 page', await p.locator('h1', { hasText: '404' }).count() === 1)
await p.goto(BASE + '/work/brochures/does-not-exist'); await p.waitForTimeout(400); ok('unknown work => 404', await p.locator('h1', { hasText: '404' }).count() === 1)
// resume
for (const u of ['/brand/Radha-Krishna-Reddi-Resume.pdf', '/video/reel-1.mp4', '/video/reel-4.mp4', '/brand/logo-full.png', '/brand/logo-mark.png', '/brand/profile.jpg']) {
  const r = await p.request.get(BASE + u); ok(`asset ${u} 200`, r.status() === 200, `${r.status()} ${r.headers()['content-type']} ${r.headers()['content-length']}`)
}
await p.goto(BASE + '/'); await p.waitForTimeout(800)
const rv = await p.locator('a', { hasText: 'View Resume' }).getAttribute('href'); const rd = await p.locator('a', { hasText: 'Download Resume' }).getAttribute('download')
ok('resume view/download links', rv.endsWith('.pdf') && !!rd, `${rv} ${rd}`)
// video
await p.evaluate(() => document.getElementById('showreel').scrollIntoView()); await p.waitForTimeout(500)
const v = await p.evaluate(async () => { const v = document.querySelector('video'); await new Promise(r => { v.addEventListener('loadedmetadata', r, { once: true }); setTimeout(r, 4000) }); return { rs: v.readyState, d: v.duration, err: v.error && v.error.code, h264: v.canPlayType('video/mp4; codecs="avc1.42E01E"') } })
ok('video metadata loads (headless chromium has no h264 => may fail here only)', v.rs >= 1, JSON.stringify(v))
await p.locator('.reel-item').nth(1).click(); await p.waitForTimeout(500)
ok('reel switching changes src', (await p.locator('video source').getAttribute('src')) === '/video/reel-2.mp4')
// contact (no key configured)
await p.evaluate(() => document.getElementById('contact').scrollIntoView()); await p.waitForTimeout(500)
await p.fill('#c-name', 'Test User'); await p.fill('#c-email', 'test@example.com'); await p.fill('#c-subject', 'Hello'); await p.fill('#c-message', 'This is a test message for the form.')
await p.locator('button', { hasText: 'Send Message' }).click(); await p.waitForTimeout(500)
ok('form without key shows honest "not connected" notice', (await p.locator('.notice.info').count()) === 1)
await p.screenshot({ path: '/home/claude/shots/08-contact-unconfigured.png' })
const hrefs = await p.evaluate(() => [...document.querySelectorAll('#contact a')].map(a => a.getAttribute('href')))
ok('mailto/tel/whatsapp/linkedin links', hrefs.some(h => h === 'mailto:reddiradhakrishna95@gmail.com') && hrefs.some(h => h?.startsWith('https://wa.me/919603224290')) && hrefs.some(h => h === 'https://www.linkedin.com/in/radha-krishna-reddi-332234258') && hrefs.some(h => h?.startsWith('tel:+919603224290')), hrefs.join(' , '))
// admin
await p.goto(BASE + '/admin'); await p.waitForTimeout(800)
ok('admin shows login + config notice', (await p.locator('.login-box').count()) === 1 && (await p.locator('.notice.info').count()) === 1)
await p.screenshot({ path: '/home/claude/shots/09-admin.png' })
// mobile
const m = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
await m.goto(BASE + '/'); await m.waitForTimeout(1800)
await m.screenshot({ path: '/home/claude/shots/20-mobile-hero.png' })
ok('mobile no horizontal overflow (home)', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), String(await m.evaluate(() => document.documentElement.scrollWidth)))
await m.locator('.menu-btn').click(); await m.waitForTimeout(600); await m.screenshot({ path: '/home/claude/shots/21-mobile-menu.png' })
await m.locator('.nav a.link', { hasText: 'Works' }).click(); await m.waitForTimeout(1000)
ok('mobile menu -> works', m.url().endsWith('/works'))
ok('mobile works no overflow', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1))
await m.screenshot({ path: '/home/claude/shots/22-mobile-works.png' })
await m.goto(BASE + '/'); await m.waitForTimeout(1000)
for (const id of ['about', 'services', 'showreel', 'contact']) { await m.evaluate((id) => document.getElementById(id).scrollIntoView(), id); await m.waitForTimeout(800); await m.screenshot({ path: `/home/claude/shots/23-mobile-${id}.png` }) }
ok('mobile no overflow after full scroll', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1))
// reduced motion
const r = await newPage({ reducedMotion: 'reduce' }, false)
await r.goto(BASE + '/'); await r.waitForTimeout(900); ok('reduced motion skips loader', (await r.locator('.loader').count()) === 0)
console.log(results.map(r => r.join(' | ')).join('\n'))
console.log('\nFAILS:', results.filter(r => r[0] === 'FAIL').length, 'of', results.length)
console.log('\nCONSOLE/NETWORK ERRORS:', errors.length); console.log([...new Set(errors)].slice(0, 15).join('\n'))
await browser.close()
