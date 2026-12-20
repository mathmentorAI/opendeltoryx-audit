// Run with node --test tests/language.cjs. No calls to Gate or model providers.
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const test = require("node:test");
const assert = require("node:assert/strict");
const code = readFileSync("src/opendeltoryx_audit/web/i18n.js","utf8");
for (const [preferences, expected] of [
  [["es-MX", "en"], "es"],
  [["en-GB", "es"], "en"],
  [["fr", "es-ES"], "es"],
  [["de-DE"], "en"]
]) {
 test(preferences.join(", "), () => {
    const context = {navigator:{languages:preferences}, document:{documentElement:{}}};
    vm.runInNewContext(code,context);
    assert.equal(context.document.documentElement.lang,expected);
    assert.equal(context.t("Nueva auditoría"),expected==="es"?"Nueva auditoría":"New audit");
    assert.equal(context.t("Google Gemini"),"Google Gemini");
 });
}
