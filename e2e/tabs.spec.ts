import { expect, test, type Page } from '@playwright/test'

/** The tools (Convert, Diff, Query…) sit in the Tools menu next to the view tabs. */
async function openTool(page: Page, name: string) {
  await page.locator('.tools-tab').click()
  await page.getByRole('menuitem', { name }).click()
}

async function typeInto(page: Page, editor: ReturnType<Page['locator']>, text: string) {
  await editor.locator('.cm-content').click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(text)
}

const raw = (page: Page) => page.getByTestId('editor')

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('repair fixes broken JSON', async ({ page }) => {
  await typeInto(page, raw(page), "{name: 'Ravi', trips: [1, 2,],}")
  await expect(page.getByTestId('status')).toContainText('✗')
  await page.getByRole('button', { name: 'Repair' }).click()
  await expect(page.getByTestId('status')).toHaveText('✓ Valid JSON')
  await expect(page.locator('.cm-line').nth(1)).toHaveText('  "name": "Ravi",')
})

test('stringify escapes the document', async ({ page }) => {
  await typeInto(page, raw(page), '{"a":"x"}')
  await page.getByRole('button', { name: 'Stringify' }).click()
  await expect(page.locator('.cm-content')).toHaveText('"{\\"a\\":\\"x\\"}"')
})

test('tree view expands and collapses', async ({ page }) => {
  await page.getByRole('button', { name: 'Sample' }).click()
  await page.getByRole('tab', { name: 'Tree' }).click()
  const tree = page.getByTestId('tree')
  await expect(tree).toContainText('driver')
  await expect(tree).toContainText('"Ravi Kumar"')
  const trips = tree.getByRole('button', { name: /trips: \[/ })
  await expect(trips).toHaveAttribute('aria-expanded', 'true')
  await trips.click()
  await expect(trips).toHaveAttribute('aria-expanded', 'false')
  await expect(tree).not.toContainText('T-901')
})

test('tree view shows an error message for invalid JSON', async ({ page }) => {
  await typeInto(page, raw(page), '{bad')
  await page.getByRole('tab', { name: 'Tree' }).click()
  await expect(page.getByText('Fix the JSON error first')).toBeVisible()
})

test('diff lists added, removed and changed values', async ({ page }) => {
  await openTool(page, 'Diff')
  await typeInto(page, page.getByTestId('diff-left'), '{"a":1,"b":2,"c":{"d":3}}')
  await typeInto(page, page.getByTestId('diff-right'), '{"a":1,"c":{"d":4},"e":5}')
  const out = page.getByTestId('diff-out')
  await expect(out.locator('.d-removed')).toContainText('$.b')
  await expect(out.locator('.d-changed')).toContainText('$.c.d3 → 4')
  await expect(out.locator('.d-added')).toContainText('$.e5')
  await expect(page.locator('.side')).toContainText('Added1')
})

test('diff says when documents are the same', async ({ page }) => {
  await openTool(page, 'Diff')
  await typeInto(page, page.getByTestId('diff-left'), '{"a":1,"b":2}')
  await typeInto(page, page.getByTestId('diff-right'), '{"b":2,"a":1}')
  await expect(page.getByTestId('diff-out')).toHaveText('✓ No differences')
})

test('convert shows YAML, CSV and XML and exports the right file', async ({ page }) => {
  await page.getByRole('button', { name: 'Sample' }).click()
  await openTool(page, 'Convert')
  const out = page.getByTestId('convert-out')
  await expect(out).toContainText('name: Ravi Kumar')

  await page.getByRole('button', { name: 'CSV', exact: true }).click()
  await expect(out).toContainText('id,fare,status,distanceKm')

  await page.getByRole('button', { name: 'XML', exact: true }).click()
  await expect(out).toContainText('<name>Ravi Kumar</name>')

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: /Export/ }).click()
  expect((await download).suggestedFilename()).toBe('data.xml')
})

test('handles a 5 MB document', async ({ page }) => {
  const big = JSON.stringify(
    Array.from({ length: 25000 }, (_, i) => ({ id: i, name: `Driver ${i}`, rating: 4.5, trips: [i, i + 1], note: 'x'.repeat(100) })),
  )
  expect(big.length).toBeGreaterThan(4_000_000)
  const start = Date.now()
  await page.getByTestId('file-input').setInputFiles({ name: 'big.json', mimeType: 'application/json', buffer: Buffer.from(big) })
  await expect(page.getByTestId('status')).toHaveText('✓ Valid JSON', { timeout: 10000 })
  await page.getByRole('button', { name: 'Beautify' }).click()
  await expect(page.locator('.side')).toContainText('Array (25000)')
  await page.getByRole('tab', { name: 'Tree' }).click()
  await expect(page.getByText(/Show 200 more/)).toBeVisible()
  expect(Date.now() - start).toBeLessThan(10000)
})
