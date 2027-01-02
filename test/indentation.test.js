"use strict";

// node --test test/indentation.test.js

const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

const { indentationRules } = JSON.parse(fs.readFileSync(path.join(__dirname, "../language-configuration.json"), "utf8"));
const opens = new RegExp(indentationRules.increaseIndentPattern);
const closes = new RegExp(indentationRules.decreaseIndentPattern);

test("a line that opens a block or a bracket indents the next one", () => {
    for (const line of ["if a do:", "    end or_else as Error e do:", "else do:  note: otherwise", "list xs = [", "print(", "} or_else do:", "map m = {  note: names"])
        assert.ok(opens.test(line), line);
    for (const line of ["if a do: print(1) end", "note: what to do:", "    note: (", "undo: ", "print(1)", "number x = 1  note: do:", "end"])
        assert.ok(!opens.test(line), line);
});

test("a line that closes one goes back", () => {
    for (const line of ["    end", "    end or_else do:", "    else if b do:", "    ]", "    }) or_else do:", "    else do: stop end"]) assert.ok(closes.test(line), line);
    for (const line of ["    ending = 1", "    end_time = 2", "    elsewhere()", "    print(1) end", "    endnote"]) assert.ok(!closes.test(line), line);
});
