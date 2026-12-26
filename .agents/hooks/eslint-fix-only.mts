/**
 * Run ESLint --fix with only auto-fixable rules.
 *
 * Uses ESLint's `ruleFilter` API to skip non-fixable rules entirely,
 * avoiding expensive evaluations such as import-x/no-cycle.
 *
 * Usage: node .agents/hooks/eslint-fix-only.mts <file_path>
 */

import { ESLint } from 'eslint'

const file = process.argv[2]

if (!file) process.exit(0)

// Probe the resolved config to discover which rules are fixable.
const probe = new ESLint()
const config = await probe.calculateConfigForFile(file)

if (!config) process.exit(0)

const fixableRuleIds = new Set<string>()

for (const [ruleId, [severity]] of Object.entries(config.rules ?? {})) {
  if (severity === 0) continue

  const parts = ruleId.split('/')
  const pluginName = parts.length === 1 ? '@' : parts.slice(0, -1).join('/')
  const ruleName = parts.at(-1)

  if (!ruleName) continue

  const plugin = config.plugins?.[pluginName]

  const meta = plugin?.rules?.[ruleName]?.meta

  if (meta?.fixable) {
    fixableRuleIds.add(ruleId)
  }
}

const eslint = new ESLint({
  fix: true,
  ruleFilter: ({ ruleId }) => fixableRuleIds.has(ruleId),
})

const results = await eslint.lintFiles([file])

await ESLint.outputFixes(results)
