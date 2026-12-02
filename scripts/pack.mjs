#!/usr/bin/env node
// 把 web/dist/ 打成 web/dist.zip，zip 内保留一层部署目录前缀。
//
// 前缀默认取 web/.env.production 里的 VITE_PUBLIC_PATH（当前是 /home），
// 这样解压到站点根目录后直接得到 home/，与访问路径 /home 对应。
// 可以用环境变量 ZIP_INNER_DIR 或第一个命令行参数覆盖：
//   node scripts/pack.mjs
//   node scripts/pack.mjs myapp
//   ZIP_INNER_DIR=myapp node scripts/pack.mjs
//
// 压缩用系统命令，不引入新依赖：
//   Windows: tar.exe -a -cf（生成标准 zip）
//   Linux/macOS: zip -q -r -1 -X

import { execFile } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { cp, mkdir, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WEB_DIR = join(ROOT, 'web');
const DIST_DIR = join(WEB_DIR, 'dist');
const ZIP_PATH = join(WEB_DIR, 'dist.zip');
const STAGE_DIR = join(WEB_DIR, '.pack-stage');

function formatSize(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

// 从 .env.production 读取 VITE_PUBLIC_PATH，作为 zip 内的目录名
function publicPathAsDir() {
  const envPath = join(WEB_DIR, '.env.production');
  if (!existsSync(envPath)) return '';
  const content = readFileSync(envPath, 'utf8');
  const match = content.match(/^\s*VITE_PUBLIC_PATH\s*=\s*(.*)$/m);
  if (!match) return '';
  return match[1]
    .replace(/^\s*['"]?|['"]?\s*$/g, '')
    .replace(/^\/+|\/+$/g, '');
}

function resolveInnerDir() {
  const fromArg = process.argv[2];
  const fromEnv = process.env.ZIP_INNER_DIR;
  const name = fromArg || fromEnv || publicPathAsDir() || 'dist';
  if (name === '.' || name === '..' || name.includes('/') || name.includes('\\')) {
    throw new Error(`zip 内目录名不合法：${name}（只能是单层目录名）`);
  }
  return name;
}

async function main() {
  if (!existsSync(DIST_DIR) || !statSync(DIST_DIR).isDirectory()) {
    throw new Error(`找不到构建产物：${DIST_DIR}，请先执行 pnpm build`);
  }
  if (readdirSync(DIST_DIR).length === 0) {
    throw new Error(`构建产物为空：${DIST_DIR}，构建可能失败了`);
  }

  const innerDir = resolveInnerDir();
  const stageDir = join(STAGE_DIR, innerDir);

  // 每次都从干净的暂存目录开始，避免残留旧文件
  await rm(STAGE_DIR, { recursive: true, force: true });
  await mkdir(STAGE_DIR, { recursive: true });
  await cp(DIST_DIR, stageDir, { recursive: true, force: true });
  await rm(ZIP_PATH, { force: true });

  try {
    if (process.platform === 'win32') {
      // 优先用 Windows 自带的 bsdtar（支持 zip）；Git Bash 的 GNU tar 不认 .zip
      const systemTar = join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');
      const tar = existsSync(systemTar) ? systemTar : 'tar.exe';
      await execFileAsync(tar, ['-a', '-cf', ZIP_PATH, innerDir], { cwd: STAGE_DIR });
    } else {
      await execFileAsync('zip', ['-q', '-r', '-1', '-X', ZIP_PATH, innerDir], {
        cwd: STAGE_DIR,
      });
    }
  } finally {
    await rm(STAGE_DIR, { recursive: true, force: true });
  }

  if (!existsSync(ZIP_PATH)) {
    throw new Error('压缩命令执行完毕但没有生成 zip 文件');
  }

  const { size } = statSync(ZIP_PATH);
  console.log(`✓ 打包完成: ${ZIP_PATH} (${formatSize(size)})`);
  console.log(`  zip 内目录: ${innerDir}/`);
  console.log(`  部署方式: unzip -q -o dist.zip -d <站点根目录>  →  <站点根目录>/${innerDir}/`);
}

main().catch((err) => {
  console.error(`打包失败: ${err?.message ?? err}`);
  process.exitCode = 1;
});
