import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 375, height: 812 } })

test('on a phone, Beautify is above the editor and Actions holds open, export and clear', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Try an example' }).click()

  const beautify = page.getByRole('button', { name: /Beautify/ })
  const editor = page.locator('.cm-editor')
  await expect(beautify).toBeInViewport()
  const [b, e] = [await beautify.boundingBox(), await editor.boundingBox()]
  expect(b!.y).toBeLessThan(e!.y)

  // nothing sticks out sideways
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  await page.getByRole('button', { name: 'Actions' }).click()
  for (const name of ['Open a file', 'Load from a URL', 'Export as a file', 'Clear']) {
    await expect(page.getByRole('menuitem', { name })).toBeVisible()
  }
  await page.getByRole('menuitem', { name: 'Clear' }).click()
  await expect(page.getByText('Drop a JSON file here')).toBeVisible()
})

test('on a phone, Convert shows its format buttons above the output', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Try an example' }).click()
  await page.getByRole('button', { name: 'More tools' }).click()
  await page.getByRole('tab', { name: /Convert|YAML/ }).click()
  const csv = page.getByRole('button', { name: 'CSV', exact: true })
  await expect(csv).toBeInViewport()
})

test('on a phone, the editor box expands to the full screen and closes again', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Try an example' }).click()
  const box = page.locator('.view-wrap')
  const before = await box.boundingBox()
  await page.getByRole('button', { name: 'Expand to full screen' }).click()
  const full = await box.boundingBox()
  expect(full!.height).toBeGreaterThanOrEqual(800)
  expect(full!.height).toBeGreaterThan(before!.height)
  await page.getByRole('button', { name: 'Close full screen' }).click()
  expect((await box.boundingBox())!.height).toBeLessThan(full!.height)
})

test('on a desktop the expand button is not shown', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Expand to full screen' })).toBeHidden()
})

test('on a phone, the tool tabs fold away behind a button at the end of the first row', async ({ page }) => {
  await page.goto('/')
  const convert = page.getByRole('tab', { name: 'Convert', exact: true })
  await expect(page.getByRole('tab', { name: 'Raw' })).toBeVisible()
  await expect(convert).toBeHidden()
  await page.getByRole('button', { name: 'More tools' }).click()
  await expect(convert).toBeVisible()
  await page.getByRole('tab', { name: /Compare/ }).click()
  await expect(convert).toBeHidden() // folds again after a pick
  await expect(page.getByRole('button', { name: 'More tools' })).toHaveAttribute('title', /Compare/)
})

test('on a desktop the tool tabs are always shown and there is no More tools button', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  await expect(page.getByRole('tab', { name: 'Convert', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'More tools' })).toBeHidden()
})
