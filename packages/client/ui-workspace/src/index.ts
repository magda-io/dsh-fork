/**
 * Workspace picker plugin, node half. Its browser half ships via
 * exports["./client"], discovered through the package.json dsh.client
 * declaration. The Host embeds the validated configuration in browser pages.
 */
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-host-webserver'
import { CONFIG_GLOBAL } from './config.ts'
import type { Config } from './config.ts'

export { Config } from './config.ts'

/**
 * Embed validated Workspace browser settings in browser pages.
 * @param ctx - Host context serving browser pages.
 * @param config - settings adopted when a page loads.
 */
export function apply(ctx: Context, config: Config): void {
  ctx.on('webserver/index-inject', (table) => {
    table.push({ kind: 'global', name: CONFIG_GLOBAL, value: config })
  })
}
