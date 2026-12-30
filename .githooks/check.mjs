/**
 * Runs the project checks on just the files that changed.
 *
 *   node .githooks/check.mjs --staged   git pre-commit: staged files, then the type check
 *   node .githooks/check.mjs            Claude Code PostToolUse hook: the edited file (stdin JSON)
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, lstatSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve, sep } from 'node:path'

const CODE = /\.(?:[cm]?[jt]s|[jt]sx)$/
const SUPPRESSIONS = 'eslint-suppressions.json'

/** Runs a dependency's CLI. Resolving from `root` also works in a worktree under the repo. */
const run = (root, pkg, bin, args) => {
  const require = createRequire(join(root, 'package.json'))
  let cli
  try {
    cli = join(dirname(require.resolve(`${pkg}/package.json`)), bin)
  } catch {
    return `${pkg} is not installed, so nothing was checked. Run \`pnpm install\`.`
  }
  const result = spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' })
  return result.status === 0 ? '' : `${result.stdout}${result.stderr}`.trim()
}

const checkFiles = (root, staged) => {
  // Prettier refuses a symlink it is handed. Whatever it points to is checked as its own file.
  const files = staged.filter(
    (file) => !lstatSync(resolve(root, file), { throwIfNoEntry: false })?.isSymbolicLink(),
  )
  const code = files.filter((file) => CODE.test(file))
  const errors = []

  if (code.length) {
    errors.push(
      run(root, 'eslint', 'bin/eslint.js', [
        '--max-warnings=0',
        '--no-warn-ignored',
        '--pass-on-unpruned-suppressions',
        ...code,
      ]),
    )
  }
  if (files.length) {
    errors.push(
      run(root, 'prettier', 'bin/prettier.cjs', ['--check', '--ignore-unknown', ...files]),
    )
  }

  return errors.filter(Boolean)
}

const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })

/** The suppression list only covers old code, so a commit may shrink it but never grow it. */
const grownSuppressions = () => {
  let before
  let after
  try {
    before = JSON.parse(git('show', `HEAD:${SUPPRESSIONS}`))
    after = JSON.parse(git('show', `:${SUPPRESSIONS}`))
  } catch {
    return [] // the file is being added or removed
  }

  return Object.entries(after).flatMap(([file, rules]) =>
    Object.entries(rules)
      .filter(([rule, { count }]) => count > (before[file]?.[rule]?.count ?? 0))
      .map(([rule]) => `${SUPPRESSIONS}: new suppression of ${rule} in ${file}. Fix the code.`),
  )
}

const checkStaged = () => {
  const root = git('rev-parse', '--show-toplevel').trim()
  const files = git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z')
    .split('\0')
    .filter(Boolean)

  const errors = [...checkFiles(root, files), ...grownSuppressions()]
  const types = run(root, 'typescript', 'bin/tsc', ['--noEmit'])
  if (types) errors.push(types)

  return { errors, failure: 1 }
}

const checkEdited = () => {
  const input = JSON.parse(readFileSync(0, 'utf8'))
  const file = input.tool_input?.file_path
  const project = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd())
  const passed = { errors: [], failure: 2 }

  if (!file || !existsSync(file) || !resolve(file).startsWith(project + sep)) return passed

  // Nearest config: the project itself, or the worktree the file belongs to
  let root = dirname(resolve(file))
  while (root !== project && !existsSync(join(root, 'eslint.config.mjs'))) root = dirname(root)

  // Exit code 2 sends stderr back to Claude
  return { errors: checkFiles(root, [relative(root, resolve(file))]), failure: 2 }
}

const { errors, failure } = process.argv.includes('--staged') ? checkStaged() : checkEdited()

if (errors.length) {
  process.stderr.write(`${errors.join('\n\n')}\n\nSee "Lint rules" in AGENTS.md.\n`)
  process.exit(failure)
}
