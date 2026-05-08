export class GreedySolver {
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
