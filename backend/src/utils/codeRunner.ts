import { spawn } from 'child_process';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';

export type CodeRunResult = {
  exitCode: number | null;
  signal: NodeJS.Signals | null;
  durationMs: number;
  truncated: boolean;
};

export type RunJavaScriptOptions = {
  code: string;
  timeoutMs?: number;
  maxOutputBytes?: number;
  onStdout?: (chunk: string) => void;
  onStderr?: (chunk: string) => void;
};

export type RunPythonOptions = {
  code: string;
  timeoutMs?: number;
  maxOutputBytes?: number;
  onStdout?: (chunk: string) => void;
  onStderr?: (chunk: string) => void;
};

export type RunTypeScriptOptions = {
  code: string;
  timeoutMs?: number;
  maxOutputBytes?: number;
  onStdout?: (chunk: string) => void;
  onStderr?: (chunk: string) => void;
};

export type RunJavaOptions = {
  code: string;
  timeoutMs?: number;
  maxOutputBytes?: number;
  onStdout?: (chunk: string) => void;
  onStderr?: (chunk: string) => void;
};

export type RunCppOptions = {
  code: string;
  timeoutMs?: number;
  maxOutputBytes?: number;
  onStdout?: (chunk: string) => void;
  onStderr?: (chunk: string) => void;
};

const DEFAULT_TIMEOUT_MS = 5000;
const DEFAULT_DOCKER_TIMEOUT_MS = 60_000;
const DEFAULT_MAX_OUTPUT_BYTES = 200_000;
const DEFAULT_DOCKER_MEMORY = '512m';
const DEFAULT_DOCKER_CPUS = '1';
const DEFAULT_DOCKER_PIDS = '128';

const minimalSystemEnv = (): NodeJS.ProcessEnv => {
  const pick = (key: string) => (process.env[key] ? { [key]: process.env[key] as string } : {});

  return {
    ...pick('PATH'),
    ...pick('SystemRoot'),
    ...pick('WINDIR'),
    ...pick('PATHEXT'),
    ...pick('COMSPEC'),
    ...pick('TMP'),
    ...pick('TEMP'),
    ...pick('HOME'),
    ...pick('USERPROFILE'),
  };
};

const runWithOutputCap = async (opts: {
  runDir: string;
  command: string;
  args: string[];
  timeoutMs: number;
  maxOutputBytes: number;
  onStdout?: (chunk: string) => void;
  onStderr?: (chunk: string) => void;
  env?: NodeJS.ProcessEnv;
}): Promise<CodeRunResult> => {
  const startedAt = Date.now();

  return await new Promise<CodeRunResult>((resolve) => {
    let outputBytes = 0;
    let truncated = false;

    const child = spawn(opts.command, opts.args, {
      cwd: opts.runDir,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
      env: opts.env,
    });

    const kill = () => {
      try {
        child.kill();
      } catch {
        // ignore
      }
    };

    const timer = setTimeout(() => {
      opts.onStderr?.(`\n[timeout] killed after ${opts.timeoutMs}ms\n`);
      kill();
    }, opts.timeoutMs);

    const handleChunk = (chunk: Buffer, cb?: (s: string) => void) => {
      if (truncated) return;
      outputBytes += chunk.length;
      if (outputBytes > opts.maxOutputBytes) {
        truncated = true;
        cb?.('\n[output truncated]\n');
        opts.onStderr?.('\n[output truncated]\n');
        kill();
        return;
      }
      cb?.(chunk.toString('utf8'));
    };

    child.stdout?.on('data', (chunk: Buffer) => handleChunk(chunk, opts.onStdout));
    child.stderr?.on('data', (chunk: Buffer) => handleChunk(chunk, opts.onStderr));

    child.on('error', (err) => {
      clearTimeout(timer);
      const durationMs = Date.now() - startedAt;
      opts.onStderr?.(`\n[runner error] ${err?.message || 'spawn failed'}\n`);
      resolve({ exitCode: 1, signal: null, durationMs, truncated: false });
    });

    child.on('close', (exitCode, signal) => {
      clearTimeout(timer);
      const durationMs = Date.now() - startedAt;
      resolve({ exitCode, signal, durationMs, truncated });
    });
  });
};

const runDockerSandboxed = async (opts: {
  runDir: string;
  image: string;
  command: string[];
  timeoutMs?: number;
  maxOutputBytes: number;
  onStdout?: (chunk: string) => void;
  onStderr?: (chunk: string) => void;
  env?: Record<string, string>;
  memory?: string;
  cpus?: string;
  pidsLimit?: string;
}): Promise<CodeRunResult> => {
  const timeoutMs = opts.timeoutMs ?? DEFAULT_DOCKER_TIMEOUT_MS;
  const memory = opts.memory ?? DEFAULT_DOCKER_MEMORY;
  const cpus = opts.cpus ?? DEFAULT_DOCKER_CPUS;
  const pidsLimit = opts.pidsLimit ?? DEFAULT_DOCKER_PIDS;

  const dockerArgs: string[] = [
    'run',
    '--rm',
    '--network',
    'none',
    '--cpus',
    cpus,
    '--memory',
    memory,
    '--pids-limit',
    pidsLimit,
    '--read-only',
    '--tmpfs',
    '/tmp:rw,exec,nosuid,nodev,size=128m',
    '--tmpfs',
    '/run:rw,nosuid,nodev,size=16m',
    '--cap-drop',
    'ALL',
    '-v',
    `${opts.runDir}:/workspace:ro`,
    '-w',
    '/workspace',
  ];

  if (opts.env) {
    for (const [key, value] of Object.entries(opts.env)) {
      dockerArgs.push('-e', `${key}=${value}`);
    }
  }

  dockerArgs.push(opts.image, ...opts.command);

  return await runWithOutputCap({
    runDir: opts.runDir,
    command: 'docker',
    args: dockerArgs,
    timeoutMs,
    maxOutputBytes: opts.maxOutputBytes,
    onStdout: opts.onStdout,
    onStderr: opts.onStderr,
    env: {
      ...minimalSystemEnv(),
      DOCKER_CLI_HINTS: 'false',
    },
  });
};

export const runJavaScript = async (opts: RunJavaScriptOptions): Promise<CodeRunResult> => {
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxOutputBytes = opts.maxOutputBytes ?? DEFAULT_MAX_OUTPUT_BYTES;

  const runDir = await fs.mkdtemp(path.join(os.tmpdir(), 'codecollab-run-'));
  const filePath = path.join(runDir, 'main.js');

  await fs.writeFile(filePath, opts.code ?? '', 'utf8');

  try {
    return await runWithOutputCap({
      runDir,
      command: process.execPath,
      args: ['--max-old-space-size=128', filePath],
      timeoutMs,
      maxOutputBytes,
      onStdout: opts.onStdout,
      onStderr: opts.onStderr,
      env: {
        // Do not pass through the full parent env (may include secrets).
        NODE_ENV: 'production',
      },
    });
  } finally {
    // Best-effort cleanup
    try {
      await fs.rm(runDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
};

const findLocalPythonCommand = (): { command: string; argsPrefix: string[] } => {
  // Windows: prefer the Python launcher.
  if (process.platform === 'win32') {
    return { command: 'py', argsPrefix: ['-3'] };
  }

  // Linux/macOS: try python3 first.
  return { command: 'python3', argsPrefix: [] };
};

export const runPythonLocal = async (opts: RunPythonOptions): Promise<CodeRunResult> => {
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxOutputBytes = opts.maxOutputBytes ?? DEFAULT_MAX_OUTPUT_BYTES;

  const runDir = await fs.mkdtemp(path.join(os.tmpdir(), 'codecollab-run-'));
  const filePath = path.join(runDir, 'main.py');

  await fs.writeFile(filePath, opts.code ?? '', 'utf8');

  const { command, argsPrefix } = findLocalPythonCommand();

  try {
    return await runWithOutputCap({
      runDir,
      command,
      args: [...argsPrefix, filePath],
      timeoutMs,
      maxOutputBytes,
      onStdout: opts.onStdout,
      onStderr: opts.onStderr,
      env: {
        ...minimalSystemEnv(),
        // Intentionally minimal env.
        PYTHONIOENCODING: 'utf-8',
      },
    });
  } finally {
    try {
      await fs.rm(runDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
};

export const runPythonDocker = async (
  opts: RunPythonOptions & { image?: string }
): Promise<CodeRunResult> => {
  const timeoutMs = opts.timeoutMs;
  const maxOutputBytes = opts.maxOutputBytes ?? DEFAULT_MAX_OUTPUT_BYTES;

  const runDir = await fs.mkdtemp(path.join(os.tmpdir(), 'codecollab-run-'));
  const filePath = path.join(runDir, 'main.py');
  await fs.writeFile(filePath, opts.code ?? '', 'utf8');

  const image = opts.image ?? 'python:3.11-alpine';

  try {
    return await runDockerSandboxed({
      runDir,
      image,
      command: ['python', '/workspace/main.py'],
      timeoutMs,
      maxOutputBytes,
      onStdout: opts.onStdout,
      onStderr: opts.onStderr,
      memory: '256m',
      pidsLimit: '64',
    });
  } finally {
    try {
      await fs.rm(runDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
};

export const runTypeScriptDocker = async (
  opts: RunTypeScriptOptions & { image?: string }
): Promise<CodeRunResult> => {
  const timeoutMs = opts.timeoutMs;
  const maxOutputBytes = opts.maxOutputBytes ?? DEFAULT_MAX_OUTPUT_BYTES;

  const runDir = await fs.mkdtemp(path.join(os.tmpdir(), 'codecollab-run-'));
  const filePath = path.join(runDir, 'main.ts');
  await fs.writeFile(filePath, opts.code ?? '', 'utf8');

  const image = opts.image ?? 'node:20-alpine';

  try {
    return await runDockerSandboxed({
      runDir,
      image,
      command: ['sh', '-lc', 'npx -y tsx@4.19.2 /workspace/main.ts'],
      timeoutMs,
      maxOutputBytes,
      onStdout: opts.onStdout,
      onStderr: opts.onStderr,
      env: {
        HOME: '/tmp',
        npm_config_cache: '/tmp/npm-cache',
        npm_config_update_notifier: 'false',
      },
    });
  } finally {
    try {
      await fs.rm(runDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
};

export const runJavaDocker = async (opts: RunJavaOptions & { image?: string }): Promise<CodeRunResult> => {
  const timeoutMs = opts.timeoutMs;
  const maxOutputBytes = opts.maxOutputBytes ?? DEFAULT_MAX_OUTPUT_BYTES;

  const runDir = await fs.mkdtemp(path.join(os.tmpdir(), 'codecollab-run-'));
  const filePath = path.join(runDir, 'Main.java');
  await fs.writeFile(filePath, opts.code ?? '', 'utf8');

  const image = opts.image ?? 'eclipse-temurin:21-jdk-alpine';

  try {
    return await runDockerSandboxed({
      runDir,
      image,
      command: ['sh', '-lc', 'javac -d /tmp/out /workspace/Main.java && java -cp /tmp/out Main'],
      timeoutMs,
      maxOutputBytes,
      onStdout: opts.onStdout,
      onStderr: opts.onStderr,
      memory: '512m',
    });
  } finally {
    try {
      await fs.rm(runDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
};

export const runCppDocker = async (opts: RunCppOptions & { image?: string }): Promise<CodeRunResult> => {
  const timeoutMs = opts.timeoutMs;
  const maxOutputBytes = opts.maxOutputBytes ?? DEFAULT_MAX_OUTPUT_BYTES;

  const runDir = await fs.mkdtemp(path.join(os.tmpdir(), 'codecollab-run-'));
  const filePath = path.join(runDir, 'main.cpp');
  await fs.writeFile(filePath, opts.code ?? '', 'utf8');

  const image = opts.image ?? 'gcc:13';

  try {
    return await runDockerSandboxed({
      runDir,
      image,
      command: ['sh', '-lc', 'g++ -std=c++17 -O2 -pipe /workspace/main.cpp -o /tmp/main && /tmp/main'],
      timeoutMs,
      maxOutputBytes,
      onStdout: opts.onStdout,
      onStderr: opts.onStderr,
      memory: '512m',
    });
  } finally {
    try {
      await fs.rm(runDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
};
