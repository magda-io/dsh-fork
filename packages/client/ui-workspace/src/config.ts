/** Workspace browser settings shared by the Host configuration and browser pages. */
import z from '@deepseek-ai/schemastery'

/** Workspace browser runtime configuration. */
export interface Config {
  /**
   * The deployment owns the Workspace set: the browser, picker and keyboard
   * commands offer no way to add or delete a Workspace.
   */
  managedWorkspaces: boolean
}

/** Validated Workspace browser configuration, adopted when a page loads. */
export const Config: z<Partial<Config>, Config> = z.object({
  managedWorkspaces: z.boolean().default(false),
})

/** Browser global carrying the Host configuration into page loads. */
export const CONFIG_GLOBAL = '__DSH_WORKSPACE_BROWSER_CONFIG__'
