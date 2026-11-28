import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { Resvg } from '@resvg/resvg-js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const { routes, notFoundRoute } = await import(
  pathToFileURL(resolve(root, 'dist/.server/entry-server.js')).href
)
const logo = (await readFile(resolve(root, 'public/brand/omniswitch-mark.svg'), 'utf8')).replace(
  /<\/?svg[^>]*>|<title>.*?<\/title>/g,
  '',
)
const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
function wrap(text, length = 32) {
  const lines = ['']
  for (const word of text.split(' ')) {
    if ((lines.at(-1) + ' ' + word).trim().length > length && lines.at(-1)) lines.push(word)
    else lines[lines.length - 1] = `${lines.at(-1)} ${word}`.trim()
  }
  return lines
}
function homeCard(title) {
  const lines = wrap(title, 23)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#f8f6f0"/>
    <g transform="translate(76 53) scale(.77)">${logo}</g>
    <text x="139" y="92" font-family="DejaVu Sans" font-size="32" fill="#232127" font-weight="600">OmniSwitch</text>
    <text x="1123" y="90" text-anchor="end" font-family="DejaVu Sans" font-size="22" fill="#514e55">Self-hosted AI and MCP gateway</text>
    ${lines.map((line, index) => `<text x="76" y="${238 + 90 * index}" font-family="DejaVu Sans" font-size="76" fill="${index === lines.length - 1 ? '#7542bf' : '#232127'}" font-weight="600" letter-spacing="-2">${escape(line)}</text>`).join('')}
    <rect x="76" y="391" width="1048" height="115" rx="12" fill="#f0ebe1" stroke="#ddd5c7"/>
    <text x="101" y="431" font-family="DejaVu Sans" font-size="18" fill="#514e55">Local failover demo</text>
    <text x="101" y="476" font-family="DejaVu Sans Mono" font-size="25" fill="#232127">support-chat</text>
    <line x1="346" y1="415" x2="346" y2="483" stroke="#d6cec0"/>
    <text x="385" y="459" font-family="DejaVu Sans" font-size="27" fill="#232127">Primary</text>
    <rect x="520" y="428" width="74" height="40" rx="8" fill="#f7e7e2"/>
    <text x="557" y="456" text-anchor="middle" font-family="DejaVu Sans Mono" font-size="23" fill="#8a352b">503</text>
    <path d="M635 448h84m-12-12 12 12-12 12" fill="none" stroke="#7542bf" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="765" y="459" font-family="DejaVu Sans" font-size="27" fill="#232127">Backup</text>
    <rect x="895" y="428" width="74" height="40" rx="8" fill="#e2ede2"/>
    <text x="932" y="456" text-anchor="middle" font-family="DejaVu Sans Mono" font-size="23" fill="#28553a">200</text>
    <line x1="76" y1="549" x2="1124" y2="549" stroke="#ddd5c7"/>
    <text x="76" y="584" font-family="DejaVu Sans Mono" font-size="21" fill="#514e55">omniswitch.dev</text>
    <text x="1123" y="584" text-anchor="end" font-family="DejaVu Sans" font-size="20" fill="#514e55">Simulated outage · Mock providers</text>
  </svg>`
}

function pageCard(title) {
  const lines = wrap(title)
  const fontSize = lines.length > 3 ? 48 : 58
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#fcfcfd"/>
    <rect x="38" y="38" width="1124" height="554" rx="8" fill="none" stroke="#e3e2e8"/>
    <g transform="translate(78 62) scale(.76)">${logo}</g>
    <text x="149" y="107" font-family="DejaVu Sans" font-size="33" fill="#242329" font-weight="600">OmniSwitch</text>
    <text x="1120" y="104" text-anchor="end" font-family="DejaVu Sans Mono" font-size="14" fill="#65636f">OS / OPEN SOURCE</text>
    <circle cx="85" cy="184" r="4" fill="#7542bf"/><text x="102" y="189" font-family="DejaVu Sans Mono" font-size="13" fill="#65636f" letter-spacing="1">SELF-HOSTED AI GATEWAY</text>
    ${lines.map((line, index) => `<text x="77" y="${275 + index * (fontSize + 10)}" font-family="DejaVu Sans" font-size="${fontSize}" fill="${index === lines.length - 1 ? '#7542bf' : '#242329'}" font-weight="600" letter-spacing="-2">${escape(line)}</text>`).join('')}
    <line x1="80" y1="518" x2="1120" y2="518" stroke="#e3e2e8"/>
    <text x="80" y="555" font-family="DejaVu Sans Mono" font-size="17" fill="#65636f">omniswitch.dev</text>
    <text x="1120" y="555" text-anchor="end" font-family="DejaVu Sans Mono" font-size="13" fill="#7542bf">SELF-HOSTED / PUBLIC BETA</text>
  </svg>`
}
for (const route of [...routes, notFoundRoute]) {
  const title = route.socialTitle || route.title.replace(/\s*[|—]\s*OmniSwitch$/, '')
  const svg = route.path === '/' ? homeCard(title) : pageCard(title)
  const image = new Resvg(svg, {
    font: { loadSystemFonts: true, defaultFontFamily: 'DejaVu Sans' },
  })
    .render()
    .asPng()
  const filename = resolve(root, 'public', route.ogImage.slice(1))
  await mkdir(dirname(filename), { recursive: true })
  await writeFile(filename, image)
}
console.log(`Generated ${routes.length + 1} social images at 1200 × 630`)
