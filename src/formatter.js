"use strict";

const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const EXE = process.platform === "win32" ? "cufffmt.exe" : "cufffmt";

// Where the Windows installer puts cufffmt, for a VS Code started before the installer changed PATH.
function installedCandidates(env = process.env) {
    if (process.platform !== "win32") return [];
    const places = [];
    if (env.LOCALAPPDATA) places.push(path.join(env.LOCALAPPDATA, "Programs", "CuffScript", EXE));
    if (env.ProgramFiles) places.push(path.join(env.ProgramFiles, "CuffScript", EXE));
    return places;
}

function isFile(file) {
    try {
        return fs.statSync(file).isFile();
    } catch {
        return false;
    }
}

function onPath(env = process.env) {
    const dirs = (env.PATH || env.Path || "").split(path.delimiter).filter(Boolean);
    for (const dir of dirs) {
        const file = path.join(dir, EXE);
        if (isFile(file)) return file;
    }
    return null;
}

// The setting wins when it is given; a relative setting is read from the workspace folder. Returns null when nothing is found.
function findFormatter(setting, workspaceFolder, env = process.env) {
    const given = (setting || "").trim();
    if (given) {
        let file = given.startsWith("~") ? path.join(os.homedir(), given.slice(1)) : given;
        if (!path.isAbsolute(file) && workspaceFolder) file = path.join(workspaceFolder, file);
        return isFile(file) ? file : null;
    }
    return onPath(env) || installedCandidates(env).find(isFile) || null;
}

// Runs `cufffmt -` on the text. Resolves to { ok: true, text } or { ok: false, message, details }.
function formatText(formatter, text, { timeoutMs = 10000, token } = {}) {
    return new Promise((resolve) => {
        let child;
        try {
            child = spawn(formatter, ["-"], { windowsHide: true });
        } catch (error) {
            resolve({ ok: false, message: `could not start ${formatter}: ${error.message}`, details: "" });
            return;
        }
        const out = [];
        const err = [];
        let settled = false;
        let cancelListener;
        const finish = (result) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            if (cancelListener && cancelListener.dispose) cancelListener.dispose();
            resolve(result);
        };
        const timer = setTimeout(() => {
            child.kill();
            finish({ ok: false, message: "the formatter did not finish", details: "" });
        }, timeoutMs);
        if (token) {
            cancelListener = token.onCancellationRequested(() => {
                child.kill();
                finish({ ok: false, cancelled: true, message: "cancelled", details: "" });
            });
        }
        child.stdout.on("data", (chunk) => out.push(chunk));
        child.stderr.on("data", (chunk) => err.push(chunk));
        child.on("error", (error) => finish({ ok: false, message: `could not run ${formatter}: ${error.message}`, details: "" }));
        child.on("close", (code) => {
            const details = Buffer.concat(err).toString("utf8");
            if (code === 0) {
                finish({ ok: true, text: Buffer.concat(out).toString("utf8") });
                return;
            }
            const first = details.split(/\r?\n/).find((line) => line.trim()) || `exit status ${code}`;
            let message = first.replace(/^<stdin>:\s*/, "");
            if (/does not parse/.test(first)) {
                const where = /line (\d+), column (\d+)/.exec(details);
                message = where ? `syntax error at line ${where[1]}, column ${where[2]}` : "the file has a syntax error";
            }
            finish({ ok: false, message, details });
        });
        child.stdin.on("error", () => {});
        child.stdin.end(Buffer.from(text, "utf8"));
    });
}

module.exports = { findFormatter, formatText, installedCandidates, EXE };
