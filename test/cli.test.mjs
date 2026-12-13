import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { chmod, mkdtemp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cli = path.join(repoRoot, 'bin', 'cli.mjs');
const rulesDir = path.join(repoRoot, 'rules');

const EXPECTED_RULES = [
  'aesthetics/bento-product.md',
  'aesthetics/bold-startup.md',
  'aesthetics/clean-saas.md',
  'aesthetics/dark-dev-tool.md',
  'aesthetics/ecommerce-luxury.md',
  'aesthetics/editorial-minimal.md',
  'anti-patterns.md',
  'components/buttons-and-actions.md',
  'components/cards-and-containers.md',
  'components/forms-and-inputs.md',
  'components/overlays-and-feedback.md',
  'components/tables-and-data.md',
  'foundations/color-systems.md',
  'foundations/elevation-and-borders.md',
  'foundations/motion-and-polish.md',
  'foundations/spacing-and-grid.md',
  'foundations/internationalization.md',
  'foundations/typography.md',
  'index.md',
  'layouts/articles-and-prose.md',
  'layouts/auth-and-onboarding.md',
  'layouts/dashboards-and-apps.md',
  'layouts/hero-sections.md',
  'layouts/landing-page-flow.md',
  'layouts/navigation-and-footers.md',
  'layouts/pricing-and-conversion.md',
  'layouts/settings-and-profile.md',
  'sources.md',
  'SKILL.md',
  'workflow/coding-guidelines.md',
  'workflow/project-memory.md',
].sort((a, b) => a.localeCompare(b, 'en'));

function run(args, cwd, env = {}) {
  return spawnSync(process.execPath, [cli, ...args], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
}

// Fake npx on PATH: records its arguments instead of downloading anything.
async function fakeNpx(dir, exitCode = 0) {
  const binDir = path.join(dir, 'fake-bin');
  await mkdir(binDir, { recursive: true });
  const log = path.join(dir, 'npx-args.txt');
  const script = path.join(binDir, 'npx');
  await writeFile(script, `#!/bin/sh\necho "$@" > "${log}"\nexit ${exitCode}\n`);
  await chmod(script, 0o755);
  return { env: { PATH: `${binDir}${path.delimiter}${process.env.PATH}` }, log };
}

async function writePkg(cwd, pkg) {
  await writeFile(path.join(cwd, 'package.json'), typeof pkg === 'string' ? pkg : JSON.stringify(pkg));
}

async function writeSkill(cwd, dir, name) {
  const skillDir = path.join(cwd, dir, 'skills', name);
  await mkdir(skillDir, { recursive: true });
  await writeFile(path.join(skillDir, 'SKILL.md'), '# skill\n');
}

const VERCEL_SKILLS = [
  'vercel-react-best-practices',
  'vercel-composition-patterns',
  'web-design-guidelines',
  'vercel-react-view-transitions',
];

// Runs fn(cwd, npx) with a project dir and a fake npx kept outside it.
async function withReactProject(pkg, exitCode, fn) {
  const cwd = await tempCwd();
  const tools = await tempCwd();
  try {
    if (pkg !== null) await writePkg(cwd, pkg);
    await fn(cwd, await fakeNpx(tools, exitCode));
  } finally {
    await rm(cwd, { recursive: true, force: true });
    await rm(tools, { recursive: true, force: true });
  }
}

function assertOk(res) {
  assert.equal(
    res.status,
    0,
    `exit ${res.status}\nstdout:\n${res.stdout}\nstderr:\n${res.stderr}`,
  );
}

async function tempCwd() {
  return mkdtemp(path.join(tmpdir(), 'pixel-rules-'));
}

async function walkFiles(dir, base = dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walkFiles(full, base)));
    else if (entry.isFile()) files.push(path.relative(base, full).split(path.sep).join('/'));
  }
  files.sort((a, b) => a.localeCompare(b, 'en'));
  return files;
}

async function sha256(file) {
  const buf = await readFile(file);
  return createHash('sha256').update(buf).digest('hex');
}

async function snapshotTree(dir) {
  if (!existsSync(dir)) return null;
  const files = await walkFiles(dir);
  const hashes = {};
  for (const rel of files) hashes[rel] = await sha256(path.join(dir, rel));
  return hashes;
}

describe('pixel-rules cli', () => {
  test('package.json exposes the npx bin with no runtime dependencies', async () => {
    const pkg = JSON.parse(await readFile(path.join(repoRoot, 'package.json'), 'utf8'));
    assert.equal(pkg.name, 'pixel-rules');
    assert.equal(pkg.bin['pixel-rules'], 'bin/cli.mjs');
    assert.deepEqual(pkg.files, ['bin', 'rules', 'README.md']);
    assert.deepEqual(pkg.engines, { node: '>=18' });
    assert.equal(pkg.scripts.test, 'node --test');
    assert.equal(pkg.dependencies, undefined);
  });

  test('cli is executable and starts with a node shebang', async () => {
    const info = await stat(cli);
    assert.ok(info.mode & 0o111, 'bin/cli.mjs should be executable');
    const text = await readFile(cli, 'utf8');
    assert.ok(text.startsWith('#!/usr/bin/env node\n'));
  });

  test('rules directory is the intact 31-file knowledge base', async () => {
    const files = await walkFiles(rulesDir);
    assert.deepEqual(files, EXPECTED_RULES);
    for (const rel of files) {
      if (rel === 'SKILL.md') continue; // skill manifest, not a rule file
      const text = await readFile(path.join(rulesDir, rel), 'utf8');
      const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
      assert.ok(lines >= 60, `${rel} looks truncated (${lines} lines)`);
      assert.ok(Buffer.byteLength(text) >= 3500, `${rel} looks truncated`);
    }
  });

  test('SKILL.md declares the pixel-rules skill for npx skills add', async () => {
    const text = await readFile(path.join(rulesDir, 'SKILL.md'), 'utf8');
    const front = text.match(/^---\n([\s\S]*?)\n---\n/);
    assert.ok(front, 'SKILL.md needs YAML frontmatter');
    assert.match(front[1], /^name: pixel-rules$/m);
    const description = front[1].match(/^description: (.+)$/m);
    assert.ok(description, 'SKILL.md needs a description');
    assert.ok(description[1].length <= 1024, 'description must be ≤ 1024 characters');
  });

  test('--help documents non-destructive re-runs and the flags', async () => {
    const res = run(['--help'], repoRoot);
    assertOk(res);
    assert.equal(res.stderr, '');
    assert.match(res.stdout, /--dir/);
    assert.match(res.stdout, /--force/);
    assert.match(res.stdout, /--dry-run/);
    assert.match(res.stdout, /--list/);
    assert.match(res.stdout, /--no-react-skills/);
    assert.match(res.stdout, /--version/);
    assert.match(res.stdout, /\.agents\/pixel-rules/);
    assert.match(res.stdout, /files you edited are kept/i);
    assert.match(res.stdout, /never deleted/i);
  });

  test('--version prints the package version', async () => {
    const pkg = JSON.parse(await readFile(path.join(repoRoot, 'package.json'), 'utf8'));
    const res = run(['--version'], repoRoot);
    assertOk(res);
    assert.equal(res.stdout.trim(), `pixel-rules ${pkg.version}`);
  });

  test('--list prints the 31 bundled rule files', async () => {
    const res = run(['--list'], repoRoot);
    assertOk(res);
    const listed = res.stdout.trim().split('\n');
    assert.deepEqual(listed, EXPECTED_RULES);
  });

  test('unknown flags and a missing --dir path fail', async () => {
    const cwd = await tempCwd();
    try {
      const unknown = run(['--explode'], cwd);
      assert.equal(unknown.status, 1);
      assert.match(unknown.stderr, /Unknown option: --explode/);
      assert.equal(existsSync(path.join(cwd, '.agents')), false);

      const missing = run(['--dir'], cwd);
      assert.equal(missing.status, 1);
      assert.match(missing.stderr, /--dir requires a path/);
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  });

  test('default install copies all 31 files and leaves the rest of .agents alone', async () => {
    const cwd = await tempCwd();
    try {
      const siblingDir = path.join(cwd, '.agents', 'other');
      await mkdir(siblingDir, { recursive: true });
      const sibling = path.join(cwd, '.agents', 'keep.txt');
      await writeFile(sibling, 'do-not-touch');
      const nested = path.join(siblingDir, 'nested.md');
      await writeFile(nested, 'still here');
      const before = await stat(sibling);
      const repoAgents = path.join(repoRoot, '.agents');
      const repoBefore = await snapshotTree(repoAgents);

      const res = run([], cwd);
      assertOk(res);
      assert.match(res.stdout, /Installed 31 files into \.agents\/pixel-rules\./);
      assert.match(res.stdout, /reference \.agents\/pixel-rules\/index\.md in your agent instructions\./);
      assert.deepEqual(await snapshotTree(repoAgents), repoBefore);

      const installed = await walkFiles(path.join(cwd, '.agents', 'pixel-rules'));
      assert.deepEqual(installed, EXPECTED_RULES);
      for (const rel of EXPECTED_RULES) {
        assert.equal(
          await sha256(path.join(cwd, '.agents', 'pixel-rules', rel)),
          await sha256(path.join(rulesDir, rel)),
          rel,
        );
      }

      assert.equal(await readFile(sibling, 'utf8'), 'do-not-touch');
      assert.equal(await readFile(nested, 'utf8'), 'still here');
      const after = await stat(sibling);
      assert.equal(before.mtimeMs, after.mtimeMs);
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  });

  test('re-run keeps local edits, restores missing files, and preserves extras', async () => {
    const cwd = await tempCwd();
    try {
      assertOk(run([], cwd));
      const indexPath = path.join(cwd, '.agents', 'pixel-rules', 'index.md');
      const original = await readFile(indexPath);
      const beforeMtime = (await stat(path.join(cwd, '.agents', 'pixel-rules', 'sources.md'))).mtimeMs;
      await writeFile(indexPath, `${original.toString('utf8')}\nlocal edit\n`);
      await rm(path.join(cwd, '.agents', 'pixel-rules', 'aesthetics', 'clean-saas.md'));
      const extra = path.join(cwd, '.agents', 'pixel-rules', 'custom-notes.md');
      await writeFile(extra, 'user note');

      const again = run([], cwd);
      assertOk(again);
      assert.match(again.stdout, /already exists/);
      assert.match(again.stdout, /kept 1 local edit/);
      assert.match(again.stdout, /index\.md/);
      assert.match(again.stdout, /--force/);
      assert.match(await readFile(indexPath, 'utf8'), /local edit/);
      assert.equal(
        await sha256(path.join(cwd, '.agents', 'pixel-rules', 'aesthetics', 'clean-saas.md')),
        await sha256(path.join(rulesDir, 'aesthetics', 'clean-saas.md')),
      );
      assert.equal(await readFile(extra, 'utf8'), 'user note');
      const afterMtime = (await stat(path.join(cwd, '.agents', 'pixel-rules', 'sources.md'))).mtimeMs;
      assert.equal(beforeMtime, afterMtime);

      const forced = run(['--force'], cwd);
      assertOk(forced);
      assert.match(forced.stdout, /Installed 1 file into \.agents\/pixel-rules\./);
      assert.equal(await sha256(indexPath), await sha256(path.join(rulesDir, 'index.md')));
      assert.equal(await readFile(extra, 'utf8'), 'user note');

      const fresh = run([], cwd);
      assertOk(fresh);
      assert.match(fresh.stdout, /up to date \(31 files unchanged\)/);
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  });

  test('--dry-run writes nothing', async () => {
    const cwd = await tempCwd();
    try {
      const res = run(['--dry-run'], cwd);
      assertOk(res);
      assert.match(res.stdout, /Dry run: would write 31 files to \.agents\/pixel-rules\./);
      assert.match(res.stdout, /No files were written\./);
      assert.equal(existsSync(path.join(cwd, '.agents')), false);

      assertOk(run([], cwd));
      const indexPath = path.join(cwd, '.agents', 'pixel-rules', 'index.md');
      await writeFile(indexPath, 'leave me\n');
      const dry = run(['--dry-run'], cwd);
      assertOk(dry);
      assert.match(dry.stdout, /Would keep local edits/);
      assert.match(dry.stdout, /index\.md/);
      assert.equal(await readFile(indexPath, 'utf8'), 'leave me\n');
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  });

  test('--dir installs at a custom path and does not create .agents', async () => {
    const cwd = await tempCwd();
    try {
      const spaced = run(['--dir', 'design-rules'], cwd);
      assertOk(spaced);
      assert.match(spaced.stdout, /Installed 31 files into design-rules\./);
      assert.equal(existsSync(path.join(cwd, '.agents')), false);
      assert.deepEqual(await walkFiles(path.join(cwd, 'design-rules')), EXPECTED_RULES);

      const equals = run(['--dir=nested/rules'], cwd);
      assertOk(equals);
      assert.match(equals.stdout, /Installed 31 files into nested\/rules\./);
      assert.equal(
        await sha256(path.join(cwd, 'nested', 'rules', 'index.md')),
        await sha256(path.join(rulesDir, 'index.md')),
      );
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  });

  test('refuses to install when a parent of the target is a file', async () => {
    const cwd = await tempCwd();
    try {
      const blocker = path.join(cwd, '.agents');
      await writeFile(blocker, 'not a directory');
      const res = run([], cwd);
      assert.equal(res.status, 1);
      assert.match(res.stderr, /not a directory/);
      assert.equal(await readFile(blocker, 'utf8'), 'not a directory');
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  });

  test('npm pack ships bin and all 31 rule files, and npx installs from the tarball', async () => {
    const packDir = await tempCwd();
    const appDir = await tempCwd();
    try {
      const pack = spawnSync('npm', ['pack', '--pack-destination', packDir, '--json'], {
        cwd: repoRoot,
        encoding: 'utf8',
      });
      assert.equal(pack.status, 0, pack.stderr);
      const meta = JSON.parse(pack.stdout);
      const tarball = path.join(packDir, meta[0].filename);
      assert.equal(existsSync(tarball), true);

      const listed = spawnSync('tar', ['-tzf', tarball], { encoding: 'utf8' });
      assert.equal(listed.status, 0, listed.stderr);
      const names = new Set(listed.stdout.split('\n').filter(Boolean));
      assert.ok(names.has('package/bin/cli.mjs'));
      assert.ok(names.has('package/README.md'));
      assert.ok(names.has('package/package.json'));
      for (const rel of EXPECTED_RULES) {
        assert.ok(names.has(`package/rules/${rel}`), `missing package/rules/${rel}`);
      }
      assert.equal([...names].some((name) => name.includes('/test/')), false);
      assert.equal([...names].some((name) => name.includes('/.agents/')), false);

      const exec = spawnSync(
        'npx',
        ['--yes', '--package', tarball, 'pixel-rules'],
        { cwd: appDir, encoding: 'utf8', timeout: 120000 },
      );
      assert.equal(
        exec.status,
        0,
        `exit ${exec.status}\nstdout:\n${exec.stdout}\nstderr:\n${exec.stderr}`,
      );
      assert.match(exec.stdout, /Installed 31 files into \.agents\/pixel-rules\./);
      const installed = await walkFiles(path.join(appDir, '.agents', 'pixel-rules'));
      assert.deepEqual(installed, EXPECTED_RULES);
      assert.equal(
        await sha256(path.join(appDir, '.agents', 'pixel-rules', 'index.md')),
        await sha256(path.join(rulesDir, 'index.md')),
      );
    } finally {
      await rm(packDir, { recursive: true, force: true });
      await rm(appDir, { recursive: true, force: true });
    }
  });
});

describe('pixel-rules react skills', { skip: process.platform === 'win32' }, () => {
  test('React project installs all four Vercel skills', async () => {
    await withReactProject({ dependencies: { react: '^19.0.0' } }, 0, async (cwd, npx) => {
      const res = run([], cwd, npx.env);
      assertOk(res);
      assert.match(res.stdout, /React project detected\. Installing Vercel React skills/);
      assert.equal(
        (await readFile(npx.log, 'utf8')).trim(),
        `--yes skills add vercel-labs/agent-skills --skill ${VERCEL_SKILLS.join(' ')} -y`,
      );
    });
  });

  test('Next.js project is detected', async () => {
    await withReactProject({ dependencies: { next: '15.0.0', react: '19.0.0' } }, 0, async (cwd, npx) => {
      const res = run([], cwd, npx.env);
      assertOk(res);
      assert.match(res.stdout, /Next\.js project detected/);
      assert.equal(existsSync(npx.log), true);
    });
  });

  test('partly installed skills are skipped', async () => {
    await withReactProject({ dependencies: { react: '^19.0.0' } }, 0, async (cwd, npx) => {
      await writeSkill(cwd, '.agents', 'vercel-react-best-practices');
      await writeSkill(cwd, '.claude', 'web-design-guidelines');
      assertOk(run([], cwd, npx.env));
      const args = (await readFile(npx.log, 'utf8')).trim();
      assert.ok(
        args.endsWith('--skill vercel-composition-patterns vercel-react-view-transitions -y'),
        args,
      );
    });
  });

  test('all four installed: npx is not called', async () => {
    await withReactProject({ dependencies: { react: '^19.0.0' } }, 0, async (cwd, npx) => {
      for (const name of VERCEL_SKILLS) await writeSkill(cwd, '.agents', name);
      const res = run([], cwd, npx.env);
      assertOk(res);
      assert.equal(existsSync(npx.log), false);
      assert.match(res.stdout, /Vercel React skills already installed/);
    });
  });

  test('--no-react-skills skips the step', async () => {
    await withReactProject({ dependencies: { react: '^19.0.0' } }, 0, async (cwd, npx) => {
      const res = run(['--no-react-skills'], cwd, npx.env);
      assertOk(res);
      assert.equal(existsSync(npx.log), false);
      assert.doesNotMatch(res.stdout, /Vercel React skills/);
    });
  });

  test('--dry-run prints the command and does not call npx', async () => {
    await withReactProject({ dependencies: { react: '^19.0.0' } }, 0, async (cwd, npx) => {
      const res = run(['--dry-run'], cwd, npx.env);
      assertOk(res);
      assert.equal(existsSync(npx.log), false);
      assert.match(
        res.stdout,
        /Would run: npx skills add vercel-labs\/agent-skills --skill vercel-react-best-practices/,
      );
    });
  });

  test('non-React and invalid package.json do not call npx', async () => {
    await withReactProject({ dependencies: { vue: '^3.0.0' } }, 0, async (cwd, npx) => {
      assertOk(run([], cwd, npx.env));
      assert.equal(existsSync(npx.log), false);
    });
    await withReactProject('{ not json', 0, async (cwd, npx) => {
      assertOk(run([], cwd, npx.env));
      assert.equal(existsSync(npx.log), false);
    });
  });

  test('a failing npx warns but the rules install still succeeds', async () => {
    await withReactProject({ dependencies: { react: '^19.0.0' } }, 1, async (cwd, npx) => {
      const res = run([], cwd, npx.env);
      assertOk(res);
      assert.match(res.stderr, /could not install Vercel React skills/);
      assert.equal(existsSync(path.join(cwd, '.agents', 'pixel-rules', 'index.md')), true);
    });
  });
});
