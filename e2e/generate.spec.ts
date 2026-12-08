import { expect, test, type Page } from '@playwright/test'

/** The tools (Convert, Diff, Query…) sit in the Tools menu next to the view tabs. */
async function openTool(page: Page, name: string) {
  await page.locator('.tools-tab').click()
  await page.getByRole('menuitem', { name }).click()
}

async function typeJson(page: Page, text: string) {
  await page.locator('.cm-content').first().click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(text)
}

test('makes 50 records shaped like my JSON and opens them in Raw', async ({ page }) => {
  await page.goto('/')
  await typeJson(page, '{"id": 7, "name": "Asha Rao", "email": "asha@example.com"}')
  await openTool(page, 'Generate')
  await page.getByRole('button', { name: '50', exact: true }).click()
  await expect(page.getByTestId('generate-out')).toContainText('50 records shaped like the Raw tab JSON')
  await page.getByRole('button', { name: 'Open in Raw' }).click()
  await expect(page.getByRole('tab', { name: 'Raw' })).toHaveAttribute('aria-selected', 'true')
  const text = await page.evaluate(() => (document.querySelector('.cm-content') as HTMLElement).innerText)
  expect(text).toContain('"email"')
})

test('a template with kinds makes 100 records', async ({ page }) => {
  await page.goto('/dummy-json-generator/')
  await page.getByRole('button', { name: 'From a template' }).click()
  await page.getByRole('button', { name: '100', exact: true }).click()
  await expect(page.getByTestId('generate-out')).toContainText('100 records from the template')
})

test('a tool page opens its tool, and switching tabs moves the address', async ({ page }) => {
  await page.goto('/json-to-csv/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Convert JSON to CSV')
  await expect(page.getByRole('tab', { name: 'Convert' })).toHaveAttribute('aria-selected', 'true')
  await expect(page).toHaveTitle(/JSON to CSV/)
  await openTool(page, 'JWT')
  await expect(page).toHaveURL(/\/jwt-decoder\/$/)
})
