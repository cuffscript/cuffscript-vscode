"use strict";

const vscode = require("vscode");
const { findChecker, checkText, markedRange, forgetPrograms, EXE } = require("./checker");

const DELAY = 400; // milliseconds without a key
const ERRORS_PAGE = "https://github.com/cuffscript/cuffscript/blob/main/docs/reference/errors.md";

// Shows what `cuffc --check` finds in the open .cuff files: while they are written, or when they are saved.
class Diagnostics {
    constructor(log) {
        this.log = log;
        this.collection = vscode.languages.createDiagnosticCollection("cuffscript");
        this.running = new Map(); // by document: { timer, cancel }
        this.told = new Set(); // what the output channel has been told once
        this.listeners = [
            vscode.workspace.onDidOpenTextDocument((document) => this.schedule(document, 0)),
            vscode.workspace.onDidChangeTextDocument((event) => {
                if (event.contentChanges.length && this.when(event.document) === "onType") this.schedule(event.document, DELAY);
            }),
            vscode.workspace.onDidSaveTextDocument((document) => this.schedule(document, 0)),
            vscode.workspace.onDidCloseTextDocument((document) => this.forget(document)),
            vscode.workspace.onDidChangeConfiguration((event) => {
                if (event.affectsConfiguration("cuffscript.check") || event.affectsConfiguration("cuffscript.cuffcPath")) this.checkAll();
            }),
            vscode.workspace.onDidGrantWorkspaceTrust(() => this.checkAll()),
        ];
        this.checkAll();
    }

    settings(document) {
        return vscode.workspace.getConfiguration("cuffscript", document);
    }

    when(document) {
        return this.settings(document).get("check", "onType");
    }

    checkAll() {
        forgetPrograms();
        this.told.clear();
        for (const document of vscode.workspace.textDocuments) this.schedule(document, 0);
    }

    forget(document) {
        this.stop(document);
        this.collection.delete(document.uri);
    }

    stop(document) {
        const run = this.running.get(document);
        if (!run) return;
        clearTimeout(run.timer);
        run.cancel.cancel();
        run.cancel.dispose();
        this.running.delete(document);
    }

    schedule(document, delay) {
        // The old side of a comparison is a document too, and nobody writes in it.
        if (document.languageId !== "cuffscript" || document.uri.scheme === "git" || document.isClosed) return;
        this.stop(document);
        if (this.when(document) === "off") {
            this.collection.delete(document.uri);
            return;
        }
        const run = { cancel: new vscode.CancellationTokenSource() };
        run.timer = setTimeout(() => this.check(document, run), delay);
        this.running.set(document, run);
    }

    async check(document, run) {
        const setting = this.settings(document).get("cuffcPath", "");
        const folder = vscode.workspace.getWorkspaceFolder(document.uri);
        const checker = findChecker(setting, folder && folder.uri.fsPath);
        if (!checker) {
            this.tell(setting ? `The compiler set in cuffscript.cuffcPath was not found: ${setting}` : `${EXE} was not found, so files are not checked for mistakes.`);
            this.done(document, run, []);
            return;
        }
        const result = await checkText(checker, document.getText(), { token: run.cancel.token });
        if (this.running.get(document) !== run) return; // the text has changed, or the document is closed
        if (result.failed) this.tell(`Not checked: ${result.failed}`);
        else if (result.syntaxOnly) this.tell(`${checker} is older than CuffScript 7.0.0: only syntax errors are shown.`);
        this.done(document, run, result.problems || []);
    }

    done(document, run, problems) {
        run.cancel.dispose();
        this.running.delete(document);
        this.collection.set(document.uri, problems.map((problem) => this.diagnostic(document, problem)));
    }

    diagnostic(document, problem) {
        const line = Math.min(problem.line - 1, document.lineCount - 1);
        const { start, end } = markedRange(document.lineAt(line).text, problem.column, problem.marks);
        const text = problem.hint ? `${problem.message}\n${problem.hint}` : problem.message;
        const diagnostic = new vscode.Diagnostic(new vscode.Range(line, start, line, end), text, vscode.DiagnosticSeverity.Error);
        diagnostic.source = "cuffc";
        diagnostic.code = { value: problem.code, target: vscode.Uri.parse(`${ERRORS_PAGE}#${problem.code.toLowerCase()}`) };
        return diagnostic;
    }

    tell(text) {
        if (this.told.has(text)) return;
        this.told.add(text);
        this.log(text);
    }

    dispose() {
        for (const document of [...this.running.keys()]) this.stop(document);
        for (const listener of this.listeners) listener.dispose();
        this.collection.dispose();
    }
}

module.exports = { Diagnostics };
