// Helper factory ensuring every Defense Sprint problem conforms 100% to Section 7 schema
export function makeProblem(spec) {
  const required = [
    "id", "title", "member", "part", "mandatory", "priority", "category", "difficulty",
    "targetMinutes", "topics", "btlLink", "relatedClass", "relatedMethod", "sourcePath",
    "slide", "description", "contract", "constraints", "examples", "starterCode",
    "referenceCode", "wrongCode", "hints", "guided", "tests", "stepExplanation",
    "commonMistakes", "followUp"
  ];
  for (const k of required) {
    if (spec[k] === undefined) throw new Error(`Problem ${spec.id || "?"} missing field: ${k}`);
  }
  if (!Array.isArray(spec.hints) || spec.hints.length !== 3) {
    throw new Error(`Problem ${spec.id} must have exactly 3 progressive hints`);
  }
  if (!Array.isArray(spec.tests) || spec.tests.length < 6) {
    throw new Error(`Problem ${spec.id} must have >= 6 test cases (got ${spec.tests?.length})`);
  }
  return {
    judgeType: spec.judgeType || "java-method",
    className: spec.className || (spec.judgeType === "java-program" ? "Main" : "Solution"),
    timeoutMs: spec.timeoutMs || 5000,
    supportCode: spec.supportCode || null,
    ...spec
  };
}

export const tc = (label, inputDesc, expectedDesc, javaCheck, hidden = false, category = "standard") => ({
  label, inputDesc, expectedDesc, javaCheck, hidden, category
});

export const ioTc = (label, input, expected, hidden = false, category = "standard") => ({
  label, input, expected, hidden, category
});
