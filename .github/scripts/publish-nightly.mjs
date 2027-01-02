// Run only after all builds and minisign checks succeed. No credentials in build artifacts.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream, openAsBlob, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import nightlyNotes from '../../apps/readest-app/nightly-notes.json' with { type: 'json' };

const extension = JSON.parse(readFileSync(
  new URL('../../apps/readest-app/extensions/send-to-readest/manifest.json', import.meta.url),
)).version;
const manifest = 'latest.json';
const sums = 'SHA256SUMS.txt';
const nightly = /^fork-nightly-(\d+)\.(\d+)\.(\d+)-(\d{10})$/;

function platforms(v) {
  return {
    'android-arm64': `Readest_${v}_arm64.apk`,
    'android-armv7': `Readest_${v}_armv7.apk`,
    'android-legacy': `Readest_${v}_legacy.apk`,
    'android-universal': `Readest_${v}_armv7.apk`, // pre-ABI clients
    'darwin-aarch64': 'Readest_universal.app.tar.gz',
    'darwin-x86_64': 'Readest_universal.app.tar.gz',
    'linux-x86_64-appimage': `Readest_${v}_amd64.AppImage`,
    'linux-aarch64-appimage': `Readest_${v}_aarch64.AppImage`,
    'windows-x86_64': `Readest_${v}_x64-setup.exe`,
    'windows-x86_64-portable': `Readest_${v}_x64-portable.exe`,
    'windows-aarch64': `Readest_${v}_arm64-setup.exe`,
    'windows-aarch64-portable': `Readest_${v}_arm64-portable.exe`,
    kindle: `Readest_${v}_beta-kindle.zip`,
    kobo: `Readest_${v}_beta-kobo.zip`,
    'remarkable-paper-pro': `Readest_${v}_beta-remarkable-paper-pro.tar.gz`,
  };
}

export function releaseFiles(v) {
  return [
    ...[...new Set(Object.values(platforms(v)))].flatMap(name => [name, `${name}.sig`]),
    `Readest-${v}-1.koplugin.zip`,
    `Readest-${v}.crosspoint-plugin.zip`,
    `Readest-${v}.calibre-plugin.zip`,
    `send-to-readest-${extension}.zip`,
    `Readest-${v}-source.tar.gz`,
    'LICENSE',
  ];
}

async function digest(file) {
  assert(statSync(file).size > 0, `Empty asset: ${file}`);
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return `sha256:${hash.digest('hex')}`;
}

function newer(tag, previous) {
  if (!previous || !nightly.test(previous)) return true;
  const a = tag.match(nightly).slice(1).map(Number);
  const b = previous.match(nightly).slice(1).map(Number);
  const i = a.findIndex((n, index) => n !== b[index]);
  return i !== -1 && a[i] > b[i];
}

function uploaded(asset) {
  return asset?.state === 'uploaded' && asset.size > 0 && /^sha256:[0-9a-f]{64}$/.test(asset.digest);
}

export async function publish({ repo, sha, version, dir, api }) {
  const tag = `fork-nightly-${version}`;
  assert(nightly.test(tag) && /^[0-9a-f]{40}$/.test(sha), 'Invalid nightly version or commit');
  const url = `https://github.com/${repo}`;
  const title = `Readest Fork ${version}`;
  const path = name => join(dir, name);
  const files = releaseFiles(version);
  const checkTag = async () => {
    const ref = await api.tagSha(tag);
    assert(!ref || ref === sha, `Tag conflict: ${tag} points to ${ref}. Dispatch again next hour.`);
    return ref;
  };
  const ref = await checkTag();
  for (const name of files) assert(statSync(path(name)).size, `Empty asset: ${name}`);
  let release = await api.find(tag);
  if (!release) {
    release = await api.create({
      name: title,
      tag_name: tag,
      target_commitish: sha,
      draft: true,
      body: nightlyNotes.notes,
      generate_release_notes: false,
    });
  }
  const { id, draft } = release;
  assert(release.tag_name === tag && !release.prerelease, `Unexpected release for ${tag}`);
  if (draft) {
    // Drafts created before the fixed notes used the source link as their marker.
    const knownBody = release.body === nightlyNotes.notes || release.body?.includes(`${url}/tree/${sha}`);
    assert(release.target_commitish === sha && release.name === title && knownBody,
      `Draft conflict: ${tag} is not a Nightly draft for ${sha}`);
  } else {
    assert(ref === sha, `Missing Git tag for published release ${tag}`);
  }

  const inventory = async () => new Map((await api.assets(id)).map(a => [a.name, a]));
  const assets = await inventory();
  const expected = new Map();
  // A rebuild can produce different binaries and signatures. For a public release
  // preserve the original bytes; only restore files consistent with its checksums.
  for (const name of files) {
    const asset = assets.get(name);
    if (!draft && asset) assert(uploaded(asset), `Invalid published asset: ${name}`);
    expected.set(name, !draft && asset ? asset.digest : await digest(path(name)));
  }
  const entries = {};
  for (const [key, name] of Object.entries(platforms(version))) {
    const sig = `${name}.sig`;
    const local = readFileSync(path(sig), 'utf8');
    const signature = expected.get(sig) === await digest(path(sig))
      ? local : await api.text(assets.get(sig).id);
    assert(signature.trim(), `Empty signature for ${key}`);
    entries[key] = { signature: signature.trim(), url: `${url}/releases/download/${tag}/${name}` };
  }
  // GitHub's created_at can be the target commit date. Use the build hour so
  // the original manifest can be reconstructed on a later repair.
  const stamp = version.slice(-10);
  const date = `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6, 8)}`;
  const pub_date = new Date(`${date}T${stamp.slice(8)}:00:00+08:00`).toISOString();
  const json = { version, pub_date, notes: nightlyNotes.notes, platforms: entries };
  writeFileSync(path(manifest), `${JSON.stringify(json, null, 2)}\n`);
  expected.set(manifest, await digest(path(manifest)));
  const checksums = [...expected].map(([name, hash]) => `${hash.slice(7)}  ${name}\n`).join('');
  writeFileSync(path(sums), checksums);
  expected.set(sums, await digest(path(sums)));
  if (!draft) {
    for (const name of [manifest, sums]) {
      const asset = assets.get(name);
      if (asset) assert(uploaded(asset) && asset.digest === expected.get(name),
        `${tag}: ${name} checksum conflict. Re-run publish-release with the original artifacts.`);
    }
    assert(assets.has(sums) || files.every(name => assets.has(name)),
      `Cannot repair ${tag} without original checksums and assets`);
  }

  let count = 0;
  for (const [name, hash] of expected) {
    const asset = assets.get(name);
    if (uploaded(asset) && asset.digest === hash) continue;
    if (asset) {
      // Only a matching, unpublished draft may have stale uploads replaced.
      assert(draft && (await api.isDraft(id)), `Cannot replace published asset: ${name}`);
      await api.remove(asset.id);
    }
    console.log(`Uploading ${name}`);
    await api.upload(id, name, path(name));
    count++;
  }
  const remote = await inventory();
  for (const [name, hash] of expected) {
    const asset = remote.get(name);
    assert(uploaded(asset) && asset.digest === hash, `Incomplete or corrupt upload: ${name}`);
  }
  const finalRef = await checkTag();
  assert(draft || finalRef === sha, `Published tag disappeared: ${tag}`);
  const current = await api.latest();
  const promote = newer(tag, current?.tag_name);
  if (draft || promote) {
    await api.update(id, {
      draft: false,
      make_latest: String(promote),
      ...(draft && { body: nightlyNotes.notes }),
    });
  }
  assert(await checkTag() === sha, `Missing published tag: ${tag}`);
  if (promote) assert((await api.latest())?.tag_name === tag, `Latest release was not updated: ${tag}`);
  console.log(`${draft ? 'Published' : count ? 'Repaired' : 'Reused'} ${tag}: ${expected.size} verified assets`);
}

function github(repo, token) {
  async function request(path, { method = 'GET', json, file, optional, text } = {}) {
    const host = file ? 'uploads.github.com' : 'api.github.com';
    const response = await fetch(`https://${host}/repos/${repo}/${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: text ? 'application/octet-stream' : 'application/vnd.github+json',
        'Content-Type': file ? 'application/octet-stream' : 'application/json',
      },
      body: file ? await openAsBlob(file) : JSON.stringify(json),
    });
    if (optional && response.status === 404) return null;
    if (!response.ok) throw new Error(`${method} ${path}: ${response.status} ${await response.text()}`);
    if (response.status === 204) return;
    return text ? response.text() : response.json();
  }
  return {
    tagSha: async tag => {
      const ref = await request(`git/ref/tags/${tag}`, { optional: true });
      if (!ref) return null;
      return ref.object.type === 'commit' ? ref.object.sha : (await request(`commits/${tag}`)).sha;
    },
    find: async tag => {
      // The by-tag endpoint only finds published releases. Include private drafts.
      let match;
      for (let page = 1; ; page++) {
        const list = await request(`releases?per_page=100&page=${page}`);
        for (const release of list.filter(r => r.tag_name === tag)) {
          assert(!match, `Duplicate releases for ${tag}`);
          match = release;
        }
        if (list.length < 100) return match;
      }
    },
    create: json => request('releases', { method: 'POST', json }),
    latest: () => request('releases/latest', { optional: true }),
    assets: id => request(`releases/${id}/assets?per_page=100`),
    isDraft: async id => (await request(`releases/${id}`)).draft,
    text: id => request(`releases/assets/${id}`, { text: true }),
    remove: id => request(`releases/assets/${id}`, { method: 'DELETE' }),
    upload: (id, name, file) => request(`releases/${id}/assets?name=${encodeURIComponent(name)}`, { method: 'POST', file }),
    update: (id, json) => request(`releases/${id}`, { method: 'PATCH', json }),
  };
}

if (import.meta.main) {
  const { GITHUB_REPOSITORY: repo, GITHUB_SHA: sha, VERSION: version, GH_TOKEN } = process.env;
  assert(GH_TOKEN && repo === 'greencloud7173/readest', 'Expected the fork repository and release token');
  await publish({ repo, sha, version, dir: 'release-out', api: github(repo, GH_TOKEN) });
}
