// Extra text that makes every tool page its own page instead of one shared template:
// an "About" section, questions that only that tool needs, and a few related tools to link to.
// Keyed by the tool's slug ('' is the home page). A unit test checks every tool has all three.

export const ABOUT: Record<string, string[]> = {
  '': [
    'This is a JSON formatter, validator and viewer that works entirely in your browser. Paste JSON, drop a file on the editor or load it from a link, and you can beautify it, minify it, check it for errors, repair it, explore it as a tree, table or graph, compare it with another version, query it with JSONPath and convert it to YAML, CSV, XML, TypeScript or JSON Schema.',
    'Because nothing is uploaded, it is safe for API responses, config files and logs that contain tokens or customer data. Large files stay responsive, and long numbers such as 64-bit IDs keep every digit.',
  ],
  'json-validator': [
    'JSON is strict. A single trailing comma, a single quote or a missing bracket makes the whole document invalid, and most parsers only say "Unexpected token". This validator parses your text as you type and tells you the line, the column and what is probably wrong.',
    'It validates syntax only. To check that the data has the right fields and types, use the JSON Schema Validator, which tests your JSON against a schema and lists every mismatch.',
  ],
  'json-viewer': [
    'Raw JSON is hard to read once it is nested more than a few levels deep. The tree view shows each object and array as a node you can fold, so you see the shape first and the values when you need them.',
    'Search narrows the tree to the keys and values that match, with their parents kept so you can see where they sit. Every row can copy its JSONPath, which you can paste into the JSONPath Tester or into your own code.',
  ],
  'json-to-table': [
    'An array of objects is a table in disguise: every object is a row and every key is a column. This view builds that table for you, so you can sort, filter and scan hundreds of records without scrolling through braces.',
    'Nested objects are flattened into columns such as address.city. If you need the data in a spreadsheet, the same shape is what the JSON to CSV and JSON to Excel converters export.',
  ],
  'json-visualizer': [
    'A graph is the quickest way to understand JSON you did not write. Each object and array becomes a box joined to its parent, so a deep API response turns into a map you can follow with your eyes.',
    'Fold boxes you do not care about, zoom into the ones you do, and save the picture as a PNG for documentation or a bug report.',
  ],
  'jsonpath-tester': [
    'JSONPath is to JSON what XPath is to XML: a short expression that picks values out of a document. $.store.book[*].author selects every author, $..price finds every price at any depth, and $.items[?(@.price > 100)] keeps only the items that cost more than 100.',
    'Testing an expression against real data before you put it in code saves a lot of trial and error. Results update as you type, and the Tree tab can copy the exact path of any value to start from.',
  ],
  'json-diff': [
    'Comparing two JSON files with a text diff is noisy: reordered keys and changed indentation show up as differences even though the data is the same. This tool compares the structure instead, so only real changes are listed.',
    'Each added, removed or changed value is shown with its path, such as user.address.city. That makes it easy to review an API change, check what a config update touched or find why a test fixture no longer matches.',
  ],
  'json-to-csv': [
    'CSV is flat and JSON is nested, so a converter has to decide how to bridge them. Here the first array of objects becomes the rows, every key becomes a column, and nested objects are flattened into dotted column names such as address.city.',
    'Values that contain commas, quotes or line breaks are quoted correctly, so the file opens cleanly in Excel, Google Sheets and database import tools.',
  ],
  'json-to-yaml': [
    'YAML is JSON-compatible but easier to read and write by hand, which is why Kubernetes, Docker Compose, GitHub Actions and many other tools use it for configuration. This converter turns a JSON document into YAML that loads back to exactly the same data.',
    'Strings that YAML would read as another type, such as "true", "null" or "123", are quoted so they stay strings.',
  ],
  'json-to-xml': [
    'Some older systems, SOAP services and feeds still expect XML. This converter maps objects to elements and repeats the element name for every item in an array.',
    'XML has stricter naming rules than JSON, so keys that are not valid element names are made safe, and special characters in text are escaped.',
  ],
  'json-to-typescript': [
    'Writing interfaces by hand for a large API response is slow and easy to get wrong. Paste a real response and this tool writes them for you, one interface for each nested object, named from its key.',
    'When you paste an array, the items are merged into one type and keys that are missing from some items become optional. Check the result against your API documentation: a single sample cannot show every value a field may take.',
  ],
  'json-schema-generator': [
    'A JSON Schema describes what valid data looks like: which keys exist, what type each value has and which keys are required. Writing one from scratch is tedious, so this tool infers a draft 2020-12 schema from an example document.',
    'Treat the result as a starting point. A sample cannot tell the generator that a field is an email address or must be at least 1, so tighten the schema where you know more than the example shows.',
  ],
  'json-schema-validator': [
    'Syntax validation only tells you that the text is JSON. Schema validation tells you that it is the right JSON: that "age" is a number, that "email" exists and that no unexpected keys sneak in.',
    'Draft 2020-12 is used by default and draft-07 is detected from the $schema line. Each problem is listed with the path of the value that failed, so you can fix the data or the schema without guessing.',
  ],
  'jwt-decoder': [
    'A JSON Web Token is three base64url parts separated by dots: a header, a payload and a signature. The first two are just JSON, so anyone holding the token can read them. That is why you should never put secrets in a JWT.',
    'This decoder shows the header and payload as formatted JSON and turns the exp, iat and nbf claims into readable dates with an Expired or Valid label. It does not verify the signature, which needs the secret or public key, and the token is never sent anywhere.',
  ],
  'dummy-json-generator': [
    'Front-end work, demos and API tests all need realistic data before the real backend exists. This generator makes up to 5000 records either by copying the shape of a JSON example you paste, or from a template where you name each field and its type.',
    'Names, emails, cities, numbers and dates are made up on the spot in your browser, so the data is safe to share and does not belong to real people.',
  ],
  'json-beautifier': [
    'Minified JSON from an API or a log is a single unreadable line. Beautifying adds line breaks and indentation so you can see the structure, spot a missing value and review a change in a pull request.',
    'You choose 2 spaces, 4 spaces or Tab, and can sort the keys alphabetically so two files that hold the same data also look the same. If the JSON is invalid the beautifier tells you where, and Repair can fix common mistakes first.',
  ],
  'json-minifier': [
    'Whitespace is only for humans. Minifying removes every space and line break that JSON does not need, which makes request bodies, config files and embedded data smaller.',
    'The saving depends on how the JSON was indented: often 20 to 40 percent for pretty-printed files. If your server already compresses responses with gzip or Brotli the gain over the network is smaller, but minified JSON is still handy for storage, URLs and test fixtures.',
  ],
  'json-pretty-print': [
    'Pretty printing is the same job as beautifying: take compact JSON and lay it out so it is readable. The options that matter are the indent width and whether keys are sorted.',
    'Sorted keys are useful when you compare files or commit JSON to Git, because the same data always produces the same text. Leave them unsorted when the order carries meaning for you, for example in a config you edit by hand.',
  ],
  'json-escape': [
    'JSON inside a string needs its quotes and line breaks escaped, or the string ends too early. That comes up when you put JSON in an environment variable, a test, a curl command, a database column or a field of another JSON document.',
    'Stringify wraps the whole document in quotes and escapes what needs it: " becomes \\", a line break becomes \\n and a backslash becomes \\\\. Parse string reverses it.',
  ],
  'json-unescape': [
    'Logs and API responses often contain JSON that has been stringified twice: the whole document is one long string full of \\" and \\n. It is unreadable until you undo the escaping.',
    'Paste the string, keep its outer quotes, and press Parse string to get the real JSON back. If the string was escaped more than once, repeat the step until it looks right.',
  ],
  'json-to-excel': [
    'Excel does not open JSON directly, but it opens CSV without any set-up. This page converts a JSON array of objects into a CSV file, with one row per object and one column per key.',
    'Nested objects become columns such as address.city. If a column of long numbers looks wrong in Excel, such as an ID shown as 1.23E+19, format that column as Text before you open the data, or import it with Data, From Text/CSV.',
  ],
  'json-compare': [
    'To compare two JSON documents you want to know what changed in the data, not what changed in the formatting. This tool parses both sides and compares them as data, so key order and indentation never show up as differences.',
    'Each added, removed or changed value is listed with its path. Typical uses are checking an API response before and after a release, reviewing a config change and finding out why two test fixtures are not equal.',
  ],
  'python-dict-to-json': [
    'A Python dict that you print or copy from a log looks like JSON but is not: it uses single quotes, True, False and None, and sometimes a trailing comma. json.loads rejects it with a "Expecting property name" error.',
    'Repair rewrites those parts: quotes become double quotes, True and False become true and false, and None becomes null. In your own code the right fix is json.dumps(data), which always writes valid JSON; use this page for text that has already been printed.',
  ],
  'json-repair': [
    'Broken JSON usually comes from one of a few causes: hand-edited config files, output from a language model, data copied from a log or a JavaScript object literal pasted as JSON. Typical symptoms are single quotes, unquoted keys, trailing commas, comments and a missing closing bracket.',
    'Repair fixes those patterns and tells you what it did. It has to guess the intent, so always read the result before you use it, particularly when the original was cut off in the middle of a value.',
  ],
  'json-formatter-big-numbers': [
    'JavaScript stores numbers as 64-bit floats, so integers above 9,007,199,254,740,991 cannot be represented exactly. JSON.parse rounds them, and a formatter built on it silently changes your data: 12345678901234567890 becomes 12345678901234567000.',
    'This formatter reads numbers without converting them, so database IDs, Snowflake IDs and order numbers keep every digit when you beautify, view or copy them.',
  ],
}

export const TOOL_FAQ: Record<string, [string, string][]> = {
  '': [
    ['What is the difference between a JSON formatter and a validator?', 'A formatter changes how JSON looks: indentation and line breaks. A validator checks that it is valid JSON. This page does both, so the status bar shows whether the text is valid while you format it.'],
    ['Does it work with large JSON files?', 'Yes, within what your browser can hold. Everything runs on your device, and heavy views such as table and graph load only when you open them.'],
  ],
  'json-validator': [
    ['Why does my JSON say "Unexpected token"?', 'The parser met a character where JSON does not allow it. The usual causes are a trailing comma, single quotes, an unquoted key, a comment, or text before or after the JSON. The status bar names the line and the column of the first one.'],
    ['What are the most common JSON errors?', 'Trailing commas after the last item, single quotes instead of double quotes, keys without quotes, missing commas between items, and brackets that are not closed. Python values True, False and None are also invalid.'],
    ['Does validating JSON check its fields and types?', 'No. Validation checks syntax only. To check that fields exist and have the right types, use the JSON Schema Validator.'],
  ],
  'json-viewer': [
    ['How do I find a key in a big JSON file?', 'Type the key or value in the search box of the Tree tab. Only matching rows and their parents stay visible, and you can copy the JSONPath of any row.'],
    ['Can I edit JSON in the tree?', 'Yes. Double-click a value to change it. The Raw tab updates, and you can undo with Ctrl or ⌘ + Z.'],
    ['Is there a limit on how deep the JSON can be?', 'No fixed limit. Deeply nested data is easier to follow in the tree than as text, and you can fold the branches you do not need.'],
  ],
  'json-to-table': [
    ['What JSON can be shown as a table?', 'An array of objects, or an object that contains one. The first such array is used, with one row per object and one column per key.'],
    ['What happens to nested objects?', 'They are flattened into columns with dotted names, such as address.city.'],
    ['How do I get the table into Excel?', 'Open the Convert tab, choose CSV and press Export. The file opens in Excel and Google Sheets.'],
  ],
  'json-visualizer': [
    ['What does the graph show?', 'Every object and array is a box with its keys and values, joined by a line to its parent. It shows how the document is structured, not just its content.'],
    ['Can I save the graph?', 'Yes. The PNG button saves the current view as an image that you can add to documentation.'],
    ['Does it work for big files?', 'Large documents can produce a lot of boxes. Fold the branches you do not need, or use the Tree tab to search first.'],
  ],
  'jsonpath-tester': [
    ['What is JSONPath?', 'A query language for JSON. $ is the root, . and [] move into keys and indexes, * means all items, .. searches at any depth, and [?(...)] filters items by a condition.'],
    ['How do I filter an array by a value?', 'Use a filter expression such as $.items[?(@.price > 100)] or $.users[?(@.active == true)]. @ stands for the item being tested.'],
    ['How do I get the JSONPath of a value?', 'Open the Tree tab, hover a row and press "path". The path is copied and you can paste it into the Query tab.'],
  ],
  'json-diff': [
    ['Does key order matter?', 'No. Objects are compared by their keys and values, so reordering keys is not a change. Array order does matter, because the position of an item is part of the data.'],
    ['What does the result show?', 'A list of added, removed and changed values, each with its path.'],
    ['How is this different from a text diff?', 'A text diff reports changes in whitespace and key order. This compares the parsed data, so it only reports differences that matter.'],
  ],
  'json-to-csv': [
    ['How are nested objects converted to CSV?', 'They are flattened into columns with dotted names, so {"address":{"city":"Pune"}} becomes a column called address.city.'],
    ['What if the objects have different keys?', 'The columns are the union of all keys. A row without a key gets an empty cell.'],
    ['Why does Excel show strange characters or numbers?', 'Excel may guess the encoding or turn long numbers into scientific notation. Import with Data, From Text/CSV, choose UTF-8 and set the column type to Text.'],
  ],
  'json-to-yaml': [
    ['Is the YAML identical in meaning to the JSON?', 'Yes. JSON is a subset of YAML, and the output loads back to the same data. Strings that look like booleans, numbers or null are quoted to stay strings.'],
    ['Can I use the output in Kubernetes or GitHub Actions?', 'Yes, the output is standard YAML. Check any values that must be specific types, such as a port number or a boolean flag, in the converted result.'],
    ['Are comments kept?', 'JSON has no comments, so none are produced. Add them to the YAML afterwards.'],
  ],
  'json-to-xml': [
    ['How are arrays converted to XML?', 'XML has no arrays, so the element is repeated once for each item.'],
    ['What about keys that are not valid XML names?', 'Names that start with a digit or contain spaces and symbols are changed to valid ones. Text values are escaped, so & and < are safe.'],
    ['Is there an attribute syntax?', 'No. Every key becomes an element. If you need attributes, adjust the XML after converting.'],
  ],
  'json-to-typescript': [
    ['Should I use interface or type?', 'The output uses interface, which fits objects and gives clear editor errors. Change it to type if your code style prefers that.'],
    ['How are optional fields decided?', 'If a key is missing from some items of an array, it is marked optional with ?. A key that is null in the sample is typed as null, so widen it if the real API sends other types.'],
    ['Can one sample describe the whole API?', 'Not always. A sample cannot show every value a field can take. Paste a few different responses in one array to get a more complete type.'],
  ],
  'json-schema-generator': [
    ['Which JSON Schema version is generated?', 'Draft 2020-12.'],
    ['Does the generator add formats, patterns or limits?', 'No. It infers types, required keys and array item shapes. Add minLength, pattern, enum and format by hand where you know the rules.'],
    ['How do I use the schema?', 'Copy it into your project, or open the Schema tab to check other documents against it right away.'],
  ],
  'json-schema-validator': [
    ['Which drafts are supported?', 'Draft 2020-12 by default. A schema whose $schema line names draft-07 is validated as draft-07.'],
    ['What do the errors show?', 'Each error has the path of the failing value and a short reason, for example that a required property is missing or a value has the wrong type.'],
    ['How do I start if I have no schema?', 'Press "Generate from data" in the Schema tab to create a schema from your JSON, then tighten it.'],
  ],
  'jwt-decoder': [
    ['Is it safe to paste a JWT here?', 'The token is decoded in your browser and never sent anywhere. Even so, treat live production tokens with care and prefer test tokens.'],
    ['Does the decoder verify the signature?', 'No. Verifying needs the secret or the public key and should be done on your server. The decoder only reads the header and payload.'],
    ['What do exp, iat and nbf mean?', 'exp is when the token expires, iat when it was issued and nbf the time before which it is not valid. They are Unix timestamps, shown here as dates.'],
  ],
  'dummy-json-generator': [
    ['How many records can I generate?', 'Up to 5000 in one go.'],
    ['Can I control the fields?', 'Yes. Use a template such as { "name": "name", "age": "integer:18-60" }, or paste one example record and choose "Like my JSON" to copy its shape.'],
    ['Is the data real?', 'No. Names, emails and numbers are made up in your browser, so the data is safe to use in demos, tests and screenshots.'],
  ],
  'json-beautifier': [
    ['What is the difference between beautify and minify?', 'Beautify adds indentation and line breaks so people can read the JSON. Minify removes all optional whitespace to make it as small as possible. Both keep the data the same.'],
    ['Does beautifying change my data?', 'No. Only whitespace changes, and key order stays as it is unless you turn on Sort keys. Long numbers keep every digit.'],
    ['Why does the beautifier show an error?', 'Beautifying needs valid JSON. The status bar names the line and column of the problem, and Repair can fix common mistakes.'],
  ],
  'json-minifier': [
    ['How much smaller does minified JSON get?', 'It depends on the indentation. Pretty-printed files often shrink by 20 to 40 percent. The status bar shows the size after minifying.'],
    ['Does minifying change the data?', 'No. Only spaces and line breaks outside strings are removed. Spaces inside strings are kept.'],
    ['Do I still need gzip if I minify?', 'Compression and minifying work together, but compression gives most of the saving on the network. Minify when you store JSON, put it in a URL or embed it in code.'],
  ],
  'json-pretty-print': [
    ['How do I pretty print JSON in the browser console?', 'Use JSON.stringify(data, null, 2). This page does the same for text you paste, and lets you choose 2 spaces, 4 spaces or Tab.'],
    ['When should I sort the keys?', 'When you compare files or commit them to Git, so the same data always gives the same text. Leave keys unsorted if their order carries meaning for you.'],
    ['Can it print very large JSON?', 'Yes, up to what your browser memory allows. Nothing is uploaded, so the size limit is your device.'],
  ],
  'json-escape': [
    ['What does escaping JSON mean?', 'Characters that cannot appear raw inside a string are replaced: " becomes \\", a line break becomes \\n, a tab becomes \\t and a backslash becomes \\\\.'],
    ['When do I need an escaped JSON string?', 'When you put JSON inside code, an environment variable, a curl command, a database column or another JSON value.'],
    ['How do I reverse it?', 'Press Parse string, or open the JSON Unescape page.'],
  ],
  'json-unescape': [
    ['Why is my JSON full of backslashes?', 'It was converted to a string, usually by JSON.stringify or a logging library, so the quotes and line breaks were escaped.'],
    ['It still has backslashes after one pass.', 'It was escaped more than once. Press Parse string again until the result is the JSON you expect.'],
    ['Do I need to keep the quotes around the string?', 'Yes. Paste the string with its outer quotes, so it is read as one JSON string value.'],
  ],
  'json-to-excel': [
    ['Can Excel open JSON directly?', 'Excel can import JSON through Power Query, but it takes several steps. Converting to CSV first is faster for a quick look.'],
    ['Why do long numbers show as 1.23E+19 in Excel?', 'Excel stores numbers with about 15 digits of precision. Import the column as Text to keep every digit.'],
    ['Will it work in Google Sheets?', 'Yes. Use File, Import, Upload and choose the .csv file.'],
  ],
  'json-compare': [
    ['How do I compare two JSON files online?', 'Open the Compare tab, paste one version on the left and the other on the right. Every difference is listed with its path.'],
    ['Does it ignore formatting?', 'Yes. Indentation, spacing and key order are ignored because the documents are compared as data.'],
    ['Does array order count?', 'Yes. An array is an ordered list, so the same items in a different order are shown as changes.'],
  ],
  'python-dict-to-json': [
    ['Why does json.loads fail on my dict?', 'A printed dict uses single quotes, True, False and None. JSON needs double quotes, true, false and null.'],
    ['What is the right way to convert a dict in Python?', 'Use json.dumps(data) in your code. It always writes valid JSON. Use this page for text that was already printed.'],
    ['Are tuples, sets and datetime values converted?', 'No. Those are not plain data. Convert them in Python first, for example with list(), or write a default function for json.dumps.'],
  ],
  'json-repair': [
    ['What can JSON Repair fix?', 'Single quotes, unquoted keys, trailing commas, comments, Python True, False and None, and brackets missing at the end.'],
    ['Is the repaired JSON always what I meant?', 'Not always. A repair has to guess, especially when the text was cut off. Read the result before you use it.'],
    ['Can it fix JSON written by an AI model?', 'Often yes. Models commonly add trailing commas, comments or text around the JSON. Remove any explanation text first, then press Repair.'],
  ],
  'json-formatter-big-numbers': [
    ['Why does JSON.parse change my long numbers?', 'JavaScript numbers are 64-bit floats and are exact only up to 9007199254740991. Larger integers are rounded.'],
    ['How do I read big IDs in my own code?', 'Ask the API to send them as strings, or use a parser that supports BigInt or lossless numbers.'],
    ['Does this page round decimals too?', 'No. Numbers are kept exactly as written, whether they are large integers or long decimals.'],
  ],
}

/** Tools worth reading next. Slugs from tools.ts; '' is the home page. */
export const RELATED: Record<string, string[]> = {
  '': ['json-validator', 'json-repair', 'json-viewer', 'json-to-csv'],
  'json-validator': ['json-repair', 'json-schema-validator', 'json-beautifier', 'python-dict-to-json'],
  'json-viewer': ['jsonpath-tester', 'json-visualizer', 'json-to-table', 'json-beautifier'],
  'json-to-table': ['json-to-csv', 'json-to-excel', 'json-viewer', 'dummy-json-generator'],
  'json-visualizer': ['json-viewer', 'jsonpath-tester', 'json-to-table', 'json-schema-generator'],
  'jsonpath-tester': ['json-viewer', 'json-to-table', 'json-diff', 'json-validator'],
  'json-diff': ['json-compare', 'json-beautifier', 'json-pretty-print', 'json-schema-validator'],
  'json-to-csv': ['json-to-excel', 'json-to-table', 'json-to-yaml', 'json-to-xml'],
  'json-to-yaml': ['json-to-xml', 'json-to-csv', 'json-validator', 'json-schema-generator'],
  'json-to-xml': ['json-to-yaml', 'json-to-csv', 'json-validator', 'json-escape'],
  'json-to-typescript': ['json-schema-generator', 'json-validator', 'jsonpath-tester', 'dummy-json-generator'],
  'json-schema-generator': ['json-schema-validator', 'json-to-typescript', 'json-validator', 'dummy-json-generator'],
  'json-schema-validator': ['json-schema-generator', 'json-validator', 'json-diff', 'json-repair'],
  'jwt-decoder': ['json-beautifier', 'json-escape', 'json-validator', 'json-viewer'],
  'dummy-json-generator': ['json-to-table', 'json-to-typescript', 'json-schema-generator', 'json-to-csv'],
  'json-beautifier': ['json-minifier', 'json-pretty-print', 'json-validator', 'json-repair'],
  'json-minifier': ['json-beautifier', 'json-pretty-print', 'json-escape', 'json-validator'],
  'json-pretty-print': ['json-beautifier', 'json-minifier', 'json-compare', 'json-viewer'],
  'json-escape': ['json-unescape', 'json-minifier', 'json-validator', 'jwt-decoder'],
  'json-unescape': ['json-escape', 'json-beautifier', 'json-repair', 'json-validator'],
  'json-to-excel': ['json-to-csv', 'json-to-table', 'json-viewer', 'json-to-xml'],
  'json-compare': ['json-diff', 'json-beautifier', 'json-schema-validator', 'json-viewer'],
  'python-dict-to-json': ['json-repair', 'json-validator', 'json-beautifier', 'json-escape'],
  'json-repair': ['json-validator', 'python-dict-to-json', 'json-beautifier', 'json-unescape'],
  'json-formatter-big-numbers': ['json-beautifier', 'json-viewer', 'json-validator', 'json-to-csv'],
}

import { FAQ } from './toolContent.ts'
import { TOOLS, toolPath, type Tool } from './tools.ts'

/** Questions for one page: its own first, then the privacy answer (the home page keeps the whole general list). */
export const faqFor = (slug: string): [string, string][] => [...(TOOL_FAQ[slug] ?? []), ...(slug ? FAQ.slice(0, 1) : FAQ)]

/** The related tools of a page, as Tool objects. */
export const relatedFor = (slug: string): Tool[] =>
  (RELATED[slug] ?? []).map((s) => TOOLS.find((t) => t.slug === s)).filter((t): t is Tool => !!t)

export { toolPath }
