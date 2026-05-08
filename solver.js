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

class BranchAndBoundSolver {
  constructor(W, weights, values) {
    this.W = W
    this.weights = weights
    this.values = values
    this.n = weights.length
    this.steps = []
    this.generateSteps()
  }

  generateSteps() {
    const items = this.weights
      .map((w, i) => ({
        id: i,
        w: w,
        v: this.values[i],
        ratio: this.values[i] / w,
      }))
      .sort((a, b) => b.ratio - a.ratio)

    const getBound = (node, n, W, items) => {
      if (node.weight >= W) return 0
      let profitBound = node.profit
      let j = node.level + 1
      let totalWeight = node.weight

      while (j < n && totalWeight + items[j].w <= W) {
        totalWeight += items[j].w
        profitBound += items[j].v
        j++
      }

      if (j < n) {
        profitBound += (W - totalWeight) * items[j].ratio
      }
      return profitBound
    }

    let bestValue = 0
    let bestWeight = 0
    let bestItems = []

    let queue = []
    let root = {
      level: -1,
      profit: 0,
      weight: 0,
      bound: 0,
      items: [],
    }
    root.bound = getBound(root, this.n, this.W, items)
    queue.push(root)

    while (queue.length > 0) {
      queue.sort((a, b) => b.bound - a.bound)
      let u = queue.shift()

      if (u.bound <= bestValue) continue

      let level = u.level + 1
      if (level >= this.n) continue

      let includeNode = {
        level: level,
        profit: u.profit + items[level].v,
        weight: u.weight + items[level].w,
        items: [...u.items, items[level].id],
      }

      let includeFits = includeNode.weight <= this.W
      let includeIsNewBest = false

      if (includeFits) {
        if (includeNode.profit > bestValue) {
          bestValue = includeNode.profit
          bestWeight = includeNode.weight
          bestItems = [...includeNode.items]
          includeIsNewBest = true
        }
        includeNode.bound = getBound(includeNode, this.n, this.W, items)
        if (includeNode.bound > bestValue) {
          queue.push(includeNode)
        }
      }

      this.steps.push({
        idx: this.steps.length,
        value: includeNode.profit,
        weight: includeNode.weight,
        isValid: includeFits,
        isNewBest: includeIsNewBest,
        currentBestValue: bestValue,
        currentBestWeight: bestWeight,
        currentBestItems: [...bestItems],
        items: includeNode.items,
        status: `Рівень ${level}: Пробуємо ВКЛЮЧИТИ №${items[level].id + 1}. Bound = ${includeNode.bound ? includeNode.bound.toFixed(1) : '—'}`,
        cell: { i: 0, w: 0 },
      })

      let excludeNode = {
        level: level,
        profit: u.profit,
        weight: u.weight,
        items: [...u.items],
      }
      excludeNode.bound = getBound(excludeNode, this.n, this.W, items)

      if (excludeNode.bound > bestValue) {
        queue.push(excludeNode)
      }

      this.steps.push({
        idx: this.steps.length,
        value: excludeNode.profit,
        weight: excludeNode.weight,
        isValid: true,
        isNewBest: false,
        currentBestValue: bestValue,
        currentBestWeight: bestWeight,
        currentBestItems: [...bestItems],
        items: excludeNode.items,
        status: `Рівень ${level}: Пробуємо ВИКЛЮЧИТИ №${items[level].id + 1}. Bound = ${excludeNode.bound.toFixed(1)}`,
        cell: { i: 0, w: 0 },
      })
    }
  }
}
