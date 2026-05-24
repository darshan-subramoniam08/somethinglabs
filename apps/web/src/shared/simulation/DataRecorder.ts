import type { PhysicsSnapshot } from '@/types/physics'
import type { DataChannel } from '@/types/simulation'

// Ring buffer for live graph display — fixed memory, O(1) append
class RingBuffer<T> {
  private buf: T[]
  private head = 0
  private _size = 0

  constructor(private capacity: number) {
    this.buf = new Array(capacity)
  }

  push(item: T): void {
    this.buf[this.head] = item
    this.head = (this.head + 1) % this.capacity
    if (this._size < this.capacity) this._size++
  }

  toArray(): T[] {
    if (this._size < this.capacity) return this.buf.slice(0, this._size)
    return [
      ...this.buf.slice(this.head),
      ...this.buf.slice(0, this.head),
    ]
  }

  get size(): number { return this._size }
  clear(): void { this.head = 0; this._size = 0 }
}

export interface ChannelConfig {
  key: string
  label: string
  unit: string
  color: string
}

export class DataRecorder {
  private channels: Map<string, ChannelConfig> = new Map()
  // Ring buffer: last N data points for live display
  private liveBuffers: Map<string, RingBuffer<{ t: number; v: number }>> = new Map()
  // Full history for export
  private fullHistory: PhysicsSnapshot[] = []

  private readonly liveCapacity: number

  constructor(liveWindowSize = 2000) {
    this.liveCapacity = liveWindowSize
  }

  registerChannel(config: ChannelConfig): void {
    this.channels.set(config.key, config)
    this.liveBuffers.set(config.key, new RingBuffer(this.liveCapacity))
  }

  record(snapshot: PhysicsSnapshot): void {
    this.fullHistory.push(snapshot)
    for (const [key, buf] of this.liveBuffers) {
      if (key in snapshot) {
        buf.push({ t: snapshot.time, v: snapshot[key] })
      }
    }
  }

  getLiveData(channelKey: string): Array<{ t: number; v: number }> {
    return this.liveBuffers.get(channelKey)?.toArray() ?? []
  }

  getChannels(): DataChannel[] {
    return Array.from(this.channels.values()).map((cfg) => ({
      key: cfg.key,
      label: cfg.label,
      unit: cfg.unit,
      color: cfg.color,
      data: this.liveBuffers.get(cfg.key)?.toArray() ?? [],
    }))
  }

  exportCSV(): string {
    if (this.fullHistory.length === 0) return ''
    const keys = Object.keys(this.fullHistory[0])
    const header = keys.join(',')
    const rows = this.fullHistory.map((snap) =>
      keys.map((k) => snap[k]).join(',')
    )
    return [header, ...rows].join('\n')
  }

  reset(): void {
    for (const buf of this.liveBuffers.values()) buf.clear()
    this.fullHistory = []
  }
}
