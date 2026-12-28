"use strict";

const { exeName, findProgram, runWithInput } = require("./programs");

const EXE = exeName("cufffmt");

function findFormatter(setting, workspaceFolder, env = process.env) {
    return findProgram("cufffmt", setting, workspaceFolder, env);
}

// Runs `cufffmt -` on the text. Resolves to { ok: true, text } or { ok: false, message, details }.
async function formatText(formatter, text, options = {}) {
    const result = await runWithInput(formatter, ["-"], text, options);
    if (result.problem) {
        const message = result.problem === "time" ? "the formatter did not finish" : result.message;
        return { ok: false, cancelled: result.problem === "cancelled", message, details: "" };
    }
    if (result.code === 0) return { ok: true, text: result.stdout };
    const details = result.stderr;
    const first = details.split(/\r?\n/).find((line) => line.trim()) || `exit status ${result.code}`;
    let message = first.replace(/^<stdin>:\s*/, "");
    if (/does not parse/.test(first)) {
        const where = /line (\d+), column (\d+)/.exec(details);
        message = where ? `syntax error at line ${where[1]}, column ${where[2]}` : "the file has a syntax error";
    }
    return { ok: false, message, details };
}

module.exports = { findFormatter, formatText, EXE };
