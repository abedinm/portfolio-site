// Checks projects.json so a data typo cannot break the live page.
// Run: node scripts/validate-projects.mjs
import { readFileSync } from 'node:fs'

const file = new URL('../projects.json', import.meta.url)
const errors = []
const fail = (msg) => errors.push(msg)

let data
try {
  data = JSON.parse(readFileSync(file, 'utf8'))
} catch (err) {
  console.error(`projects.json is not valid JSON: ${err.message}`)
  process.exit(1)
}

const isHttps = (v) => {
  try {
    return new URL(v).protocol === 'https:'
  } catch {
    return false
  }
}

for (const key of ['name', 'tagline']) {
  if (!data.person?.[key]) fail(`person.${key} is missing`)
}

const categoryIds = new Set()
for (const [i, c] of (data.categories ?? []).entries()) {
  for (const key of ['id', 'label', 'subtitle']) {
    if (!c[key]) fail(`categories[${i}].${key} is missing`)
  }
  if (categoryIds.has(c.id)) fail(`duplicate category id "${c.id}"`)
  categoryIds.add(c.id)
}
if (categoryIds.size === 0) fail('no categories defined')

const slugs = new Set()
for (const [i, p] of (data.projects ?? []).entries()) {
  const where = `projects[${i}] (${p.slug ?? p.name ?? 'unnamed'})`
  for (const key of ['slug', 'name', 'category', 'tagline']) {
    if (!p[key]) fail(`${where}: "${key}" is missing`)
  }
  if (p.slug && slugs.has(p.slug)) fail(`${where}: duplicate slug`)
  slugs.add(p.slug)
  if (p.category && !categoryIds.has(p.category)) {
    fail(`${where}: category "${p.category}" is not listed in categories[]`)
  }
  if (p.stack && !Array.isArray(p.stack)) fail(`${where}: "stack" must be an array`)
  for (const key of ['url', 'repo']) {
    if (p[key] != null && !isHttps(p[key])) fail(`${where}: "${key}" must be an https URL or null`)
  }
}
if (slugs.size === 0) fail('no projects defined')

if (errors.length) {
  console.error(`projects.json has ${errors.length} problem(s):`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}
console.log(`projects.json OK: ${slugs.size} projects in ${categoryIds.size} categories`)
