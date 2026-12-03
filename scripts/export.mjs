import { strict as assert } from 'node:assert'
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import JSZip from 'jszip'
import { PDFDocument } from 'pdf-lib'
import { chromium } from 'playwright'
import PptxGenJS from 'pptxgenjs'

const canvas = { width: 1280, height: 720 }
const slideInches = { w: 40 / 3, h: 7.5 }
const screenshotScale = 2
const usage = [
  'Usage: node export.mjs --input deck.html [--out-dir directory]',
  '  [--format both|pdf|pptx] [--selector CSS] [--browser executable]',
  '  [--preview-dir directory]',
  'Defaults: both formats, input directory, and [data-slide] per page.',
].join('\n')

async function verifyPdf(bytes, slideCount) {
  const pdf = await PDFDocument.load(bytes)
  assert.equal(pdf.getPageCount(), slideCount, 'PDF page count differs from HTML slide count')
  for (const [index, slide] of pdf.getPages().entries()) {
    const { width, height } = slide.getSize()
    assert(Math.abs(width - 960) < 0.5 && Math.abs(height - 540) < 0.5,
      'Wrong PDF page size on page ' + (index + 1) + ': ' + width + ' × ' + height)
  }
}

async function makePptx(page, slides, slideCount, previewDir, wantPptx) {
  // Capture the same print layout used by page.pdf().
  const deck = new PptxGenJS()
  deck.defineLayout({ name: 'HTML_16_9', width: slideInches.w, height: slideInches.h })
  deck.layout = 'HTML_16_9'
  deck.title = await page.title()

  if (previewDir) await mkdir(previewDir, { recursive: true })
  for (let index = 0; index < slideCount; index += 1) {
    const slide = slides.nth(index)
    const png = await slide.screenshot({ type: 'png', animations: 'disabled', scale: 'device' })
    assert(Math.abs(png.readUInt32BE(16) - canvas.width * screenshotScale) <= 1
      && Math.abs(png.readUInt32BE(20) - canvas.height * screenshotScale) <= 1,
      'Unexpected PNG size on slide ' + (index + 1))
    if (previewDir) {
      const pageNumber = String(index + 1).padStart(2, '0')
      await writeFile(join(previewDir, 'slide-' + pageNumber + '.png'), png)
    }
    if (wantPptx) {
      const heading = await slide.locator('h1, h2, h3').first().textContent({ timeout: 1000 })
        .catch(() => null)
      deck.addSlide().addImage({
        data: 'data:image/png;base64,' + png.toString('base64'),
        x: 0, y: 0, ...slideInches, altText: heading?.trim() || 'Slide ' + (index + 1),
      })
    }
  }

  if (!wantPptx) return null
  const bytes = await deck.write({ outputType: 'nodebuffer', compression: true })
  const zip = await JSZip.loadAsync(bytes)
  const files = Object.keys(zip.files)
  const slideXml = files.filter(name => /^ppt\/slides\/slide\d+\.xml$/.test(name))
  assert.equal(slideXml.length, slideCount, 'PPTX page count differs from HTML slide count')
  for (const name of slideXml) {
    assert((await zip.file(name).async('string')).includes('<p:pic>'), 'PPTX slide has no picture: ' + name)
  }
  const presentation = await zip.file('ppt/presentation.xml').async('string')
  const dimensions = presentation.match(/<p:sldSz\s+cx="(\d+)"\s+cy="(\d+)"/)
  assert(dimensions && Math.abs(Number(dimensions[1]) / Number(dimensions[2]) - 16 / 9) < 0.0001,
    'PPTX slide size is not 16:9')
  return bytes
}

async function main() {
  const { values: options } = parseArgs({ options: {
    input: { type: 'string' },
    'out-dir': { type: 'string' },
    format: { type: 'string', default: 'both' },
    selector: { type: 'string', default: '[data-slide]' },
    browser: { type: 'string' },
    'preview-dir': { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  } })
  if (options.help) {
    console.log(usage)
    return
  }
  assert(options.input, 'Supply --input.\n' + usage)
  assert(['both', 'pdf', 'pptx'].includes(options.format), 'Use --format both, pdf, or pptx.')
  const input = resolve(options.input)
  const extension = extname(input)
  assert(/^\.html?$/i.test(extension) && (await stat(input)).isFile(), 'Input must be a local HTML file.')
  const outDir = resolve(options['out-dir'] || dirname(input))
  const previewDir = options['preview-dir'] && resolve(options['preview-dir'])
  const filename = basename(input, extension)
  const wantPdf = options.format !== 'pptx'
  const wantPptx = options.format !== 'pdf'
  const executable = options.browser || process.env.LIUBA_CHROMIUM_EXECUTABLE || process.env.COSS_CHROMIUM_EXECUTABLE
  const browser = await chromium.launch({
    headless: true,
    ...(executable && { executablePath: resolve(executable) }),
  })

  let pdf
  let pptx
  let slideCount
  try {
    const page = await browser.newPage({ viewport: canvas, deviceScaleFactor: screenshotScale, offline: true })
    page.setDefaultTimeout(20000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('requestfailed', request => {
      if (request.failure()?.errorText !== 'net::ERR_ABORTED') {
        errors.push(request.resourceType() + ' failed: ' + request.url().slice(0, 160))
      }
    })
    await page.emulateMedia({ media: 'print', reducedMotion: 'reduce' })
    await page.goto(pathToFileURL(input).href, { waitUntil: 'load' })

    const slides = page.locator(options.selector)
    slideCount = await slides.count()
    assert(slideCount > 0, 'No slides match ' + options.selector)
    await slides.evaluateAll(async elements => {
      const images = elements.flatMap(element => [...element.querySelectorAll('img')])
      for (const image of images) image.loading = 'eager'
      await Promise.all(images.map(async image => {
        try {
          await image.decode()
        } catch {
          throw new Error('Unreadable slide image: ' + (image.getAttribute('src') || '').slice(0, 160))
        }
      }))
      await document.fonts.ready
    })

    const boxes = await slides.evaluateAll(elements => elements.map(element => {
      const rect = element.getBoundingClientRect()
      return {
        width: rect.width,
        height: rect.height,
        overflowX: element.scrollWidth - element.clientWidth,
        overflowY: element.scrollHeight - element.clientHeight,
      }
    }))
    for (const [index, box] of boxes.entries()) {
      assert(Math.abs(box.width - canvas.width) < 0.25 && Math.abs(box.height - canvas.height) < 0.25,
        'Slide ' + (index + 1) + ' must be a visible 1280 × 720 box in print mode. Found '
        + box.width + ' × ' + box.height + '.')
      assert(box.overflowX <= 2 && box.overflowY <= 2,
        'Slide ' + (index + 1) + ' overflows its 1280 × 720 canvas. Check layout before exporting.')
    }

    if (wantPdf) {
      pdf = await page.pdf({
        printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false, tagged: true,
      })
      await verifyPdf(pdf, slideCount)
    }
    if (wantPptx || previewDir) {
      pptx = await makePptx(page, slides, slideCount, previewDir, wantPptx)
    }
    assert(!errors.length, errors.join('\n'))
  } finally {
    await browser.close()
  }

  await mkdir(outDir, { recursive: true })
  for (const [suffix, bytes] of [['pdf', pdf], ['pptx', pptx]]) {
    if (!bytes) continue
    const path = join(outDir, filename + '.' + suffix)
    await writeFile(path, bytes)
    console.log(path)
  }
  console.log('Verified ' + slideCount + ' slide(s) at 16:9.')
}

main().catch(error => {
  console.error(error.message)
  if (error.message.includes('Executable doesn\'t exist')) {
    console.error('Run npx playwright install chromium in the scripts directory, or pass --browser.')
  }
  process.exitCode = 1
})