# CuffScript for Visual Studio Code

Syntax highlighting and formatting in Visual Studio Code for [CuffScript](https://github.com/cuffscript/cuffscript), a lightweight scripting language with
readable, natural-language-like syntax.

```cuff
use DLC:string

class Greeter do:
    str name = "World"

    func greet(str person) do:
        return f"Hello, {person}!"
    end
end

Greeter g = Greeter()
note: prints Hello, Ann!
print(g.greet("Ann"))
```

## Features

- Colours `.cuff` files: keywords, types, functions, classes, numbers, comments and strings, including f-strings.
- Colours pattern literals (`p"[num]+"i`) down to their tokens, groups, repeats and flags.
- Knows the built-in functions and those of the libraries (`use DLC:...`).
- Sets up comments (`note:`), brackets and quotes for the language.
- Formats `.cuff` files with `cufffmt`, CuffScript's formatter: **Format Document** (Shift+Alt+F; Shift+Option+F on macOS) and
  `editor.formatOnSave`.

## Install

Download the `.vsix` file, then in VS Code open the **Extensions** view, choose the `...` menu and **Install from
VSIX...**. Or from a terminal:

```text
code --install-extension cuffscript-v[version number].vsix
```

## Formatting

The extension does not contain the formatter; it runs `cufffmt`, which comes with CuffScript 6.11.0 and later: the Windows
installer puts it beside `cuffc`, and on other systems it is built from the CuffScript repository
(`formatter/build.sh`). The extension looks for it in this order:

1. the `cuffscript.formatterPath` setting, an absolute path or one relative to the workspace folder;
2. `cufffmt` on the `PATH`;
3. on Windows, the folders the installer uses (`%LOCALAPPDATA%\Programs\CuffScript` and `%ProgramFiles%\CuffScript`), so a
   VS Code that was open while CuffScript was installed finds it without a restart.

The text of the editor is sent to `cufffmt -`, so unsaved changes are formatted and nothing is written to disk. `cufffmt`
changes only the whitespace between tokens and checks each result against CuffScript's parser; a file with a syntax error
is left as it is, and the status bar gives the line and column (the full report is in the **CuffScript** output channel).
What the style is and how a result is checked are in the
[`cufffmt` reference](https://github.com/cuffscript/cuffscript/blob/main/docs/reference/cufffmt.md).

To format on save, add to your settings:

```json
"[cuffscript]": {
    "editor.formatOnSave": true
}
```

In a workspace that VS Code does not trust, a `cuffscript.formatterPath` set in the workspace's own settings is ignored, so
opening a folder cannot make VS Code run a program it names; the setting in your user settings still applies.

## License

Apache License 2.0, like CuffScript. See [LICENSE](LICENSE).

## Note

The extension follows CuffScript's syntax and keywords, and its formatter's command line.
