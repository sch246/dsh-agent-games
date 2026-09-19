/** Read the selected Host's source manifests before linking or installing this plugin. */
import fs from 'node:fs'
import path from 'node:path'
import semver from 'semver'

/**
 * Check Host peer versions and optionally the prepared declaration entries.
 * @param checkout - Absolute Harness source checkout.
 * @param plugin - Installable plugin manifest.
 * @param declarations - Whether compilation inputs must already exist.
 * @returns Source-owned package directories indexed by npm name.
 */
export function inspectHost(checkout, plugin, declarations = false) {
  const packages = new Map()
  const readPackage = directory => {
    const file = path.join(directory, 'package.json')
    if (!fs.existsSync(file)) return
    const manifest = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (manifest.name?.startsWith('@deepseek-ai/')) packages.set(manifest.name, { directory, manifest })
  }
  for (const group of fs.readdirSync(path.join(checkout, 'packages'), { withFileTypes: true })) {
    if (!group.isDirectory()) continue
    const directory = path.join(checkout, 'packages', group.name)
    for (const child of fs.readdirSync(directory, { withFileTypes: true })) {
      if (child.isDirectory()) readPackage(path.join(directory, child.name))
    }
  }
  for (const child of fs.readdirSync(path.join(checkout, 'vendor'), { withFileTypes: true })) {
    if (child.isDirectory()) readPackage(path.join(checkout, 'vendor', child.name))
  }
  for (const [name, range] of Object.entries(plugin.peerDependencies)) {
    if (!name.startsWith('@deepseek-ai/')) continue
    const entry = packages.get(name)
    if (entry === undefined || !semver.satisfies(entry.manifest.version, range)) {
      throw new Error(`Selected Host must provide ${name}@${range}; found ${entry?.manifest.version ?? 'no source package'}`)
    }
    if (!declarations) continue
    const entries = [entry.manifest.exports?.['.']?.types ?? entry.manifest.types]
    if (plugin.dsh.client.inject.includes(name)) entries.push(entry.manifest.exports?.['./client']?.types)
    for (const types of entries) {
      if (typeof types !== 'string' || !fs.existsSync(path.join(entry.directory, types))) {
        throw new Error(`Build the selected Host before this plugin: missing ${name} declaration ${types ?? 'export'}`)
      }
    }
  }
  return packages
}
