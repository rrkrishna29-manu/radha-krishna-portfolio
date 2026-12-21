// Tests the contact form against a mocked Web3Forms endpoint. Build with a dummy key first:
//   VITE_WEB3FORMS_ACCESS_KEY=TEST-KEY npx vite build --outDir /tmp/dist-test && npx vite preview --outDir /tmp/dist-test --port 4174
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'
const BASE = 'http://localhost:4174'; const R = []; const ok = (n, c, d = '') => R.push([c ? 'PASS' : 'FAIL', n, d])
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
await ctx.addInitScript(() => sessionStorage.setItem('rk-intro', '1'))
const p = await ctx.newPage()
let calls = []; let mode = 'success'
await p.route('https://api.web3forms.com/submit', async (route) => {
  const req = route.request(); calls.push({ method: req.method(), body: JSON.parse(req.postData() || '{}'), ct: req.headers()['content-type'] })
  if (mode === 'success') { await new Promise(r => setTimeout(r, 900)); return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, message: 'Email sent successfully!' }) }) }
  if (mode === 'apierror') return route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Invalid access key' }) })
  if (mode === 'html500') return route.fulfill({ status: 500, contentType: 'text/html', body: '<h1>oops</h1>' })
  if (mode === 'network') return route.abort('failed')
})
await p.goto(BASE + '/'); await p.evaluate(() => document.getElementById('contact').scrollIntoView()); await p.waitForTimeout(800)
const fill = async () => { await p.fill('#c-name', 'Asha Verma'); await p.fill('#c-email', 'asha@example.com'); await p.fill('#c-subject', 'Brochure design enquiry'); await p.fill('#c-message', 'Hello, I would like a quote for a conference brochure.') }
const send = () => p.locator('button', { hasText: /Send Message|Sending/ })
// success + loading
await fill(); await send().click(); await p.waitForTimeout(250)
ok('loading state: button shows "Sending…" and is disabled', (await send().innerText()).includes('Sending') && await send().isDisabled())
await p.waitForTimeout(1200)
ok('success notice shown', await p.locator('.notice.ok').count() === 1, await p.locator('.notice.ok').innerText().catch(() => ''))
ok('form cleared after success', (await p.inputValue('#c-name')) === '' && (await p.inputValue('#c-message')) === '')
ok('button re-enabled', await p.locator('button', { hasText: 'Send Message' }).isEnabled())
const c = calls[0]
ok('POST to web3forms /submit as JSON', c.method === 'POST' && c.ct.includes('application/json'))
ok('payload has access_key from env', c.body.access_key === 'TEST-KEY')
ok('payload name/email/subject/message correct', c.body.name === 'Asha Verma' && c.body.email === 'asha@example.com' && c.body.subject === 'Brochure design enquiry' && c.body.message.startsWith('Hello, I would like'), JSON.stringify(c.body))
ok('exactly one request sent', calls.length === 1)
await p.screenshot({ path: '/home/claude/shots/30-contact-success.png' })
// API error
mode = 'apierror'; await fill(); await send().click(); await p.waitForTimeout(600)
ok('API error notice shows server message + mailto fallback', await p.locator('.notice.err').count() === 1 && (await p.locator('.notice.err').innerText()).includes('Invalid access key'))
ok('form values kept after error', (await p.inputValue('#c-name')) === 'Asha Verma')
await p.screenshot({ path: '/home/claude/shots/31-contact-error.png' })
// non-JSON 500
mode = 'html500'; await send().click(); await p.waitForTimeout(600)
ok('non-JSON 500 handled', (await p.locator('.notice.err').innerText()).includes('500'))
// network failure
mode = 'network'; await send().click(); await p.waitForTimeout(600)
ok('network failure handled', (await p.locator('.notice.err').innerText()).includes('Network error'))
// honeypot
calls = []; mode = 'success'; await p.evaluate(() => { document.querySelector('input[name=botcheck]').value = 'spam' }); await send().click(); await p.waitForTimeout(400)
ok('honeypot blocks request', calls.length === 0)
// required validation
await p.reload(); await p.evaluate(() => document.getElementById('contact').scrollIntoView()); await p.waitForTimeout(500); calls = []
await send().click(); await p.waitForTimeout(300); ok('empty form not submitted (HTML validation)', calls.length === 0)
console.log(R.map(r => r.join(' | ')).join('\n')); console.log('FAILS:', R.filter(r => r[0] === 'FAIL').length, 'of', R.length)
await b.close()
