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

test("edit, rename and delete only the selected layout with matching OneDrive versions", async () => {
  let row = { id: "layout", name: "守備.canvas-layout", file: {}, eTag: '"v1"' };
  const other = { id: "play", name: "作戦.json", file: {}, eTag: '"v1"' };
  const writes = [];
  let failRename = false, conflict = false;
  const fetch = async (url, options) => {
    const route = new URL(url).pathname.replace("/v1.0/me/drive/", "");
    if (route === "special/approot") return Response.json({ id: "root" });
    if (route === "items/root/children") return Response.json({ value: [{ id: "folder", name: "_canvas-layouts", folder: {} }] });
    if (route === "items/folder/children") return Response.json({ value: [other, row].filter(Boolean) });
    assert.equal(options.headers.get("If-Match"), row.eTag);
    assert.equal(route, options.method === "PUT" ? "items/layout/content" : "items/layout");
    writes.push(options.method);
    if (conflict) return Response.json({}, { status: 412 });
    if (options.method === "DELETE") {
      row = null;
      return new Response(null, { status: 204 });
    }
    if (options.method === "PATCH") {
      if (failRename) return Response.json({ error: { code: "nameAlreadyExists" } }, { status: 409 });
      row.name = JSON.parse(options.body).name;
    } else {
      assert.equal(options.method, "PUT");
      assert.equal(JSON.parse(options.body).snapshot.steps[0].id, "edited");
    }
    row.eTag = '"v' + (writes.length + 1) + '"';
    return Response.json(row);
  };
  const one = await device(fetch);
  const two = await device(fetch);
  const [initial] = await one.listInitialLayouts();
  const snapshot = { steps: [{ id: "edited" }] };
  const edited = await one.saveInitialLayout(initial.name, snapshot, initial);
  assert.equal(edited.eTag, '"v2"');
  await assert.rejects(two.saveInitialLayout("変更", snapshot, initial), { code: "layout-changed" });
  await assert.rejects(two.deleteInitialLayout(initial), { code: "layout-changed" });
  await assert.rejects(one.deleteInitialLayout(other), { code: "layout-changed" });
  assert.deepEqual(writes, ["PUT"]);
  failRename = true;
  let partial;
  await assert.rejects(one.saveInitialLayout("攻撃", snapshot, edited), error => {
    partial = error.savedLayout;
    return error.code === "rename-failed" && partial.name === initial.name && partial.eTag === row.eTag;
  });
  failRename = false;
  const renamed = await one.saveInitialLayout("攻撃", snapshot, partial);
  assert.equal(row.name, "攻撃.canvas-layout");
  assert.equal(renamed.eTag, row.eTag);
  conflict = true;
  await assert.rejects(two.deleteInitialLayout(renamed), { code: "layout-changed" });
  conflict = false;
  await one.deleteInitialLayout(renamed);
  assert.equal((await two.listInitialLayouts()).length, 0);
  assert.deepEqual(writes, ["PUT", "PUT", "PATCH", "PUT", "PATCH", "DELETE", "DELETE"]);
});

test("recorded video is uploaded to the chosen folder without replacing an existing file", async () => {
  const file = new File(["recording"], "守備の練習.mp4", { type: "video/mp4" });
  let uploaded = false;
  const storage = await device(async (url, options) => {
    const { pathname, searchParams } = new URL(url);
    const route = decodeURIComponent(pathname).replace("/v1.0/me/drive/", "");
    if (route === "special/approot") return Response.json({ id: "root" });
    if (route === "items/root/children") return Response.json({ value: [{ id: "age", name: "U12", folder: {} }] });
    if (route === "items/age/children") return Response.json({ value: [{ id: "target", name: "Defense", folder: {} }] });
    assert.equal(route, "items/target:/守備の練習.mp4:/content");
    assert.equal(searchParams.get("@microsoft.graph.conflictBehavior"), "fail");
    assert.equal(options.method, "PUT");
    assert.equal(options.headers.get("Content-Type"), "video/mp4");
    assert.equal(options.body, file);
    if (uploaded) return Response.json({ error: { code: "nameAlreadyExists" } }, { status: 409 });
    uploaded = true;
    return Response.json({ id: "recording" });
  });
  await storage.saveRecording("U12/Defense", file);
  await assert.rejects(storage.saveRecording("U12/Defense", file), { code: "name-conflict" });
});
