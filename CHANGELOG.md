## v0.3.3 - 2027-01-02

## Description

- **Added: automatic indentation.** Enter after `do:` or an open bracket indents the next line, and `end`, `else` and a closing bracket move back to their block as they are typed. A block on one line, such as `if a do: print(a) end`, and comments change nothing. **Reindent Lines** works too.
    - A name that begins with `end` or `else`, such as `end_time`, at the start of a line moves back as well while it is typed. **Format Document** puts it right.
- **Corrected: the README.** From CuffScript 9.0.0 on, a variable that nothing declares is reported in files that use modules too. The file to install is `cuffscript-<version>.vsix`, without a `v`.
- **Repository:** the workflow that writes the changelog uses `actions/checkout@v7`.
- **Checked:** inside VS Code 1.151 on Windows 11, with a profile of its own: typing nested blocks, `else if`, `or_else`, one-line blocks and comments, and reindenting whole programs. The rules agree with `cufffmt` on 471 programs, except where lines are broken inside brackets in unusual ways. The tests of the extension with `cuffc` 9.0.2. **Not checked:** macOS and Linux.

---

## v0.3.2 - 2027-01-01

## Description

- **Added: names in brackets.** In `[number low, number high] = range_of(items)` and `loop each [str name, number score] in rows do:`, which CuffScript 8.1.0 brings, every type and every name has the colour it has in any other declaration, also when the brackets go over several lines. Constants have the colour of constants.
- **Added: `+=`, `-=`, `*=` and `/=`** are coloured as one sign, as an assignment.
- **Checked:** the grammar with the tokenizer that VS Code uses, over 477 programs of CuffScript and one project written in it, against version 0.3.1: only the new statements are coloured differently. The tests of the extension with `cuffc` 8.1.0. **Not checked:** the extension inside a running VS Code, since its code is that of 0.3.0.

---

## v0.3.1 - 2027-01-01

## Description

- **Added: the step of a loop.** In `loop repeat number i = 1 ~ 10 by 2 do:`, which CuffScript 8.0.0 brought, `by` is coloured as a word of the language. A variable, a parameter or a field called `by` looks as before.
- **Checked:** the grammar with the tokenizer that VS Code uses, over 431 programs of CuffScript and one project written in it, against version 0.3.0: only the word `by` behind the range of a loop is coloured differently. The tests of the extension with `cuffc` 8.0.0. **Not checked:** the extension inside a running VS Code, since its code is that of 0.3.0.

---

## v0.3.0 - 2026-12-28

## Description

- **Added: mistakes are shown while you type.** The extension hands the text to `cuffc --check`, which looks a program through without running it, and underlines what it finds: misspelt names, values of the wrong type, wrong calls and syntax errors. Each has its hint, and its code links to the explanation. Unsaved changes are checked, and nothing is written to disk. This needs `cuffc` from CuffScript 7.0.0; an older one finds the first syntax error only, and without one nothing is checked.
- **Added: the `cuffscript.check` setting** says when: `onType` (the default), `onSave` or `off`.
- **Added: the `cuffscript.cuffcPath` setting.** Empty by default: `cuffc` is then looked for on the `PATH` and, on Windows, in the folders the CuffScript installer uses. In a workspace that VS Code does not trust, the workspace's own value is ignored.
- **Tests.** `test/checker.test.js` reads reports and places, also behind Hangul and emoji, and runs a real `cuffc` when `CUFFC` names one.
- **Checked:** inside VS Code on Windows 11, with a profile of its own: mistakes while typing in a file with unsaved changes and in an untitled one, fast typing, a corrected mistake, the three values of `cuffscript.check`, `cuffc` 7.0.0 and 6.14.0, no `cuffc` at all, and **Format Document**. **Not checked:** macOS and Linux.

---

## v0.2.3 - 2026-12-28

## Description

- **Added: return types.** In `func number area(...)`, which CuffScript 7.0.0 brought, `number` is coloured as a type and `area` as the function, for every built-in type and for classes. A function without a return type looks as before, also one that is called `list` or `number`.
- **Checked:** the grammar with the tokenizer that VS Code uses, over every example and test program of CuffScript 7.0.0, against version 0.2.2: only the lines with a return type are coloured differently. **Not checked:** the extension inside a running VS Code, since its code is that of 0.2.2.

---

## v0.2.2 - 2026-12-27

## Description

- **Added: the function that CuffScript 6.14.0 brought.** `math_to_fixed` is highlighted as a library function, and its method form `to_fixed`, as in `price.to_fixed(2)`, after a dot like the other built-in methods.
- **Checked:** the two patterns that changed, under Node, against version 0.2.1: both names are matched in a call, but not without parentheses or inside a longer name, and no other name was added or removed. The packed `.vsix` holds the same grammar and code as the repository. **Not checked:** the extension inside a running VS Code, since its code is that of 0.2.1.

---

## v0.2.1 - 2026-12-25

## Description

- **Added: a path in quotes.** `use tools from "./my lib"`, which CuffScript 6.12.0 brought, is coloured as a path, whatever its folder is called.
- **Added: the methods that CuffScript 6.12.0 brought.** `pad_left`, `pad_right`, `from_char_code` and `type_of` are highlighted after a dot like the other built-in methods.
- **Fixed: what follows the path of a `use` was coloured as part of the path.** In `use extra from ./lib or_else do:` the path ends at the space, and `or_else`, `else` and `end` after it are keywords.
- **Fixed: a multi-line comment ended inside a longer word,** such as `legendnote`. Only the word `endnote` ends it, as in the engine.
- **Checked:** the grammar with the tokenizer that VS Code uses, over every example and test program of CuffScript 6.12.0, against version 0.2.0: only the places above are coloured differently. `vsce package` builds the `.vsix`. **Not checked:** the extension inside a running VS Code, since its code is that of 0.2.0.

---

## v0.2.0 - 2026-12-20

## Description

- **Added: formatting.** **Format Document** (Shift+Alt+F; Shift+Option+F on macOS) and `editor.formatOnSave` lay out `.cuff` files with `cufffmt`, the formatter that comes with CuffScript 6.11.0. The editor's text is sent to `cufffmt -`, so unsaved changes are formatted and nothing is written to disk, and the change is one edit that Undo takes back. A file with a syntax error is left as it is; the status bar gives the line and column, and the full report is in the **CuffScript** output channel. When `cufffmt` cannot be found, a warning offers to open the setting.
- **Added: the `cuffscript.formatterPath` setting.** Empty by default: the extension then looks for `cufffmt` on the `PATH` and, on Windows, in the folders the CuffScript installer uses, so a VS Code that was open during the installation finds it without a restart. A relative path is read from the workspace folder. In a workspace that VS Code does not trust, the workspace's own value is ignored, so opening a folder cannot make VS Code run a program it names.
- **Changed: the extension has code.** It starts when a `.cuff` file is opened (`src/extension.js`, `src/formatter.js`, plain JavaScript with no dependencies and no build step), and is listed under **Formatters** as well as **Programming Languages**.
- **Documentation.** The README describes formatting, where the formatter is looked for, format on save and the trust rule.
- **Checked:** the formatter module under Node against `cufffmt` 6.11.0 on Windows 11: a setting that names a file and one that names nothing, finding the installed `cufffmt`, CRLF line ends and UTF-8 text kept, a syntax error reported with its position, a missing program, 200,000 lines (about a second), and cancelling. `vsce package` builds the `.vsix` with the two new files. Inside VS Code 1.151 on Windows 11, with a profile of its own: opening a `.cuff` file starts the extension, **Format Document** formats it, a second run changes nothing, Undo takes the whole change back, CRLF line ends stay CRLF, a file with a syntax error is left as it is, and a `cuffscript.formatterPath` that names no file changes nothing. **Not checked:** macOS and Linux.

---

## v0.1.2 - 2026-12-15

## Description

- **Added: the functions that CuffScript 6.8.0 and 6.9.0 brought.** `network_request`, `hash_url_encode`, `hash_url_decode` and `list_sort_by` are highlighted as library functions.

---

## v0.1.1 - 2026-12-12

## Description

- **Added: the functions of `DLC:pack`, CuffScript 6.7.0's library for binary formats.** `pack_encode`, `pack_decode`, `pack_size` and `pack_length` are highlighted as library functions, like those of the other libraries.
- **Changed: the package holds only the extension.** The repository's GitHub workflow is no longer packed into the `.vsix`.

---

## v0.1.0 - 2026-11-29

- First release: syntax highlighting for CuffScript 6.4 (`.cuff`).
