export class RecursiveSolver {
  constructor(W, weights, values) {
    this.W = W
    this.weights = weights
    this.values = values
    this.n = weights.length
    this.steps = []
    this.bestValue = 0
    this.bestWeight = 0
    this.bestItems = []
    this.solve(this.n, this.W, [])
  }

  solve(n, w, currentItems) {
    let currentValue = currentItems.reduce((sum, idx) => sum + this.values[idx], 0)
    let currentWeight = currentItems.reduce((sum, idx) => sum + this.weights[idx], 0)

    const isNewBest = currentValue > this.bestValue
    if (isNewBest) {
      this.bestValue = currentValue
      this.bestWeight = currentWeight
      this.bestItems = [...currentItems]
    }

    this.steps.push({
      idx: this.steps.length,
      value: currentValue,
      weight: currentWeight,
      isValid: true,
      isNewBest: isNewBest,
      currentBestValue: this.bestValue,
      currentBestWeight: this.bestWeight,
      currentBestItems: [...this.bestItems],
      items: [...currentItems],
      cell: { i: n, w: w },
    })

    if (n === 0 || w === 0) return

    this.solve(n - 1, w, [...currentItems])

    if (this.weights[n - 1] <= w) {
      this.solve(n - 1, w - this.weights[n - 1], [...currentItems, n - 1])
    }
  }
}
