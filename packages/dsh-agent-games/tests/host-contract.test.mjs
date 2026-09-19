import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { inspectHost } from '../../../scripts/host.mjs'

const name = '@deepseek-ai/dsh-client-ui-plugin-manager'
const plugin = {
  peerDependencies: { [name]: '>=0.1.6-alpha.2 <2' },
  dsh: { client: { inject: [name] } },
}

async function hostFixture(t, version, declarations = true) {
  const checkout = await mkdtemp(path.join(tmpdir(), 'agent-games-host-'))
  t.after(() => rm(checkout, { recursive: true, force: true }))
  const directory = path.join(checkout, 'packages/client/ui-plugin-manager')
  await mkdir(path.join(checkout, 'vendor'), { recursive: true })
  await mkdir(path.join(directory, 'lib/types/client'), { recursive: true })
  await writeFile(path.join(directory, 'package.json'), JSON.stringify({
    name, version,
    exports: {
      '.': { types: './lib/types/index.d.ts' },
      './client': { types: './lib/types/client/index.d.ts' },
    },
  }))
  if (declarations) {
    await writeFile(path.join(directory, 'lib/types/index.d.ts'), 'export {}\n')
    await writeFile(path.join(directory, 'lib/types/client/index.d.ts'), 'export {}\n')
  }
  return { checkout, directory }
}

test('source peer versions reject an older Host even with prepared declarations', async t => {
  const { checkout } = await hostFixture(t, '0.1.5')
  assert.throws(() => inspectHost(checkout, plugin, true), /found 0\.1\.5/u)
})

test('the supported prerelease accepts its source package and declaration exports', async t => {
  const { checkout, directory } = await hostFixture(t, '0.1.6-alpha.2')
  assert.equal(inspectHost(checkout, plugin, true).get(name).directory, directory)
})

test('build requires declarations while install can inspect source versions alone', async t => {
  const { checkout } = await hostFixture(t, '0.1.6-alpha.2', false)
  assert.throws(() => inspectHost(checkout, plugin, true), /missing .* declaration/u)
  assert.equal(inspectHost(checkout, plugin).has(name), true)
})
