import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import concurrently from 'concurrently';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Prepend Scoop toolchain paths on Windows if installed locally
if (process.platform === 'win32') {
  const home = os.homedir();
  const extraBins = [
    path.join(home, 'scoop', 'apps', 'nodejs', 'current'),
    path.join(home, 'scoop', 'apps', 'maven', 'current', 'bin'),
    path.join(home, 'scoop', 'apps', 'postgresql', 'current', 'bin')
  ].filter((p) => fs.existsSync(p));

  if (extraBins.length > 0) {
    process.env.PATH = `${extraBins.join(path.delimiter)}${path.delimiter}${process.env.PATH || ''}`;
  }

  // Auto-start local Scoop PostgreSQL cluster if present and stopped
  const pgData = path.join(home, 'scoop', 'apps', 'postgresql', 'current', 'data');
  const pgLog = path.join(home, 'scoop', 'apps', 'postgresql', 'current', 'logfile.log');
  if (fs.existsSync(pgData)) {
    try {
      execFileSync('pg_ctl', ['-D', pgData, 'status'], { stdio: 'ignore' });
    } catch {
      try {
        console.log('[db] Starting local PostgreSQL cluster on port 5432...');
        execFileSync('pg_ctl', ['-D', pgData, '-l', pgLog, 'start'], { stdio: 'ignore' });
      } catch {
        console.warn('[db] Could not auto-start PostgreSQL; ensure port 5432 is running.');
      }
    }
  }
}

const { result } = concurrently(
  [
    {
      name: 'gateway',
      command: 'mvn -q spring-boot:run',
      cwd: path.join(rootDir, 'services', 'gateway'),
      prefixColor: 'magenta'
    },
    {
      name: 'campus',
      command: 'mvn -q spring-boot:run',
      cwd: path.join(rootDir, 'services', 'campus'),
      prefixColor: 'cyan'
    },
    {
      name: 'academics',
      command: 'mvn -q spring-boot:run',
      cwd: path.join(rootDir, 'services', 'academics'),
      prefixColor: 'blue'
    },
    {
      name: 'assistant',
      command: 'node server.mjs',
      cwd: path.join(rootDir, 'services', 'assistant'),
      prefixColor: 'yellow'
    },
    {
      name: 'web',
      command: 'npm start',
      cwd: path.join(rootDir, 'web'),
      prefixColor: 'green'
    }
  ],
  {
    killOthers: ['failure', 'success'],
    prefix: '[{name}]'
  }
);

result.catch(() => process.exit(1));
