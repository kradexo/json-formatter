// Short "how to use" steps for each tool page, shown under the app. Keyed by the tool's slug ('' is the home page).
// Written for people (and search engines) who land on one tool's page and want to know what to do first.

export const HOWTO: Record<string, string[]> = {
  '': [
    'Paste your JSON into the Raw tab, drop a .json file on it, or press Import. You can also load JSON from a URL.',
    'Press Beautify to indent it (2 spaces, 4 spaces or Tab) or Minify to remove all whitespace.',
    'If the status bar shows an error, it names the line and column with a hint. Press Repair to fix common problems automatically.',
    'Switch to Tree, Table or Graph to explore the data, then Copy or Export the result.',
  ],
  'json-validator': [
    'Paste your JSON into the Raw tab.',
    'Read the status bar: it says Valid, or shows the line, the column and a plain-language hint for the first error.',
    'Press Repair to fix single quotes, unquoted keys, trailing commas, comments and Python-style True, False or None.',
    'Check the result is valid, then Beautify or Copy it.',
  ],
  'json-viewer': [
    'Paste JSON into Raw, or press Import, and open the Tree tab.',
    'Click the arrows to fold or unfold objects and arrays.',
    'Type in the search box to keep only matching keys and values with their parents.',
    'Hover a row and press "path" to copy its JSONPath. Double-click a value to edit it.',
  ],
  'json-to-table': [
    'Paste a JSON array of objects into Raw, then open the Table tab.',
    'Each key becomes a column. Nested keys are flattened, for example address.city.',
    'Click a column header to sort and type in the filter box to narrow the rows.',
    'Use Convert, then CSV, when you want a file for Excel or Google Sheets.',
  ],
  'json-visualizer': [
    'Paste JSON into Raw and open the Graph tab.',
    'Every object and array is drawn as a box joined to its parent.',
    'Click a box to fold it, and hold Ctrl while scrolling to zoom.',
    'Press the PNG button to save the graph as an image.',
  ],
  'jsonpath-tester': [
    'Paste your JSON into Raw and open the Query tab.',
    'Type a JSONPath expression such as $.items[*].name or $..id. Results update as you type.',
    'Use a filter like $.items[?(@.price > 100)] to keep only matching items.',
    'Pick a suggestion or an example if you are not sure where to start, then copy the results.',
  ],
  'json-diff': [
    'Open the Compare tab.',
    'Paste the original JSON on the left and the changed JSON on the right.',
    'Every added, removed and changed value is listed with its path. Key order is ignored.',
    'Use the list to check an API change, a config update or a test fixture.',
  ],
  'json-to-csv': [
    'Paste a JSON array of objects into Raw and open the Convert tab.',
    'Choose CSV. Nested keys become columns such as address.city.',
    'Press Copy, or Export to save a .csv file.',
    'Open the file in Excel or Google Sheets.',
  ],
  'json-to-yaml': [
    'Paste your JSON into Raw and open the Convert tab.',
    'Choose YAML. Strings that would change type, such as "true" or "123", are quoted.',
    'Press Copy, or Export to save a .yaml file.',
    'Use it in a config, a Kubernetes manifest or a CI file.',
  ],
  'json-to-xml': [
    'Paste your JSON into Raw and open the Convert tab.',
    'Choose XML. Objects become elements and arrays repeat their element.',
    'Keys that are not valid XML names are made safe, and text is escaped.',
    'Press Copy, or Export to save a .xml file.',
  ],
  'json-to-typescript': [
    'Paste a sample API response into Raw and open the Convert tab.',
    'Choose TypeScript. You get one interface for each nested object, named from its key.',
    'Keys missing from some items of an array become optional (?).',
    'Copy the interfaces into your project.',
  ],
  'json-schema-generator': [
    'Paste example JSON into Raw and open the Convert tab.',
    'Choose JSON Schema. The schema (draft 2020-12) lists types, required keys and array item shapes.',
    'Copy it, or open the Schema tab to check other documents against it.',
  ],
  'json-schema-validator': [
    'Put the JSON you want to check in the Raw tab.',
    'Open the Schema tab and paste your JSON Schema, or press "Generate from data" to start from your data.',
    'Draft 2020-12 is used by default; a schema with a draft-07 $schema line is checked as draft-07.',
    'Every problem is listed with its path, so you can fix the data or the schema.',
  ],
  'jwt-decoder': [
    'Open the JWT tab and paste your token.',
    'The header and payload are shown as formatted JSON.',
    'Claims such as exp, iat and nbf are shown as dates, with a clear Expired or Valid label.',
    'The signature is not verified, and the token never leaves your browser.',
  ],
  'json-beautifier': [
    'Paste your JSON into the Raw tab, or press Import to open a .json file.',
    'Choose the indent you want: 2 spaces, 4 spaces or Tab.',
    'Press Beautify. Turn on Sort keys if you want every object in alphabetical order.',
    'Press Copy, or Export to save the result as a file.',
  ],
  'json-minifier': [
    'Paste your JSON into the Raw tab.',
    'Press Minify to remove all spaces and line breaks.',
    'The status bar shows the new size. Press Copy, or Export to save it.',
    'Press Beautify any time to make it readable again.',
  ],
  'json-pretty-print': [
    'Paste your JSON into the Raw tab, however messy it is.',
    'Pick 2 spaces, 4 spaces or Tab for the indent.',
    'Press Beautify. Switch on Sort keys to order the keys in every object.',
    'Copy the result or save it with Export.',
  ],
  'json-escape': [
    'Paste the JSON you want to put inside a string into the Raw tab.',
    'Press Stringify. The whole JSON becomes one escaped string.',
    'Copy it into your code, config or environment variable.',
    'To go back, press Parse string.',
  ],
  'json-unescape': [
    'Paste the escaped string, for example from a log, into the Raw tab. Keep the quotes around it.',
    'Press Parse string. The backslash sequences turn back into real JSON.',
    'Press Beautify to indent it.',
    'If the status bar shows an error, check the text is a complete JSON string, then try Repair.',
  ],
  'json-to-excel': [
    'Paste a JSON array of objects into Raw and open the Convert tab.',
    'Choose CSV. Nested keys become columns such as address.city.',
    'Press Export to save a .csv file.',
    'Open the file in Excel, or use Data, From Text/CSV to import it.',
  ],
  'json-compare': [
    'Open the Compare tab.',
    'Paste the original JSON on the left and the changed JSON on the right.',
    'Every added, removed and changed value is listed with its path. Key order is ignored.',
    'Use it to check an API change, a config update or a test fixture.',
  ],
  'dummy-json-generator': [
    'Open the Generate tab.',
    'Choose "Like my JSON" to copy the shape of the JSON you pasted, or use a template to describe each field.',
    'Set how many records you need, up to 5000, then press Generate.',
    'Copy or export the fake data and use it to test an app or an API.',
  ],
  'python-dict-to-json': [
    'Copy the dict from your terminal or log and paste it into the Raw tab.',
    'Press Repair. Single quotes become double quotes, True and False become true and false, and None becomes null.',
    'Check the values, then press Copy or Export.',
    'In your own code, json.dumps(data) writes valid JSON in the first place.',
  ],
  'json-repair': [
    'Paste the broken JSON into the Raw tab.',
    'The status bar shows the line and column of the first error.',
    'Press Repair, then read through the result to make sure it says what you meant.',
    'If something still fails, fix the line the status bar names and press Repair again.',
  ],
  'json-formatter-big-numbers': [
    'Paste JSON with long numbers, such as 64-bit database IDs, into the Raw tab.',
    'Press Beautify. The digits stay exactly as you pasted them.',
    'Open Tree to browse the data; long numbers are shown in full there too.',
    'In your own JavaScript, read such values as strings or BigInt, because JSON.parse rounds them.',
  ],
}

/** Used for the live converter example under the Convert tool pages. */
/** Before and after, for pages about one kind of input. A unit test checks "after" is what the app really produces. */
export const EXAMPLES: Record<string, { before: string; after: string }> = {
  'python-dict-to-json': {
    before: "{'name': 'Asha', 'active': True, 'phone': None}",
    after: `{
  "name": "Asha",
  "active": true,
  "phone": null
}`,
  },
  'json-repair': {
    before: "{name: 'Asha', skills: ['React', 'Node',], // new\n",
    after: `{
  "name": "Asha",
  "skills": [
    "React",
    "Node"
  ]
}`,
  },
  'json-formatter-big-numbers': {
    before: '{"orderId":12345678901234567890}',
    after: `{
  "orderId": 12345678901234567890
}`,
  },
}

export const CONVERT_EXAMPLE = JSON.stringify(
  [
    { id: 1, name: 'Asha', address: { city: 'Pune' }, active: true },
    { id: 2, name: 'Ravi', address: { city: 'Delhi' }, active: false },
  ],
  null,
  2,
)

/** Questions shown under every tool page. Also written into each page's static HTML. */
export const FAQ: [string, string][] = [
  [
    'Is my JSON safe here?',
    'Yes. Formatting, validation, tree, diff and conversion all run inside your browser. Nothing is uploaded, and there is no "save online" link that others could find. The last document is kept only in this browser\'s local storage so it is still there after a reload; press Clear to remove it.',
  ],
  [
    'How do I format or beautify JSON?',
    'Paste JSON into the Raw tab, drop a .json file on it, or press Import. Pick 2 spaces, 4 spaces or Tab, then press Beautify. Minify removes all whitespace, and Sort keys orders every object alphabetically.',
  ],
  [
    'My JSON has an error. Can it be fixed?',
    'The status bar shows the line and column of the first error. Repair fixes common problems such as single quotes, unquoted keys, trailing commas, comments and Python-style True or None.',
  ],
  [
    'How do I find a value in a large JSON file?',
    'Open the Tree tab and type in the search box. Only matching keys and values and their parents stay visible. Hover any row and press "path" to copy its JSONPath, such as $.trips[0].id.',
  ],
  [
    'Can I compare two JSON documents?',
    'Yes. The Compare tab compares two documents by structure, so key order does not matter, and lists every added, removed and changed value with its path.',
  ],
  [
    'Which formats can I convert JSON to?',
    'YAML, CSV, XML, TypeScript interfaces and JSON Schema. CSV uses the first array of objects and flattens nested keys. TypeScript and JSON Schema mark keys that are missing from some array items as optional.',
  ],
  [
    'What else can it do?',
    'Table shows an array as sortable rows. Graph draws objects as connected boxes and saves a PNG. Query runs JSONPath such as $.trips[?(@.fare > 200)]. Schema checks your JSON against a JSON Schema. JWT decodes a token and shows when it expires. Import can also load JSON from a URL, and big numbers like 12345678901234567890 keep every digit.',
  ],
]
