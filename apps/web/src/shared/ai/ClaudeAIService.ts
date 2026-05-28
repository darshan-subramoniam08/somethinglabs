import type { SimulationContext, ExpertiseLevel, Explanation, Misconception, ExperimentSuggestion } from '@/types/ai'
import type { AISource, StreamingAIService } from './AIService'
import { SmartStubAIService } from './SmartStubAIService'

const stub = new SmartStubAIService()

// SSE event shape emitted by POST /api/ai/chat
interface SSEChunk { t: 'chunk'; v: string }
interface SSEDone  { t: 'done';  headline: string; body: string; equations: string[] }
interface SSEError { t: 'error'; v: string }
type SSEEvent = SSEChunk | SSEDone | SSEError

// Non-streaming JSON shape when no API key is configured on the server
interface StubChatResponse {
  headline: string; body: string; equations: string[]; level: string; source: 'stub'
}

export class ClaudeAIService implements StreamingAIService {
  private readonly endpoint: string

  constructor(endpoint = '/api/ai/chat') {
    this.endpoint = endpoint
  }

  // ── Streaming path ───────────────────────────────────────────────────────────

  answerWhyStreaming(
    question: string,
    context: SimulationContext,
    level: ExpertiseLevel,
    onChunk: (text: string) => void,
    onComplete: (explanation: Explanation, source: AISource) => void,
    onError: (error: Error) => void,
  ): () => void {
    const controller = new AbortController()

    const run = async () => {
      let res: Response
      try {
        res = await fetch(this.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question,
            simulation_id: context.simulationId,
            level,
            context,
          }),
          signal: controller.signal,
        })
      } catch (err) {
        // Network offline — fall back to SmartStub
        try {
          const fallback = await stub.answerWhy(question, context, level)
          onComplete(fallback, 'offline')
        } catch (stubErr) {
          onError(stubErr instanceof Error ? stubErr : new Error(String(stubErr)))
        }
        return
      }

      if (!res.ok) {
        onError(new Error(`HTTP ${res.status}`))
        return
      }

      const contentType = res.headers.get('content-type') ?? ''

      // Non-streaming JSON response: server has no API key configured
      if (!contentType.includes('text/event-stream')) {
        const data: StubChatResponse = await res.json()
        // Fall back to SmartStub for a proper explanation
        try {
          const fallback = await stub.answerWhy(question, context, level)
          onComplete(fallback, 'stub')
        } catch {
          onComplete(
            { headline: data.headline, body: data.body, equations: data.equations, level },
            'stub',
          )
        }
        return
      }

      // SSE stream
      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let accumulated = ''

      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            const payload = line.slice(6).trim()
            if (!payload) continue

            let event: SSEEvent
            try { event = JSON.parse(payload) } catch { continue }

            if (event.t === 'chunk') {
              accumulated += event.v
              onChunk(event.v)
            } else if (event.t === 'done') {
              onComplete(
                { headline: event.headline, body: event.body, equations: event.equations, level },
                'claude',
              )
              return
            } else if (event.t === 'error') {
              // Claude errored server-side; fall back to SmartStub
              const fallback = await stub.answerWhy(question, context, level)
              onComplete(fallback, 'offline')
              return
            }
          }
        }

        // Stream ended without a done event — construct from accumulated text
        if (accumulated) {
          const dot = accumulated.indexOf('. ')
          const headline = dot > 0 ? accumulated.slice(0, dot + 1) : accumulated.slice(0, 100)
          onComplete({ headline, body: accumulated, equations: [], level }, 'claude')
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          onError(err instanceof Error ? err : new Error(String(err)))
        }
      }
    }

    run()
    return () => controller.abort()
  }

  // ── Non-streaming convenience wrapper ────────────────────────────────────────

  async answerWhy(question: string, context: SimulationContext, level: ExpertiseLevel): Promise<Explanation> {
    return new Promise((resolve, reject) => {
      this.answerWhyStreaming(question, context, level, () => {}, resolve, reject)
    })
  }

  // Delegate non-chat methods to SmartStub
  explain(phenomenon: string, context: SimulationContext, level: ExpertiseLevel) {
    return stub.explain(phenomenon, context, level)
  }
  detectMisconception(recentActions: string[], context: SimulationContext): Promise<Misconception | null> {
    return stub.detectMisconception(recentActions, context)
  }
  suggestExperiment(context: SimulationContext, level: ExpertiseLevel): Promise<ExperimentSuggestion> {
    return stub.suggestExperiment(context, level)
  }
}
