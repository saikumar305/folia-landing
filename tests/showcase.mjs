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
    // Pick a cover manually, then travel through the same transition both ways.
    assert.equal(await page.getByText('Paper cutouts').count(), 0)
    await page.evaluate(() => {
      const hero = document.querySelector('.hero')
      scrollTo({
        top: Math.max(0, hero.offsetHeight - innerHeight),
        behavior: 'instant',
      })
    })
    const cover = page.locator('.reel button').first()
    const position = () =>
      cover.evaluate((el) => el.getBoundingClientRect().left)
    const waitForGlide = async () => {
      const left = await position()
      await page.waitForFunction(
        (x) =>
          document.querySelector('.reel button').getBoundingClientRect().left <
          x - 5,
        left,
        { timeout: 4500 },
      )
    }
    await waitForGlide()
    await page.locator('.reel').hover()
    const pausedAt = await position()
    await page.waitForTimeout(300)
    assert.equal(await position(), pausedAt)
    await page.mouse.down()
    await page.mouse.move(width / 2 - 135, height * 0.56, { steps: 5 })
    await page.mouse.up()
    await page.mouse.move(1, 1)
    await page.waitForTimeout(850)
    assert.ok((await position()) < pausedAt - 45)
    await waitForGlide()
    await button('Pause carousel').tap()
    const stopped = await position()
    await page.waitForTimeout(300)
    assert.equal(await position(), stopped)
    await button('Show Amalfi').click()
    await page.waitForFunction(
      () =>
        document
          .querySelector('[aria-label="Show Amalfi"]')
          .getAttribute('aria-pressed') === 'true',
    )
    await button('Next cover').click({ timeout: 4500 })
    await page
      .locator('.caption')
      .getByText('New Drop')
      .waitFor({ state: 'attached' })
    const scrollToPhase = (phase) =>
      page.evaluate((fraction) => {
        const node = document.querySelector('#templates')
        const reel = document.querySelector('.reel').getBoundingClientRect()
        const hero = document.querySelector('.hero')
        const start = Math.max(
          0,
          scrollY + reel.top + 0.39 * reel.height - innerHeight * 0.66,
          hero.offsetHeight - innerHeight + 24,
        )
        scrollTo({
          top: start + (node.offsetTop - 12 - start) * fraction,
          behavior: 'instant',
        })
      }, phase)
    for (const phase of [0.65, 1, 0.65, 0, 1]) {
      await scrollToPhase(phase)
      await page.waitForFunction(
        (phase) => {
          const reel = document.querySelector('.reel'),
            target = document.querySelector('.panorama')
          if (phase === 1)
            return (
              target.style.opacity === '1' &&
              getComputedStyle(reel.firstElementChild).visibility === 'hidden'
            )
          if (!phase)
            return (
              !reel.inert &&
              getComputedStyle(reel.firstElementChild).visibility === 'visible'
            )
          const parts = Array.from(reel.querySelectorAll('.slice')).filter(
            (x) => x.style.clipPath !== 'inset(100% 0px 0px)',
          )
          return (
            reel.inert &&
            target.style.opacity === '0' &&
            parts.some(
              (x) =>
                x.style.backgroundImage.includes('36.webp') &&
                parseFloat(x.style.clipPath.slice(6)) < 60,
            )
          )
        },
        phase,
        { timeout: 4000 },
      )
    }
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
