"use strict";

const vscode = require("vscode");
const { Diagnostics } = require("./diagnostics");
const { findFormatter, formatText, EXE } = require("./formatter");

let output;
let warnedMissing = false;

function log(text) {
    if (!output) output = vscode.window.createOutputChannel("CuffScript");
    output.appendLine(text);
}

function locate(document) {
    const config = vscode.workspace.getConfiguration("cuffscript", document);
    const folder = vscode.workspace.getWorkspaceFolder(document.uri);
    // In an untrusted workspace VS Code leaves out the workspace's value (restrictedConfigurations in package.json).
    const setting = config.get("formatterPath", "");
    return { formatter: findFormatter(setting, folder && folder.uri.fsPath), setting };
}

async function reportMissing(setting) {
    const text = setting
        ? `CuffScript: the formatter set in cuffscript.formatterPath was not found: ${setting}`
        : `CuffScript: ${EXE} was not found. Install CuffScript, put ${EXE} on the PATH, or set cuffscript.formatterPath.`;
    log(text);
    if (warnedMissing) {
        vscode.window.setStatusBarMessage("CuffScript: formatter not found", 5000);
        return;
    }
    warnedMissing = true;
    const choice = await vscode.window.showWarningMessage(text, "Open Settings");
    if (choice === "Open Settings") {
        vscode.commands.executeCommand("workbench.action.openSettings", "cuffscript.formatterPath");
    }
}

async function provideEdits(document, _options, token) {
    const { formatter, setting } = locate(document);
    if (!formatter) {
        reportMissing(setting);
        return [];
    }
    const source = document.getText();
    const result = await formatText(formatter, source, { token });
    if (!result.ok) {
        if (!result.cancelled) {
            vscode.window.setStatusBarMessage(`CuffScript: not formatted, ${result.message}`, 8000);
            if (result.details.trim()) log(`${document.uri.fsPath || document.uri.toString()}\n${result.details.trimEnd()}`);
        }
        return [];
    }
    if (result.text === source) return [];
    const whole = new vscode.Range(document.positionAt(0), document.positionAt(source.length));
    return [vscode.TextEdit.replace(whole, result.text)];
}

function activate(context) {
    context.subscriptions.push(
        new Diagnostics(log),
        vscode.languages.registerDocumentFormattingEditProvider("cuffscript", {
            provideDocumentFormattingEdits: provideEdits,
        }),
        vscode.workspace.onDidChangeConfiguration((event) => {
            if (event.affectsConfiguration("cuffscript.formatterPath")) warnedMissing = false;
        }),
        { dispose: () => output && output.dispose() },
    );
}

function deactivate() {}

module.exports = { activate, deactivate };
