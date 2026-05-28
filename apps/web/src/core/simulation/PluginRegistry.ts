import type { SimulationPlugin, SimulationMetadata } from './SimulationPlugin'

type Discipline = SimulationMetadata['discipline']

class PluginRegistry {
  private plugins = new Map<string, SimulationPlugin>()

  register(plugin: SimulationPlugin): void {
    if (this.plugins.has(plugin.id)) {
      console.warn(`[PluginRegistry] Plugin "${plugin.id}" is already registered — overwriting.`)
    }
    this.plugins.set(plugin.id, plugin)
  }

  get(id: string): SimulationPlugin {
    const plugin = this.plugins.get(id)
    if (!plugin) throw new Error(`[PluginRegistry] No plugin registered with id "${id}"`)
    return plugin
  }

  has(id: string): boolean {
    return this.plugins.has(id)
  }

  getAll(): SimulationPlugin[] {
    return Array.from(this.plugins.values())
  }

  getByDiscipline(discipline: Discipline): SimulationPlugin[] {
    return this.getAll().filter((p) => p.metadata.discipline === discipline)
  }
}

// Singleton — import this anywhere, call register() during app init
export const pluginRegistry = new PluginRegistry()
