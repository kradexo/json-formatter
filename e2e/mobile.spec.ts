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
  await page.getByRole('tab', { name: /Convert|YAML/ }).click()
  const csv = page.getByRole('button', { name: 'CSV', exact: true })
  await expect(csv).toBeInViewport()
})
