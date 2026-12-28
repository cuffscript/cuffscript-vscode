"use strict";

const { exeName, findProgram, runWithInput } = require("./programs");

const EXE = exeName("cuffc");

// ERROR: [E4-001] Check Error at line 2, column 7
//   |
// 2 | print(totl)
//   |       ^^^^ undefined variable 'totl'
//
//   hint: ...
const HEADLINE = /^ERROR: \[(E\d+-\d+)\] (.*?) at line (\d+), column (\d+)/;
const MARKS = /^\s*\|[ \t]*(\^+)[ \t]?(.*)$/;
const GUTTER = /^\s*\|[ \t]*(.*)$/;
const HINT = /^\s*hint: (.*)$/;
const WIDE = /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]|[\u{1f300}-\u{1faff}\u{20000}-\u{3fffd}]/u;

function findChecker(setting, workspaceFolder, env = process.env) {
    return findProgram("cuffc", setting, workspaceFolder, env);
}

// Reads the reports that cuffc prints: [{ code, kind, line, column, marks, message, hint }]. Line and column count from 1, a
// column in characters, and `marks` is the width of what is marked in columns of a terminal.
function parseReports(text) {
    const problems = [];
    let current = null;
    let part = "";
    for (const line of text.split(/\r?\n/)) {
        const headline = HEADLINE.exec(line);
        if (headline) {
            current = { code: headline[1], kind: headline[2], line: Number(headline[3]), column: Number(headline[4]), marks: 1, message: headline[2], hint: "" };
            problems.push(current);
            part = "source";
            continue;
        }
        if (!current) continue;
        const marks = part === "source" && MARKS.exec(line);
        const hint = HINT.exec(line);
        if (marks) {
            current.marks = marks[1].length;
            if (marks[2].trim()) current.message = marks[2].trim();
            part = "message";
        } else if (hint) {
            current.hint = hint[1].trim();
            part = "hint";
        } else if (!line.trim()) {
            part = part === "source" ? part : "";
        } else if (part === "message" && GUTTER.test(line)) {
            current.message += `\n${GUTTER.exec(line)[1].trim()}`;
        } else if (part === "hint") {
            current.hint += `\n${line.trim()}`;
        }
    }
    return problems;
}

// Where the marked text is in its line, in UTF-16 units as VS Code counts: { start, end }. An error behind the last
// character marks that one.
function markedRange(lineText, column, marks) {
    const characters = Array.from(lineText);
    const first = Math.max(0, Math.min(column - 1, characters.length - 1));
    const start = characters.slice(0, first).join("").length;
    let end = start;
    let width = 0;
    for (let at = first; at < characters.length && width < marks; ++at) {
        end += characters[at].length;
        width += WIDE.test(characters[at]) ? 2 : 1;
    }
    return { start, end };
}

const syntaxOnly = new Set(); // the programs that have no --check

// Resolves to { problems, syntaxOnly } or { failed, cancelled }. A cuffc from before 7.0.0 has no --check: --ast reads the
// program as well, and finds the first syntax error.
async function checkText(checker, text, options = {}) {
    if (!syntaxOnly.has(checker)) {
        const result = await runWithInput(checker, ["--check", "-"], text, options);
        if (result.problem) return { failed: result.message, cancelled: result.problem === "cancelled" };
        if (!/unknown option '--check'/.test(result.stderr)) return outcome(result, false);
        syntaxOnly.add(checker);
    }
    const result = await runWithInput(checker, ["--ast", "-"], text, options);
    if (result.problem) return { failed: result.message, cancelled: result.problem === "cancelled" };
    return outcome(result, true);
}

function outcome(result, onlySyntax) {
    const problems = result.code === 0 ? [] : parseReports(result.stderr);
    if (result.code !== 0 && !problems.length) {
        const first = result.stderr.split(/\r?\n/).find((line) => line.trim());
        return { failed: first || `${EXE} ended with status ${result.code}` };
    }
    return { problems, syntaxOnly: onlySyntax };
}

function forgetPrograms() {
    syntaxOnly.clear();
}

module.exports = { findChecker, checkText, parseReports, markedRange, forgetPrograms, EXE };
