# CuffScript for Visual Studio Code

Syntax highlighting, mistakes shown as you type, and formatting in Visual Studio Code for [CuffScript](https://github.com/cuffscript/cuffscript), a lightweight scripting language with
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
- Indents the line after `do:` and an open bracket, and moves `end` and `else` back to their block.
- Shows the mistakes that `cuffc`, CuffScript's compiler, finds in a file while you type: misspelt names, values of the wrong type, wrong calls and
  syntax errors.
- Formats `.cuff` files with `cufffmt`, CuffScript's formatter: **Format Document** (Shift+Alt+F; Shift+Option+F on macOS) and
  `editor.formatOnSave`.

## Install

Download the `.vsix` file, then in VS Code open the **Extensions** view, choose the `...` menu and **Install from
VSIX...**. Or from a terminal:

```text
code --install-extension cuffscript-[version number].vsix
```

## Mistakes as you type

The extension hands the text of the editor to `cuffc --check`, which looks a program through
[without running it](https://github.com/cuffscript/cuffscript/blob/main/docs/reference/check.md), and underlines what it finds. The mistakes are in the
**Problems** panel too, each with its hint and a link to the explanation of its code. Unsaved changes are checked, and nothing is written to disk.

`cuffc` comes with CuffScript and is looked for like the formatter below: the `cuffscript.cuffcPath` setting, the `PATH`, then the folders of the Windows
installer. One from before CuffScript 7.0.0 finds syntax errors only. Without a `cuffc` nothing is checked; the **CuffScript** output channel says so.

`cuffscript.check` says when files are checked: `onType` (the default), `onSave` or `off`.

Modules are not loaded, so a function or a class that nothing declares is not reported in a file that uses modules, or in one that only declares things and
may be a module itself. A variable is, from CuffScript 9.0.0 on, since a module shares none with the files around it.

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

In a workspace that VS Code does not trust, a `cuffscript.formatterPath` or `cuffscript.cuffcPath` set in the workspace's own settings is ignored, so
opening a folder cannot make VS Code run a program it names; those in your user settings still apply.

## License

Apache License 2.0, like CuffScript. See [LICENSE](LICENSE).

## Note

The extension follows CuffScript's syntax and keywords, and the command lines of its compiler and formatter.
