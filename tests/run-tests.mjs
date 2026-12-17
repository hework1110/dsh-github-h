#!/usr/bin/env node
// Cross-platform entry for the offline core test suites.
// Finds a real bash (Git Bash on Windows, not the WSL stub), then runs
// tests/run-core-tests.sh with the current Node.js on PATH.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.dirname(here)

function candidates() {
  const list = []
  if (process.env.DSH_GITHUB_PANEL_BASH) list.push(process.env.DSH_GITHUB_PANEL_BASH)
  if (process.platform === 'win32') {
    for (const base of [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA]) {
      if (base) list.push(path.join(base, 'Git', 'bin', 'bash.exe'), path.join(base, 'Git', 'usr', 'bin', 'bash.exe'))
    }
  }
  list.push('bash')
  return list
}

let bash = null
for (const candidate of candidates()) {
  const probe = spawnSync(candidate, ['-c', 'echo ok'], { encoding: 'utf8', timeout: 10000 })
  if (probe.status === 0 && (probe.stdout || '').trim() === 'ok') {
    bash = candidate
    break
  }
}
if (!bash) {
  console.error('Could not find bash. Install Git for Windows (Git Bash) or run the suites inside a POSIX shell:')
  console.error('  bash tests/run-core-tests.sh')
  console.error('Optional: set DSH_GITHUB_PANEL_BASH to the absolute path of bash.')
  process.exit(1)
}

const result = spawnSync(bash, [path.join('tests', 'run-core-tests.sh')], {
  cwd: root,
  stdio: 'inherit',
  env: process.env,
})
process.exit(result.status === null ? 1 : result.status)
