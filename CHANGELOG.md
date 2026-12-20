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
