export class BranchAndBoundSolver {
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
