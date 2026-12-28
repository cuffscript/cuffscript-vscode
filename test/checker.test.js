"use strict";

// node --test test/checker.test.js        CUFFC=path/to/cuffc to try a real one as well

const test = require("node:test");
const assert = require("node:assert");
const { parseReports, markedRange, checkText } = require("../src/checker");
const { findProgram } = require("../src/programs");

const REPORT = `ERROR: [E4-001] Check Error at line 2, column 7
  |
2 | print(totl)
  |       ^^^^ undefined variable 'totl'

ERROR: [E4-020] Check Error at line 10, column 8
   |
10 | number n = "a"
   |        ^ cannot assign a str value to number variable 'n'

  hint: a variable keeps the type it was declared with (number)

... and 3 more
`;

test("every report is read", () => {
    const problems = parseReports(REPORT);
    assert.deepStrictEqual(problems.map((p) => [p.code, p.line, p.column, p.marks, p.message, p.hint]), [
        ["E4-001", 2, 7, 4, "undefined variable 'totl'", ""],
        ["E4-020", 10, 8, 1, "cannot assign a str value to number variable 'n'", "a variable keeps the type it was declared with (number)"],
    ]);
    assert.deepStrictEqual(parseReports(REPORT.replace(/\n/g, "\r\n")), problems);
    assert.deepStrictEqual(parseReports(""), []);
});

test("the place is counted as VS Code counts", () => {
    assert.deepStrictEqual(markedRange("print(totl)", 7, 4), { start: 6, end: 10 });
    assert.deepStrictEqual(markedRange('print("한글" + nme)', 14, 3), { start: 13, end: 16 });
    assert.deepStrictEqual(markedRange('f("😀", nme)', 8, 3), { start: 8, end: 11 });
    assert.deepStrictEqual(markedRange('number n = "한글"', 12, 6), { start: 11, end: 15 });
    assert.deepStrictEqual(markedRange("print(1", 8, 1), { start: 6, end: 7 });
    assert.deepStrictEqual(markedRange("", 1, 1), { start: 0, end: 0 });
});

test("a program that is not there", async () => {
    assert.strictEqual(findProgram("cuffc", "no/such/file"), null);
    assert.strictEqual(findProgram("cuffc", "", undefined, { PATH: "" }), null);
    assert.ok((await checkText("no/such/file", "")).failed);
});

test("with a real cuffc", { skip: !process.env.CUFFC }, async () => {
    const cuffc = process.env.CUFFC;
    assert.deepStrictEqual((await checkText(cuffc, 'print("fine")\n')).problems, []);
    const result = await checkText(cuffc, 'str s = "안녕하세요" + nme\nprint(1 +)\n');
    assert.deepStrictEqual(result.problems.map((p) => [p.code, p.line]), [["E2-001", 2]]);
    if (!result.syntaxOnly) {
        const found = (await checkText(cuffc, 'str s = "안녕하세요" + nme\nnumber n = s\nprint(n)\n')).problems;
        assert.deepStrictEqual(found.map((p) => [p.code, p.line, p.column]), [["E4-001", 1, 19], ["E4-020", 2, 8]]);
    }
});
