/** Host configuration supplies the Workspace browser settings to browser pages. */
import { Context } from '@deepseek-ai/cordis'
import type { IndexInjection } from '@deepseek-ai/dsh-host-webserver'
import { expect, it, onTestFinished } from 'vitest'
import { Config } from '../src/config.ts'
import * as host from '../src/index.ts'

it('exposes the Workspace browser settings on the Host entry', () => {
  expect(host.Config).toBe(Config)
  expect(Config({})).toEqual({ managedWorkspaces: false })
  expect(() => Config({ managedWorkspaces: 'yes' as never })).toThrow()
})

it('embeds the settings in browser pages and withdraws them on disposal', async () => {
  const ctx = new Context()
  onTestFinished(async () => { await ctx.fiber.dispose() })
  const config = Config({ managedWorkspaces: true })
  const fiber = ctx.plugin(host, config)
  await fiber.await()
  const rows: IndexInjection[] = []
  ctx.emit('webserver/index-inject', rows)
  expect(rows).toEqual([{ kind: 'global', name: '__DSH_WORKSPACE_BROWSER_CONFIG__', value: config }])
  await fiber.dispose()
  const after: IndexInjection[] = []
  ctx.emit('webserver/index-inject', after)
  expect(after).toEqual([])
})
