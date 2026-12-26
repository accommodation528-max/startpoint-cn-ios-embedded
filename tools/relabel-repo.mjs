#!/usr/bin/env node
// relabel-repo.mjs —— 换 GitHub 账号/协议后，把仓库里残留的旧账号链接与旧协议字样批量改掉（只改跟踪的文本文件）。
// 用法：node tools/relabel-repo.mjs [--old=NSDelta] [--new=accommodation528-max] [--dry-run]
import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] === undefined ? true : m[2]] : [a.replace(/^--/, ''), true]
}))
const OLD = String(args.old || 'NSDelta')
const NEW = String(args.new || 'accommodation528-max')
const DRY = args['dry-run'] === true

const files = execSync('git ls-files', { encoding: 'utf8' }).split('\n').filter(Boolean)
  .filter(f => /\.(md|sh|mjs|js|json|yml|yaml)$/.test(f) || f === 'ios/control' || f === 'Makefile')

const reps = [
  [`github.com/${OLD}/startpoint-cn-ios-embedded`, `github.com/${NEW}/startpoint-cn-ios-embedded`],
  [`github.com/${OLD}/wf-cdn-importer-iOS`, `github.com/${NEW}/wf-cdn-importer-iOS`],
  [`git@github.com:${OLD}/startpoint-cn-ios-embedded`, `git@github.com:${NEW}/startpoint-cn-ios-embedded`],
  [`git@github.com:${OLD}/`, `git@github.com:${NEW}/`],
  [`公开 GPL-3.0`, `公开 MIT-NC-1.0`],
  [`License: GPL-3.0`, `License: MIT-NC-1.0`],
]
let changed = 0
for (const f of files) {
  let t
  try { t = readFileSync(f, 'utf8') } catch { continue }
  const orig = t
  for (const [a, b] of reps) t = t.split(a).join(b)
  if (t !== orig) {
    changed++
    console.log(`  ${f}`)
    for (const [a, b] of reps) if (orig.includes(a)) console.log(`    ${a} → ${b}`)
    if (!DRY) writeFileSync(f, t)
  }
}
console.log(`\n${DRY ? '（--dry-run 未写盘）' : 'OK'} 改动 ${changed} 个文件`)
