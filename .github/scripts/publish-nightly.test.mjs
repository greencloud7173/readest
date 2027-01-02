import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { publish, releaseFiles } from './publish-nightly.mjs';

const repo = 'greencloud7173/readest';
const version = '0.12.36-2027010205';
const tag = `fork-nightly-${version}`;
const sha = 'a'.repeat(40);
const mac = 'Readest_universal.app.tar.gz';

function fixture(t, buildVersion = version) {
  const dir = mkdtempSync(join(tmpdir(), 'nightly-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const files = releaseFiles(buildVersion);
  for (const name of files) writeFileSync(join(dir, name), `contents-${name}`);
  const data = new Map();
  const uploads = [];
  let release;
  const api = {
    tagSha: async () => api.ref,
    find: async () => release,
    latest: async () => api.current,
    isDraft: async id => id === release.id && release.draft,
    create: async (fields) => {
      assert.equal(fields.draft, true);
      assert.equal(fields.target_commitish, sha);
      assert.equal(fields.tag_name, `fork-nightly-${buildVersion}`);
      assert.equal(fields.generate_release_notes, false);
      assert.equal(fields.body, 'Fork nightly build');
      release = { ...fields, id: 123, created_at: '2027-01-01T21:31:00Z' };
      return release;
    },
    assets: async () => Array.from(data, ([name, bytes]) => ({
      name, id: name, state: 'uploaded', size: bytes.length,
      digest: `sha256:${createHash('sha256').update(bytes).digest('hex')}`,
    })),
    text: async (id) => data.get(id).toString(),
    remove: async (id) => {
      assert.ok(release.draft);
      data.delete(id);
    },
    upload: async (id, name, file) => {
      assert.equal(id, release.id);
      if (api.fail === name) throw new Error('interrupted');
      assert.ok(!data.has(name));
      uploads.push(name);
      if (api.drop !== name) data.set(name, readFileSync(file));
    },
    update: async (id, fields) => {
      assert.equal(id, release.id);
      assert.equal(data.size, files.length + 2);
      assert.equal(fields.draft, false);
      api.ref = sha;
      Object.assign(release, fields);
      if (fields.make_latest === 'true') api.current = release;
    },
  };
  return { api, data, uploads, dir, run: () => publish({ repo, sha, version: buildVersion, dir, api }) };
}

test('GitHub and the manifest use identical literal notes across hours, dates and base versions', async (t) => {
  for (const build of [version, '0.12.36-2027010215', '0.12.37-2027010305']) {
    const { api, data, run } = fixture(t, build);
    await run();
    assert.equal(api.current.body, 'Fork nightly build');
    assert.equal(JSON.parse(data.get('latest.json')).notes, api.current.body);
  }
});

test('only a recognized draft can be resumed and its old source links are replaced on publication', async (t) => {
  const { api, data, run } = fixture(t);
  api.fail = 'SHA256SUMS.txt';
  await assert.rejects(run, /interrupted/);
  const draft = await api.find();
  api.fail = null;
  draft.body = 'Unrelated draft';
  await assert.rejects(run, /Draft conflict/);
  draft.body = `[License and notices](https://github.com/${repo}/tree/${sha}#license)`;
  data.set('latest.json', Buffer.from('{"notes":"Readest Fork Nightly"}'));
  await run();
  assert.equal(api.current.body, 'Fork nightly build');
  assert.equal(JSON.parse(data.get('latest.json')).notes, api.current.body);
});

test('creates a complete draft even with an orphan tag; reuses a published build', async (t) => {
  const { api, run, data, uploads, dir } = fixture(t);
  api.ref = sha;
  await run();
  assert.equal(api.current.tag_name, tag);
  const manifest = JSON.parse(data.get('latest.json'));
  assert.equal(manifest.version, version);
  assert.equal(manifest.pub_date, '2027-01-01T21:00:00.000Z');
  assert.equal(Object.keys(manifest.platforms).length, 15);
  assert.deepEqual(manifest.platforms['android-universal'], manifest.platforms['android-armv7']);
  assert.deepEqual(manifest.platforms['darwin-x86_64'], manifest.platforms['darwin-aarch64']);
  assert.equal(manifest.platforms.kobo.url, `https://github.com/${repo}/releases/download/${tag}/Readest_${version}_beta-kobo.zip`);
  for (const { url, signature } of Object.values(manifest.platforms)) {
    assert.equal(data.get(`${url.split('/').pop()}.sig`).toString(), signature);
  }
  writeFileSync(join(dir, mac), 'different rebuild');
  uploads.length = 0;
  await run();
  assert.equal(uploads.length, 0);
});

test('resumes an interrupted draft, repairs only missing published assets', async (t) => {
  const { api, data, uploads, run, dir } = fixture(t);
  api.fail = 'latest.json';
  await assert.rejects(run, /interrupted/);
  assert.ok((await api.find()).draft);
  api.fail = null;
  const previous = [...uploads];
  uploads.length = 0;
  await run();
  assert.ok(uploads.every(name => !previous.includes(name)));
  for (const name of [mac, 'latest.json', 'SHA256SUMS.txt']) {
    data.delete(name);
    uploads.length = 0;
    await run();
    assert.deepEqual(uploads, [name]);
  }
  data.delete(mac);
  writeFileSync(join(dir, mac), 'different rebuild');
  await assert.rejects(run, /checksum/i);
  assert.equal(data.has(mac), false);
});

test('rejects another commit, missing platform or incomplete remote upload', async (t) => {
  const { api, dir, run } = fixture(t);
  api.ref = 'b'.repeat(40);
  await assert.rejects(run, /conflict/i);
  api.ref = null;
  rmSync(join(dir, mac));
  await assert.rejects(run, /Readest_universal/);
  assert.equal(await api.find(), undefined);
  writeFileSync(join(dir, mac), 'mac');
  api.drop = mac;
  await assert.rejects(run, /Readest_universal/);
  assert.ok((await api.find()).draft);
});

test('a delayed retry cannot roll back latest', async (t) => {
  const { api, run } = fixture(t);
  api.current = { tag_name: 'fork-nightly-0.12.37-2027010305' };
  await run();
  assert.equal((await api.find()).make_latest, 'false');
  assert.equal(api.current.tag_name, 'fork-nightly-0.12.37-2027010305');
});

test('an interrupted draft can be restaged for the same SHA but not for another one', async (t) => {
  const { api, data, dir, run } = fixture(t);
  api.fail = 'latest.json';
  await assert.rejects(run, /interrupted/);
  api.fail = null;
  const draft = await api.find();
  draft.target_commitish = 'b'.repeat(40);
  await assert.rejects(run, /Draft conflict/);
  draft.target_commitish = sha;
  writeFileSync(join(dir, mac), 'rebuild');
  writeFileSync(join(dir, `${mac}.sig`), 'new signature');
  await run();
  assert.equal(data.get(mac).toString(), 'rebuild');
  assert.equal(JSON.parse(data.get('latest.json')).platforms['darwin-x86_64'].signature, 'new signature');
});
