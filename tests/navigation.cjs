// Exercise the actual renderer and click handler without a server or model.
const { readFileSync } = require("node:fs");
const vm = require("node:vm");
const test = require("node:test");
const assert = require("node:assert/strict");

function loadUI(language) {
  const elements = { bar: {}, app: {}, modal: { addEventListener() {}, showModal() { throw Error(this.innerHTML); } } };
  const handlers = {};
  const context = vm.createContext({
    navigator: { languages: [language] },
    location: { hash: "" },
    window: { scrollTo() {} },
    document: {
      documentElement: {},
      getElementById: (id) => elements[id],
      querySelector: () => ({ content: "" }),
      addEventListener: (type, handler) => { handlers[type] = handler; },
    },
    // Leave startup waiting for settings. Only local navigation is under test.
    fetch: () => new Promise(() => {}),
  });
  for (const file of ["i18n.js", "recovery.js", "stories.js", "app.js"]) {
    vm.runInContext(readFileSync("src/opendeltoryx_audit/web/" + file, "utf8"), context);
  }
  const click = (a) => handlers.click({ target: { closest: () => ({ dataset: { a } }) } });
  return { ...elements, click, context };
}

for (const [language, labels] of [
  ["es", ["Auditorías", "Ejemplos", "Para fabricantes de productos de IA", "Descargar"]],
  ["en", ["Audits", "Examples", "For AI product vendors", "Download"]],
]) {
  test(language + " keeps the complete header across navigation", async () => {
    const { click, bar, app } = loadUI(language);
    for (const action of ["makers", "history"]) {
      await click(action);
      const html = bar.innerHTML;
      assert.match(html, /data-a="makers"/);
      assert.match(html, /data-a="settings"/);
      assert.match(html, /href="https:\/\/github.com\/mathmentorAI\/opendeltoryx-audit\/archive\/refs\/heads\/main.zip"/);
      assert.deepEqual([...html.matchAll(/data-a="([^"]+)"/g)].map(m => m[1]),
        ["home", "history", "examples", "makers", "settings"]);
      for (const label of labels) assert.ok(html.includes(label), label);
      assert.match(app.innerHTML, action === "makers" ? /quickstart-integration\.md/ : /id="search"/);
    }
  });
}

test("only repeated scenarios appear in the comparison selector", () => {
  const { context } = loadUI("en");
  context.entries = ["single", "first", "second", "first", "second"].map(group => ({ group }));
  const groups = vm.runInContext("rows = entries; comparisonGroups()", context);
  assert.deepEqual([...groups.keys()], ["first", "second"]);
  assert.equal(groups.get("first").length, 2);
});
