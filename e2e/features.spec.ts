import { expect, test, type Page } from '@playwright/test'

/** The tools (Convert, Diff, Query…) sit in the Tools menu next to the view tabs. */
async function openTool(page: Page, name: string) {
  await page.locator('.tools-tab').click()
  await page.getByRole('menuitem', { name }).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('last document comes back after reload, and Clear removes it', async ({ page }) => {
  await page.locator('.cm-content').click()
  await page.keyboard.insertText('{"kept": true}')
  await page.waitForTimeout(600)
  await page.reload()
  await expect(page.locator('.cm-content')).toHaveText('{"kept": true}')
  await page.getByRole('button', { name: 'Clear' }).click()
  await page.waitForTimeout(600)
  await page.reload()
  await expect(page.getByTestId('status')).toHaveText('Paste, type or open JSON')
})

test('tree search filters rows and copies a path', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.getByRole('button', { name: 'Sample' }).click()
  await page.getByRole('tab', { name: 'Tree' }).click()
  await page.getByLabel('Search tree').fill('T-902')
  const tree = page.getByTestId('tree')
  await expect(page.getByText('1 match', { exact: true })).toBeVisible()
  await expect(tree).toContainText('"T-902"')
  await expect(tree).not.toContainText('T-901')
  await expect(tree).not.toContainText('Ravi Kumar')
  const row = tree.locator('.t-hit')
  await row.hover()
  await row.getByRole('button', { name: 'Copy path' }).click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('$.trips[1].id')
})

test('converts to TypeScript interfaces', async ({ page }) => {
  await page.getByRole('button', { name: 'Sample' }).click()
  await openTool(page, 'Convert')
  await page.getByRole('button', { name: 'TS', exact: true }).click()
  const out = page.getByTestId('convert-out')
  await expect(out).toContainText('export interface Root {')
  await expect(out).toContainText('trips: Trip[]')
  await expect(out).toContainText('promo: null')
})
