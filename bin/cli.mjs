#!/usr/bin/env node

import { copyFile, mkdir, readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RULES_DIR = path.join(ROOT, 'rules');
const DEFAULT_TARGET = path.join('.agents', 'pixel-rules');

const HELP = `pixel-rules — install the frontend design knowledge base for AI agents

Usage:
  pixel-rules [options]

Options:
  --dir <path>   Copy rules into <path> instead of .agents/pixel-rules
  --force        Overwrite bundled files that differ from your copy
  --dry-run      Print the install plan without writing files
  --list         List bundled rule files and exit
  --version      Print the package version and exit
  --help         Show this help and exit

Default:
  Copies every bundled Markdown file into .agents/pixel-rules/ in the
  current working directory. Creates .agents/ when it is missing. Does
  not modify any other file under .agents/.

Re-runs:
  Safe to run again. Files that already match are left untouched, missing
  files are added, and files you edited are kept. Pass --force to replace
  those edited files with the bundled copies. Files you added that are not
  part of the bundle are never deleted.

Examples:
  npx github:cy-r0x/pixel-rules
  npx git+ssh://git@github.com/cy-r0x/pixel-rules.git
  npx pixel-rules --dir ./design-rules
  npx pixel-rules --dry-run
  npx pixel-rules --force
`;

function parseArgs(argv) {
  const opts = {
    dir: null,
    force: false,
    dryRun: false,
    list: false,
    version: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--') continue;
    if (arg === '--help') {
      opts.help = true;
    } else if (arg === '--version') {
      opts.version = true;
    } else if (arg === '--force') {
      opts.force = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--list') {
      opts.list = true;
    } else if (arg === '--dir' || arg.startsWith('--dir=')) {
      const value = arg === '--dir' ? argv[i + 1] : arg.slice('--dir='.length);
      if (arg === '--dir') i += 1;
      if (value === undefined || value === '' || value.startsWith('-')) {
        throw new Error('--dir requires a path');
      }
      opts.dir = value;
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }

  return opts;
}

function toPosix(relPath) {
  return relPath.split(path.sep).join('/');
}

function displayPath(absPath) {
  const rel = path.relative(process.cwd(), absPath);
  if (rel === '') return '.';
  if (rel.startsWith('..') || path.isAbsolute(rel)) return absPath;
  return toPosix(rel);
}

async function listRuleFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const nested = await listRuleFiles(full);
      files.push(...nested);
    } else if (entry.isFile()) {
      files.push(path.relative(RULES_DIR, full));
    }
  }
  files.sort((a, b) => toPosix(a).localeCompare(toPosix(b), 'en'));
  return files;
}

async function targetKind(target) {
  try {
    const info = await stat(target);
    return info.isDirectory() ? 'dir' : 'file';
  } catch (err) {
    if (err.code === 'ENOENT') return 'missing';
    if (err.code === 'ENOTDIR') {
      throw new Error(
        `Cannot create ${displayPath(target)}: a parent path exists and is not a directory.`,
      );
    }
    throw err;
  }
}

async function planInstall(files, target, force) {
  const plan = [];
  for (const rel of files) {
    const src = path.join(RULES_DIR, rel);
    const dest = path.join(target, rel);
    const item = { rel: toPosix(rel), src, dest, action: 'add' };

    if (path.resolve(src) === path.resolve(dest)) {
      item.action = 'unchanged';
      plan.push(item);
      continue;
    }

    try {
      const [bundled, current] = await Promise.all([readFile(src), readFile(dest)]);
      if (bundled.equals(current)) item.action = 'unchanged';
      else item.action = force ? 'update' : 'keep';
    } catch (err) {
      if (err.code === 'ENOENT') item.action = 'add';
      else if (err.code === 'EISDIR') {
        throw new Error(`Cannot install ${item.rel}: ${displayPath(dest)} is a directory.`);
      } else {
        throw err;
      }
    }
    plan.push(item);
  }
  return plan;
}

function countPlan(plan) {
  const counts = { add: 0, update: 0, unchanged: 0, keep: 0 };
  for (const item of plan) counts[item.action] += 1;
  return counts;
}

function fileWord(count) {
  return count === 1 ? 'file' : 'files';
}

function report(target, plan, { dryRun, existed }) {
  const counts = countPlan(plan);
  const written = counts.add + counts.update;
  const label = displayPath(target);
  const indexPath = displayPath(path.join(target, 'index.md'));
  const breakdown = `  add ${counts.add}, update ${counts.update}, unchanged ${counts.unchanged}, keep ${counts.keep}.`;
  const lines = [];

  if (dryRun) {
    lines.push(`Dry run: would write ${written} ${fileWord(written)} to ${label}.`);
    lines.push(breakdown);
    if (counts.keep > 0) {
      lines.push('Would keep local edits (pass --force to overwrite):');
      for (const item of plan) {
        if (item.action === 'keep') lines.push(`  ${item.rel}`);
      }
    }
    lines.push('No files were written.');
  } else if (!existed) {
    lines.push(`Installed ${written} ${fileWord(written)} into ${label}.`);
  } else if (counts.keep > 0) {
    const edits = `${counts.keep} local edit${counts.keep === 1 ? '' : 's'}`;
    lines.push(`${label} already exists. Installed ${written} ${fileWord(written)}; kept ${edits}.`);
    lines.push(breakdown);
    lines.push('Kept local edits (re-run with --force to overwrite):');
    for (const item of plan) {
      if (item.action === 'keep') lines.push(`  ${item.rel}`);
    }
  } else if (written === 0) {
    lines.push(`${label} already exists and is up to date (${counts.unchanged} ${fileWord(counts.unchanged)} unchanged).`);
  } else {
    lines.push(`Installed ${written} ${fileWord(written)} into ${label}.`);
    lines.push(breakdown);
  }

  lines.push('');
  lines.push(`Tip: reference ${indexPath} in your agent instructions.`);
  console.log(lines.join('\n'));
}

async function writePlan(plan, target) {
  try {
    await mkdir(target, { recursive: true });
  } catch (err) {
    if (err.code === 'ENOTDIR' || err.code === 'EEXIST') {
      throw new Error(
        `Cannot create ${displayPath(target)}: a parent path exists and is not a directory.`,
      );
    }
    throw err;
  }

  for (const item of plan) {
    if (item.action !== 'add' && item.action !== 'update') continue;
    await mkdir(path.dirname(item.dest), { recursive: true });
    await copyFile(item.src, item.dest);
  }
}

async function install(opts) {
  let files;
  try {
    files = await listRuleFiles(RULES_DIR);
  } catch (err) {
    if (err.code === 'ENOENT') {
      throw new Error(`Bundled rules not found at ${RULES_DIR}`);
    }
    throw err;
  }
  if (files.length === 0) {
    throw new Error(`No rule files found in ${RULES_DIR}`);
  }

  const target = path.resolve(process.cwd(), opts.dir ?? DEFAULT_TARGET);
  const kind = await targetKind(target);
  if (kind === 'file') {
    throw new Error(`Target exists and is not a directory: ${displayPath(target)}`);
  }

  const plan = await planInstall(files, target, opts.force);
  if (!opts.dryRun) await writePlan(plan, target);
  report(target, plan, { dryRun: opts.dryRun, existed: kind === 'dir' });
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`pixel-rules: ${err.message}`);
    console.error('Run pixel-rules --help for usage.');
    process.exitCode = 1;
    return;
  }

  if (opts.help) {
    console.log(HELP.trimEnd());
    return;
  }

  if (opts.version) {
    const pkg = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8'));
    console.log(`pixel-rules ${pkg.version}`);
    return;
  }

  if (opts.list) {
    let files;
    try {
      files = await listRuleFiles(RULES_DIR);
    } catch (err) {
      if (err.code === 'ENOENT') throw new Error(`Bundled rules not found at ${RULES_DIR}`);
      throw err;
    }
    for (const file of files) console.log(toPosix(file));
    return;
  }

  await install(opts);
}

main().catch((err) => {
  console.error(`pixel-rules: ${err.message}`);
  process.exitCode = 1;
});
