import type { SimulationContext, ExpertiseLevel, Explanation } from '@/types/ai'
import type { AIService, AIStreamChunk, FallbackReason } from './AIService'
import { SmartStubAIService } from './SmartStubAIService'

const stub = new SmartStubAIService()

// Fail fast into SmartStub when the network is blocked (e.g. locked-down school wifi).
const FETCH_TIMEOUT_MS = 5000

function timeoutSignal(ms: number): AbortSignal {
  const controller = new AbortController()
  setTimeout(() => controller.abort(), ms)
  return controller.signal
}

export class GeminiAIService implements AIService {
  private endpoint: string
  private streamEndpoint: string

  constructor() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const env = (import.meta as any).env as Record<string, string> | undefined
    const base = env?.VITE_API_URL ?? ''
    this.endpoint = `${base}/api/ai/chat`
    this.streamEndpoint = `${base}/api/ai/chat/stream`
  }

  async answerWhy(question: string, context: SimulationContext, level: ExpertiseLevel): Promise<Explanation> {
    try {
      const res = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, simulationId: context.simulationId, level, context }),
        signal: timeoutSignal(FETCH_TIMEOUT_MS),
      })
      if (!res.ok) throw new Error(`Backend returned ${res.status}`)
      const data = await res.json()
      if (data.source === 'stub') {
        return stub.answerWhy(question, context, level)
      }
      return { headline: data.headline, body: data.body, level, equations: data.equations ?? [] }
    } catch {
      return stub.answerWhy(question, context, level)
    }
  }

  // Streaming variant — used by the AI panel for token-by-token display.
  async *answerWhyStreaming(
    question: string,
    context: SimulationContext,
    level: ExpertiseLevel,
  ): AsyncGenerator<AIStreamChunk> {
    try {
      const res = await fetch(this.streamEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, simulationId: context.simulationId, level, context }),
        signal: timeoutSignal(FETCH_TIMEOUT_MS),
      })
      if (!res.ok || !res.body) throw new Error('stream failed')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let receivedAny = false

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n\n')
        buffer = lines.pop() ?? ''
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const json = JSON.parse(line.slice(6))
          if (json.error) throw new Error(json.error)
          if (json.delta) {
            receivedAny = true
            yield { delta: json.delta }
          }
          if (json.done) {
            yield { done: true, headline: json.headline, source: json.source }
            return
          }
        }
      }
      if (!receivedAny) throw new Error('empty stream')
    } catch (err) {
      // Classify why we fell back, so the UI can show a specific, diagnosable note.
      const e = err as Error
      let reason: FallbackReason = 'offline'
      if (e.name === 'TypeError' || e.name === 'AbortError' || e.message === 'stream failed') {
        reason = 'backend_unreachable'   // fetch rejected / timed out / non-200 — server not reachable
      } else if (e.message === 'no_api_key') {
        reason = 'no_api_key'
      } else if (e.message === 'rate_limited') {
        reason = 'rate_limited'
      }
      // Fall back to SmartStub — yield the whole body as one delta so the UI displays it identically.
      const fallback = await stub.answerWhy(question, context, level)
      yield { delta: fallback.body, fellBack: true, reason }
      yield { done: true, headline: fallback.headline, source: 'stub', reason }
    }
  }

  async detectMisconception(recentActions: string[], context: SimulationContext) {
    return stub.detectMisconception(recentActions, context)
  }

  async explain(phenomenon: string, context: SimulationContext, level: ExpertiseLevel) {
    return this.answerWhy(phenomenon, context, level)
  }

  async suggestExperiment(context: SimulationContext, level: ExpertiseLevel) {
    return stub.suggestExperiment(context, level)
  }
}
