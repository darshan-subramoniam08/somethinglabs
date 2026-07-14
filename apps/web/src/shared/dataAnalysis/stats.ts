// Hand-rolled descriptive + regression statistics. No heavy dependencies.

export function mean(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((a, b) => a + b, 0) / values.length
}

// Sample standard deviation (n − 1). Returns 0 for fewer than two values.
export function stdDev(values: number[]): number {
  const n = values.length
  if (n < 2) return 0
  const m = mean(values)
  const variance = values.reduce((sum, v) => sum + (v - m) ** 2, 0) / (n - 1)
  return Math.sqrt(variance)
}

// Ordinary least-squares fit y = slope·x + intercept, with R² = 1 − SS_res/SS_tot.
export function linearRegression(
  x: number[],
  y: number[],
): { slope: number; intercept: number; rSquared: number } {
  const n = Math.min(x.length, y.length)
  if (n < 2) return { slope: 0, intercept: n === 1 ? y[0] : 0, rSquared: 0 }

  const xs = x.slice(0, n)
  const ys = y.slice(0, n)
  const mx = mean(xs)
  const my = mean(ys)

  let sxy = 0
  let sxx = 0
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my)
    sxx += (xs[i] - mx) ** 2
  }

  const slope = sxx === 0 ? 0 : sxy / sxx
  const intercept = my - slope * mx

  // R²: 1 − (residual sum of squares / total sum of squares)
  let ssRes = 0
  let ssTot = 0
  for (let i = 0; i < n; i++) {
    const predicted = slope * xs[i] + intercept
    ssRes += (ys[i] - predicted) ** 2
    ssTot += (ys[i] - my) ** 2
  }
  const rSquared = ssTot === 0 ? 1 : 1 - ssRes / ssTot

  return { slope, intercept, rSquared }
}

// Root-mean-square error between predicted and actual series.
export function rmse(predicted: number[], actual: number[]): number {
  const n = Math.min(predicted.length, actual.length)
  if (n === 0) return 0
  let sum = 0
  for (let i = 0; i < n; i++) sum += (predicted[i] - actual[i]) ** 2
  return Math.sqrt(sum / n)
}
