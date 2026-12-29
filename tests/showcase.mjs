import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
})
try {
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [844, 390],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(process.argv[2] || 'http://localhost:4173/')
    await page.locator('.panorama img').waitFor()
    await page.evaluate(() => document.fonts.ready)
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
    const button = (name) => page.getByRole('button', { name, exact: true })
    await button('Browse all 19').click()
    await button('Travel').click()
    await page
      .getByRole('dialog')
      .getByText('Road Trip', { exact: true })
      .click()
    await page.locator('.caption').getByText('Road Trip').waitFor()
    await button('View slide by slide').click()
    await button('Next slide').click()
    await page.getByAltText('Road Trip slide 2').waitFor()
    await button('Close').click()
    await page.evaluate(() => {
      const stage = document.querySelector('.panorama')
      window.blanks = 0
      window.sampler = setInterval(() => {
        const base = stage.firstElementChild
        if (!base?.naturalWidth || getComputedStyle(base).opacity !== '1')
          window.blanks++
      }, 10)
    })
    for (let i = 0; i < 21; i++) await button('Next template').click()
    await page.locator('.caption').getByText('Café Crawl').waitFor()
    await page.waitForFunction(
      () => document.querySelectorAll('.panorama img').length === 1,
    )
    assert.equal(
      await page.evaluate(() => {
        clearInterval(window.sampler)
        return window.blanks
      }),
      0,
    )
    const effects = await page.locator('.tabs button').allTextContents()
    assert.equal(effects.length, 7)
    for (const i of [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1, 0]) {
      await page.evaluate((i) => {
        const el = document.querySelector('#text')
        scrollTo({
          top:
            el.offsetTop +
            ((el.offsetHeight - el.firstChild.offsetHeight) * (i + 0.5)) / 7,
          behavior: 'instant',
        })
      }, i)
      await page
        .getByRole('button', { name: effects[i], pressed: true, exact: true })
        .waitFor()
    }
    assert.deepEqual(errors, [])
    console.log('Passed', width, height)
    await page.close()
  }
} finally {
  await browser.close()
}
