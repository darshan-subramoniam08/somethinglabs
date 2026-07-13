import { Component, type ReactNode, type ErrorInfo } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  onReset?: () => void
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary] caught:', error, info.componentStack)
  }

  reset = () => {
    this.setState({ hasError: false, error: null })
    this.props.onReset?.()
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback

      return (
        <div className="min-h-screen bg-surface-0 flex items-center justify-center">
          <div className="max-w-md w-full mx-4 space-y-4 text-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/25 mx-auto">
              <AlertTriangle size={22} className="text-red-400" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">Simulation crashed</p>
              <p className="text-xs text-text-muted mt-1">
                Something went wrong rendering the simulation. Your data is safe.
              </p>
            </div>
            {this.state.error && (
              <pre className="text-left text-2xs text-red-400/80 bg-surface-2/60 border border-red-500/20 rounded-lg p-3 overflow-x-auto max-h-32">
                {this.state.error.message}
              </pre>
            )}
            <button
              onClick={this.reset}
              className="inline-flex items-center gap-2 text-xs font-semibold text-accent-cyan border border-accent-cyan/30 bg-accent-cyan/10 px-4 py-2 rounded-lg hover:bg-accent-cyan/20 transition-all"
            >
              <RefreshCw size={13} />
              Try again
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
