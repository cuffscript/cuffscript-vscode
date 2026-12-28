"use strict";

const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

function exeName(name) {
    return process.platform === "win32" ? `${name}.exe` : name;
}

// Where the Windows installer puts CuffScript's programs, for a VS Code started before the installer changed PATH.
function installedCandidates(name, env = process.env) {
    if (process.platform !== "win32") return [];
    const places = [];
    if (env.LOCALAPPDATA) places.push(path.join(env.LOCALAPPDATA, "Programs", "CuffScript", exeName(name)));
    if (env.ProgramFiles) places.push(path.join(env.ProgramFiles, "CuffScript", exeName(name)));
    return places;
}

function isFile(file) {
    try {
        return fs.statSync(file).isFile();
    } catch {
        return false;
    }
}

function onPath(name, env = process.env) {
    const dirs = (env.PATH || env.Path || "").split(path.delimiter).filter(Boolean);
    return dirs.map((dir) => path.join(dir, exeName(name))).find(isFile) || null;
}

// The setting wins when it is given; a relative setting is read from the workspace folder. Returns null when nothing is found.
function findProgram(name, setting, workspaceFolder, env = process.env) {
    const given = (setting || "").trim();
    if (given) {
        let file = given.startsWith("~") ? path.join(os.homedir(), given.slice(1)) : given;
        if (!path.isAbsolute(file) && workspaceFolder) file = path.join(workspaceFolder, file);
        return isFile(file) ? file : null;
    }
    return onPath(name, env) || installedCandidates(name, env).find(isFile) || null;
}

// Runs a program with the text as its input. Resolves to { code, stdout, stderr }, or to { problem: "start" | "time" |
// "cancelled", message }.
function runWithInput(file, args, text, { timeoutMs = 10000, token } = {}) {
    return new Promise((resolve) => {
        let child;
        try {
            child = spawn(file, args, { windowsHide: true });
        } catch (error) {
            resolve({ problem: "start", message: `could not run ${file}: ${error.message}` });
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
            finish({ problem: "time", message: `${path.basename(file)} did not finish` });
        }, timeoutMs);
        if (token) {
            cancelListener = token.onCancellationRequested(() => {
                child.kill();
                finish({ problem: "cancelled", message: "cancelled" });
            });
        }
        child.stdout.on("data", (chunk) => out.push(chunk));
        child.stderr.on("data", (chunk) => err.push(chunk));
        child.on("error", (error) => finish({ problem: "start", message: `could not run ${file}: ${error.message}` }));
        child.on("close", (code) =>
            finish({ code, stdout: Buffer.concat(out).toString("utf8"), stderr: Buffer.concat(err).toString("utf8") }),
        );
        child.stdin.on("error", () => {});
        child.stdin.end(Buffer.from(text, "utf8"));
    });
}

module.exports = { exeName, findProgram, installedCandidates, runWithInput };
