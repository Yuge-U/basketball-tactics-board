const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../1_App/js/onedrive-storage.js"), "utf8");

// Separate browser sessions share only the simulated OneDrive files.
async function device(fetch) {
  const window = {
    location: { protocol: "https:", href: "https://example.test/app/index.html" },
    OneDriveConfig: { clientId: "11111111-1111-1111-1111-111111111111" },
    msal: { PublicClientApplication: class {} },
    ZeroOneConnection: { Auth: class {
      subscribe() {}
      client = {};
      async init() { return { username: "coach@example.invalid" }; }
      async token() { return "fixture"; }
      status() { return { state: "connected" }; }
    } }
  };
  vm.runInNewContext(source, { window, fetch, localStorage: { getItem: () => null }, Headers, URL, console });
  await window.OneDriveStorage.init();
  return window.OneDriveStorage;
}

test("layout files are shared across devices, cannot overwrite a name and stay out of play listings", async () => {
  let folder, layout;
  const fetch = async (url, options) => {
    const { pathname, searchParams } = new URL(url);
    const route = decodeURIComponent(pathname).replace("/v1.0/me/drive/", "");
    assert.equal(options.headers.get("Authorization"), "Bearer fixture");
    if (route === "special/approot") return Response.json({ id: "root" });
    if (route === "items/root/children") {
      if (!options.method) return Response.json({ value: folder ? [folder] : [] });
      assert.equal(options.method, "POST");
      const { name } = JSON.parse(options.body);
      assert.equal(name, "_canvas-layouts");
      folder = { id: "layouts", name, folder: {} };
      return Response.json(folder);
    }
    if (route === "items/layouts/children") {
      return Response.json({ value: layout ? [{ id: "a", name: "守備 2-3.canvas-layout", file: {} }] : [] });
    }
    if (route === "items/layouts:/守備 2-3.canvas-layout:/content") {
      assert.equal(options.method, "PUT");
      assert.equal(searchParams.get("@microsoft.graph.conflictBehavior"), "fail");
      if (layout) return Response.json({ error: { code: "nameAlreadyExists" } }, { status: 409 });
      layout = JSON.parse(options.body);
      return Response.json({ id: "a" });
    }
    if (route === "items/a/content") return Response.json(layout);
    throw new Error("Unexpected request " + route);
  };
  const first = await device(fetch);
  const second = await device(fetch);
  assert.equal((await first.listInitialLayouts()).length, 0);
  assert.equal(folder, undefined);
  const snapshot = { steps: [{ id: "step1", players: [], balls: [{ id: "b" }] }], activeStepId: "step1" };
  const saved = await first.saveInitialLayout("守備 2-3", snapshot);
  const list = await second.listInitialLayouts();
  assert.equal(list[0].name, saved.name);
  assert.equal(list[0].id, saved.id);
  await assert.rejects(second.saveInitialLayout(saved.name, {}), { code: "name-conflict" });
  await assert.rejects(second.saveInitialLayout("invalid/path", {}), { code: "invalid-name" });
  assert.equal(JSON.stringify(await second.loadInitialLayout(list[0].id)), JSON.stringify(snapshot));
  assert.equal((await second.list()).length, 0);
  layout = { format: "invalid" };
  await assert.rejects(second.loadInitialLayout(saved.id), { code: "invalid-layout" });
});
