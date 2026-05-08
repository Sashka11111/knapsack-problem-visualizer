class BruteForceSolver {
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

class DynamicProgrammingSolver {
  constructor(W, weights, values) {
    this.W = W
    this.weights = weights
    this.values = values
    this.n = weights.length
    this.steps = []
    this.generateSteps()
  }

  generateSteps() {
    const n = this.n
    const W = this.W
    const dp = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0))

    let bestValue = 0
    let bestWeight = 0
    let bestItems = []

    for (let i = 1; i <= n; i++) {
      for (let w = 0; w <= W; w++) {
        if (this.weights[i - 1] <= w) {
          const includeVal = this.values[i - 1] + dp[i - 1][w - this.weights[i - 1]]
          const excludeVal = dp[i - 1][w]
          dp[i][w] = Math.max(includeVal, excludeVal)
        } else {
          dp[i][w] = dp[i - 1][w]
        }

        const currentItems = this.backtrack(dp, i, w)
        const currentWeight = currentItems.reduce((sum, idx) => sum + this.weights[idx], 0)
        const currentValue = dp[i][w]

        const isNewBest = currentValue > bestValue
        if (isNewBest) {
          bestValue = currentValue
          bestWeight = currentWeight
          bestItems = [...currentItems]
        }

        this.steps.push({
          idx: (i - 1) * (W + 1) + w,
          value: currentValue,
          weight: currentWeight,
          isValid: true,
          isNewBest: isNewBest,
          currentBestValue: bestValue,
          currentBestWeight: bestWeight,
          currentBestItems: [...bestItems],
          items: currentItems,
          totalSteps: n * (W + 1),
          cell: { i, w },
        })
      }
    }
  }

  backtrack(dp, i, w) {
    const items = []
    let currW = w
    for (let j = i; j > 0; j--) {
      if (dp[j][currW] !== dp[j - 1][currW]) {
        items.push(j - 1)
        currW -= this.weights[j - 1]
      }
    }
    return items
  }
}

class RecursiveSolver {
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

class GreedySolver {
  constructor(W, weights, values) {
    this.W = W
    this.weights = weights
    this.values = values
    this.n = weights.length
    this.steps = []
    this.generateSteps()
  }

  generateSteps() {
    const itemsWithRatio = this.weights.map((w, i) => ({
      id: i,
      w: w,
      v: this.values[i],
      ratio: this.values[i] / w,
    }))

    itemsWithRatio.sort((a, b) => b.ratio - a.ratio)

    let currentWeight = 0
    let currentValue = 0
    let currentItems = []

    // Початковий крок
    this.steps.push({
      idx: 0,
      value: 0,
      weight: 0,
      isValid: true,
      isNewBest: false,
      currentBestValue: 0,
      currentBestWeight: 0,
      currentBestItems: [],
      items: [],
      status: 'Початок жадібного вибору за питомою цінністю...',
      cell: { i: 0, w: 0 },
    })

    for (let i = 0; i < itemsWithRatio.length; i++) {
      const item = itemsWithRatio[i]
      const fits = currentWeight + item.w <= this.W

      if (fits) {
        currentWeight += item.w
        currentValue += item.v
        currentItems.push(item.id)
      }

      this.steps.push({
        idx: i + 1,
        value: currentValue,
        weight: currentWeight,
        isValid: true,
        isNewBest: fits,
        currentBestValue: currentValue,
        currentBestWeight: currentWeight,
        currentBestItems: [...currentItems],
        items: [...currentItems],
        status: fits
          ? `Додаємо предмет №${item.id + 1} (v/w = ${item.ratio.toFixed(2)})`
          : `Пропускаємо предмет №${item.id + 1}: не вміщується`,
        cell: { i: 0, w: 0 },
      })
    }
  }
}
