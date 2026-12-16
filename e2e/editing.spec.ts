import { expect, test, type Page } from '@playwright/test'

async function typeJson(page: Page, text: string) {
  await page.locator('.cm-content').first().click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(text)
}

const editor = (page: Page) => page.locator('.cm-content').first()
/** The editor's text with its line breaks, read the way a person sees it */
const docText = (page: Page) => page.evaluate(() => (document.querySelector('.cm-content') as HTMLElement).innerText)

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('stringify twice gives the JSON back instead of escaping again', async ({ page }) => {
  await typeJson(page, '{"a":1}')
  await page.getByRole('button', { name: /Stringify/ }).click()
  await expect(editor(page)).toHaveText('"{\\"a\\":1}"')
  // the same button now reads "Parse string"
  await page.getByRole('button', { name: /Parse string/ }).click()
  await expect(editor(page)).toContainText('"a": 1')
  await expect(page.getByRole('button', { name: /Stringify/ })).toBeVisible()
})

test('undo and redo step through typing and button changes in order', async ({ page }) => {
  await typeJson(page, '{"a":1}')
  await page.waitForTimeout(1100) // a pause ends the typing step
  await page.getByRole('button', { name: /Beautify/ }).click()
  await expect(editor(page)).toContainText('"a": 1')
  await editor(page).click()
  await page.keyboard.press('ControlOrMeta+End')
  await page.keyboard.insertText(' ')
  await page.waitForTimeout(1100)

  const undo = page.getByRole('button', { name: 'Undo' })
  const redo = page.getByRole('button', { name: 'Redo' })
  await expect.poll(() => docText(page)).toBe('{\n  "a": 1\n} ')
  await undo.click() // removes the typed space
  await expect.poll(() => docText(page)).toBe('{\n  "a": 1\n}')
  await undo.click() // before Beautify
  await expect(editor(page)).toHaveText('{"a":1}')
  await redo.click()
  await expect(editor(page)).toContainText('"a": 1')
  await redo.click()
  await expect(redo).toBeDisabled()
})

test('Ctrl Z inside the editor also undoes a button change', async ({ page }) => {
  await typeJson(page, '{"b":2}')
  await page.waitForTimeout(1100)
  await page.getByRole('button', { name: /Beautify/ }).click()
  await expect(editor(page)).toContainText('"b": 2')
  await editor(page).click()
  await page.keyboard.press('ControlOrMeta+z')
  await expect(editor(page)).toHaveText('{"b":2}')
  await page.keyboard.press('ControlOrMeta+y')
  await expect(editor(page)).toContainText('"b": 2')
})

test('browser Back and Forward move between the tabs you opened', async ({ page }) => {
  await page.getByRole('tab', { name: 'Tree', exact: true }).click()
  await page.getByRole('tab', { name: 'JWT', exact: true }).click()
  await expect(page).toHaveURL(/\/developer\/jwt-decoder$/)
  await page.goBack()
  await expect(page.getByRole('tab', { name: 'Tree', exact: true })).toHaveAttribute('aria-selected', 'true')
  await page.goBack()
  await expect(page.getByRole('tab', { name: 'Raw', exact: true })).toHaveAttribute('aria-selected', 'true')
  await page.goForward()
  await expect(page.getByRole('tab', { name: 'Tree', exact: true })).toHaveAttribute('aria-selected', 'true')
})

test('find and replace changes every match', async ({ page }) => {
  await typeJson(page, '{"status":"open","next":"open"}')
  await page.getByRole('tab', { name: 'Tree', exact: true }).click()
  await page.getByRole('button', { name: 'Find' }).click() // switches back to Raw and opens the bar
  await page.locator('.cm-search input[name=search]').fill('open')
  await page.locator('.cm-search input[name=replace]').fill('closed')
  await page.locator('.cm-search button[name=replaceAll]').click()
  await expect(editor(page)).toHaveText('{"status":"closed","next":"closed"}')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(editor(page)).toHaveText('{"status":"open","next":"open"}')
})

test('feedback posts to the Google Form and never includes the JSON', async ({ page }) => {
  await typeJson(page, '{"secret":"do-not-send"}')
  let sent = ''
  await page.route('https://docs.google.com/forms/**', (r) => {
    sent = r.request().postData() ?? ''
    return r.fulfill({ body: 'ok' })
  })
  await page.getByRole('button', { name: /Feedback/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Send feedback' })
  const send = dialog.getByRole('button', { name: /Send/ })
  await expect(send).toBeDisabled()
  await dialog.getByRole('button', { name: /Bug/ }).click()
  await dialog.getByLabel('What happened, or what would help?').fill('Copy button does nothing')
  await send.click()
  await expect(page.getByText('Thanks! Your feedback was sent')).toBeVisible()
  await expect(dialog).toBeHidden()
  const form = new URLSearchParams(sent)
  expect(form.get('entry.1247676259')).toBe('Bug')
  expect(form.get('entry.798732777')).toBe('Copy button does nothing')
  expect(sent).not.toContain('do-not-send')
})
