/**
 * mockplus-mcp login 命令
 * 账号登录：查看状态、测试联通、清除会话缓存
 */

import { spawn } from 'child_process';
import * as path from 'path';
import { fileURLToPath } from 'url';
import * as fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolveScriptsDir(): string {
  const candidates = [
    path.resolve(__dirname, '../scripts/mockplus'),
    path.resolve(__dirname, '../../../scripts/mockplus'),
    path.resolve(__dirname, '../../../../scripts/mockplus'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'mockplus.py'))) {
      return dir;
    }
  }
  return candidates[0];
}

const SCRIPTS_DIR = resolveScriptsDir();

function getPythonScript(): string {
  return path.join(SCRIPTS_DIR, 'mockplus.py');
}

interface PythonCommand {
  cmd: string;
  args: string[];
}

function getPythonCandidates(): PythonCommand[] {
  const override = process.env.MOCKPLUS_PYTHON || process.env.MOKE_PYTHON;
  if (override) {
    return [{ cmd: override, args: [] }];
  }
  if (process.platform === 'win32') {
    return [
      { cmd: 'python', args: [] },
      { cmd: 'py', args: ['-3'] },
      { cmd: 'python3', args: [] },
    ];
  }
  return [
    { cmd: 'python3', args: [] },
    { cmd: 'python', args: [] },
  ];
}

type CmdResult = { stdout: string; stderr: string; code: number };

let resolvedPython: PythonCommand | null = null;

function spawnLoginCmd(
  python: PythonCommand,
  args: string[],
  env: NodeJS.ProcessEnv
): Promise<CmdResult | null> {
  return new Promise((resolve, reject) => {
    const proc = spawn(python.cmd, [...python.args, getPythonScript(), ...args], {
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let settled = false;

    proc.stdout!.on('data', (data: Buffer) => {
      stdoutChunks.push(data);
    });
    proc.stderr!.on('data', (data: Buffer) => {
      stderrChunks.push(data);
    });

    proc.on('close', (code) => {
      if (settled) return;
      settled = true;
      if (process.platform === 'win32' && code === 9009) {
        resolve(null);
        return;
      }
      resolve({
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: Buffer.concat(stderrChunks).toString('utf8'),
        code: code ?? 0,
      });
    });
    proc.on('error', (err: NodeJS.ErrnoException) => {
      if (settled) return;
      settled = true;
      if (err.code === 'ENOENT') {
        resolve(null);
        return;
      }
      reject(new Error(`Python 脚本执行失败: ${err.message}。请确保已安装 Python 3`));
    });
  });
}

async function runLoginCmd(args: string[]): Promise<CmdResult> {
  const env: NodeJS.ProcessEnv = { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' };
  const candidates = resolvedPython ? [resolvedPython] : getPythonCandidates();
  for (const python of candidates) {
    const result = await spawnLoginCmd(python, args, env);
    if (result) {
      resolvedPython = python;
      return result;
    }
  }

  const tried = candidates.map((c) => [c.cmd, ...c.args].join(' ')).join(', ');
  throw new Error(
    `Python 脚本执行失败: 未找到可用的 Python 3 解释器(已尝试: ${tried})。` +
      '请确保已安装 Python 3，或通过环境变量 MOCKPLUS_PYTHON 指定解释器路径'
  );
}

function printLoginGuide(): void {
  console.log('\n📋 登录配置:');
  console.log('');
  console.log('  设置环境变量后即可自动登录:');
  console.log('    MOCKPLUS_USERNAME=邮箱或手机号');
  console.log('    MOCKPLUS_PASSWORD=登录密码');
  console.log('');
  console.log('  验证联通:');
  console.log('    mockplus-mcp login test');
  console.log('');
}

export async function loginStatusCommand(): Promise<void> {
  console.log('🔍 检查登录状态...\n');

  const username = process.env.MOCKPLUS_USERNAME;
  const password = process.env.MOCKPLUS_PASSWORD;
  if (username) {
    console.log(`✅ MOCKPLUS_USERNAME 已设置: ${username}`);
  } else {
    console.log('❌ MOCKPLUS_USERNAME 未设置');
  }
  if (password) {
    console.log('✅ MOCKPLUS_PASSWORD 已设置');
  } else {
    console.log('❌ MOCKPLUS_PASSWORD 未设置');
  }

  try {
    const result = await runLoginCmd(['login', 'status', '--json']);
    if (result.code === 0) {
      try {
        const info = JSON.parse(result.stdout);
        console.log(`📁 会话缓存: ${info.exists ? info.path : '未缓存'}`);
        if (info.exists && info.days_left !== undefined) {
          if (info.days_left > 0) {
            console.log(`   剩余约 ${info.days_left} 天`);
          } else {
            console.log('   缓存已过期，下次调用会重新登录');
          }
        }
      } catch {
        console.log(result.stdout);
      }
    } else {
      console.log(`📁 会话缓存: 检查失败 ${result.stderr || ''}`);
    }
  } catch (err) {
    console.log(`📁 会话缓存: 检查失败 (${(err as Error).message})`);
  }

  printLoginGuide();
}

export async function loginTestCommand(): Promise<void> {
  console.log('🔐 正在使用环境变量账号登录...\n');
  if (!process.env.MOCKPLUS_USERNAME || !process.env.MOCKPLUS_PASSWORD) {
    console.error('❌ 请先设置 MOCKPLUS_USERNAME 和 MOCKPLUS_PASSWORD');
    printLoginGuide();
    process.exit(1);
  }

  try {
    const result = await runLoginCmd(['login', 'test']);
    if (result.stderr) {
      process.stderr.write(result.stderr);
    }
    if (result.code === 0) {
      if (result.stdout.trim()) {
        console.log(result.stdout.trim());
      }
      console.log('✅ 登录联通成功');
    } else {
      console.error(`❌ 登录失败: ${result.stderr || result.stdout || '未知错误'}`);
      process.exit(1);
    }
  } catch (err) {
    console.error(`❌ 执行失败: ${(err as Error).message}`);
    process.exit(1);
  }
}

export async function loginClearCommand(): Promise<void> {
  console.log('🗑️ 清除会话缓存...\n');
  try {
    const result = await runLoginCmd(['login', 'clear']);
    if (result.code === 0) {
      console.log('✅ 会话缓存已清除');
    } else {
      console.log('⚠️ 清除完成（或无需清除）');
    }
  } catch (err) {
    console.log(`❌ 清除失败: ${(err as Error).message}`);
  }
}

export function loginGuideCommand(): void {
  console.log('📋 摹客账号登录指南');
  console.log('═══════════════════════════════════════');
  printLoginGuide();
}
