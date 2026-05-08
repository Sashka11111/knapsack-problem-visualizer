export class BruteForceSolver {
  constructor(W, weights, values) {
    this.W = W
    this.weights = weights
    this.values = values
    this.n = weights.length
    this.steps = []
    this.generateSteps()
  }

  generateSteps() {
    let bestValue = 0
    let bestWeight = 0
    let bestItems = []

    const totalCombinations = Math.pow(2, this.n)
    for (let i = 0; i < totalCombinations; i++) {
      let currentItems = []
      let currentWeight = 0
      let currentValue = 0

      for (let j = 0; j < this.n; j++) {
        if ((i >> j) & 1) {
          currentItems.push(j)
          currentWeight += this.weights[j]
          currentValue += this.values[j]
        }
      }

      const isValid = currentWeight <= this.W
      let isNewBest = false
      if (isValid && currentValue > bestValue) {
        bestValue = currentValue
        bestWeight = currentWeight
        bestItems = [...currentItems]
        isNewBest = true
      }

      this.steps.push({
        idx: i,
        value: currentValue,
        weight: currentWeight,
        isValid: isValid,
        isNewBest: isNewBest,
        currentBestValue: bestValue,
        currentBestWeight: bestWeight,
        currentBestItems: [...bestItems],
        items: currentItems,
        cell: { i: 0, w: 0 },
      })
    }
  }
}
