import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('empty editor shows the drop zone with its three ways in', async ({ page }) => {
  const empty = page.getByTestId('empty-state')
  await expect(empty).toBeVisible()
  await expect(empty.getByRole('heading', { name: 'Drop a JSON file here' })).toBeVisible()
  await expect(empty.getByRole('button', { name: /Open file/ })).toContainText(/(⌘|Ctrl\+)O/)
  await expect(empty.getByRole('button', { name: /Paste/ })).toContainText(/(⌘|Ctrl\+)V/)
  await expect(empty).not.toContainText('50 MB')
})

test('Open file opens the file chooser and loads the file', async ({ page }) => {
  const chooser = page.waitForEvent('filechooser')
  await page.getByTestId('empty-state').getByRole('button', { name: /Open file/ }).click()
  await (await chooser).setFiles({ name: 'a.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') })
  await expect(page.getByTestId('status')).toContainText('Valid JSON')
  await expect(page.getByTestId('empty-state')).toHaveCount(0)
})

test('Try an example fills the editor and the drop zone goes away', async ({ page }) => {
  await page.getByRole('button', { name: 'Try an example' }).click()
  await expect(page.getByTestId('empty-state')).toHaveCount(0)
  await expect(page.locator('.cm-content')).toContainText('Ravi Kumar')
})

test('Paste reads the clipboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.evaluate(() => navigator.clipboard.writeText('{"pasted": true}'))
  await page.getByTestId('empty-state').getByRole('button', { name: /Paste/ }).click()
  await expect(page.locator('.cm-content')).toHaveText('{"pasted": true}')
})

test('clicking the blank area lets you type straight away', async ({ page }) => {
  const box = (await page.getByTestId('empty-state').boundingBox())!
  await page.mouse.click(box.x + 10, box.y + 10)
  await page.keyboard.type('[1')
  await expect(page.getByTestId('empty-state')).toHaveCount(0)
  await expect(page.locator('.cm-content')).toContainText('[1')
})

test('dragging a file over the editor highlights it, and dropping opens it', async ({ page }) => {
  const editor = page.getByTestId('editor')
  const dt = await page.evaluateHandle(() => {
    const d = new DataTransfer()
    d.items.add(new File(['{"dropped": 1}'], 'drop.json', { type: 'application/json' }))
    return d
  })
  await editor.dispatchEvent('dragenter', { dataTransfer: dt })
  await expect(page.getByTestId('drop-hint')).toHaveText('Release to open your file')
  await expect(page.getByTestId('empty-state')).toHaveCount(0)
  await editor.dispatchEvent('drop', { dataTransfer: dt })
  await expect(page.getByTestId('drop-hint')).toHaveCount(0)
  await expect(page.locator('.cm-content')).toHaveText('{"dropped": 1}')
})

test('dropping a file onto existing JSON replaces it in one undo step', async ({ page }) => {
  const content = page.locator('.cm-content')
  await content.click()
  await page.keyboard.insertText('{"old": 1}')
  const dt = await page.evaluateHandle(() => {
    const d = new DataTransfer()
    d.items.add(new File(['{"new": 2}'], 'n.json', { type: 'application/json' }))
    return d
  })
  await content.dispatchEvent('dragenter', { dataTransfer: dt })
  await content.dispatchEvent('dragover', { dataTransfer: dt })
  await content.dispatchEvent('drop', { dataTransfer: dt })
  await expect(content).toHaveText('{"new": 2}')
  await expect(content).not.toContainText('old')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(content).toHaveText('{"old": 1}')
})

test('Clear brings the drop zone back', async ({ page }) => {
  await page.getByRole('button', { name: 'Try an example' }).click()
  await page.getByRole('button', { name: 'Actions' }).click()
  await page.getByRole('menuitem', { name: 'Clear' }).click()
  await expect(page.getByTestId('empty-state')).toBeVisible()
})
