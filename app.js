const elements = {
  capacity: document.getElementById('capacity'),
  weights: document.getElementById('weights'),
  values: document.getElementById('values'),
  btnStart: document.getElementById('btn-start'),
  btnPlay: document.getElementById('btn-play'),
  btnStep: document.getElementById('btn-step'),
  btnReset: document.getElementById('btn-reset'),
  bestValue: document.getElementById('best-value'),
  bestWeight: document.getElementById('best-weight'),
  bestItems: document.getElementById('best-items'),
  currComboIdx: document.getElementById('curr-combo-idx'),
  currValue: document.getElementById('curr-value'),
  currWeight: document.getElementById('curr-weight'),
  statusText: document.getElementById('status-text'),
  comboView: document.getElementById('combination-view'),
  tableContainer: document.getElementById('table-container'),
  speed: document.getElementById('speed'),
  inputError: document.getElementById('input-error'),
  algorithm: document.getElementById('algorithm'),
}

let solver = null
let currentStepIdx = -1
let isPlaying = false
let playInterval = null

function init() {
  elements.btnStart.addEventListener('click', startSimulation)
  elements.btnReset.addEventListener('click', resetSimulation)
  elements.btnStep.addEventListener('click', nextStep)
  elements.btnPlay.addEventListener('click', togglePlay)
}

function startSimulation() {
  const W = parseInt(elements.capacity.value)
  const wArr = elements.weights.value.split(',').map((x) => parseInt(x.trim()))
  const vArr = elements.values.value.split(',').map((x) => parseInt(x.trim()))

  if (isNaN(W) || wArr.some(isNaN) || vArr.some(isNaN) || wArr.length !== vArr.length) {
    elements.inputError.innerText = 'Помилка у вхідних даних! Перевірте ваги та цінності.'
    return
  }
  elements.inputError.innerText = ''
  currentStepIdx = -1
  renderInitialItems(wArr, vArr)

  const algo = elements.algorithm.value
  if (algo === 'brute-force') {
    solver = new BruteForceSolver(W, wArr, vArr)
    elements.tableContainer.style.display = 'none'
  } else if (algo === 'dynamic-programming') {
    solver = new DynamicProgrammingSolver(W, wArr, vArr)
    elements.tableContainer.style.display = 'block'
    renderTableStructure(W, wArr)
  } else if (algo === 'greedy') {
    solver = new GreedySolver(W, wArr, vArr)
    elements.tableContainer.style.display = 'none'
  } else if (algo === 'branch-bound') {
    solver = new BranchAndBoundSolver(W, wArr, vArr)
    elements.tableContainer.style.display = 'none'
  } else {
    solver = new RecursiveSolver(W, wArr, vArr)
    elements.tableContainer.style.display = 'block'
    renderTableStructure(W, wArr)
  }

  elements.btnStep.disabled = false
  elements.btnPlay.disabled = false
  elements.btnStart.disabled = true

  elements.statusText.innerText = "Алгоритм ініціалізовано. Натисніть 'Крок' або 'Авто-гра'."
}

function renderInitialItems(weights, values) {
  elements.comboView.innerHTML = ''
  weights.forEach((w, i) => {
    const card = document.createElement('div')
    card.className = 'item-card excluded'
    card.id = `item-${i}`
    card.innerHTML = `
            <span class="item-id">№${i + 1}</span>
            <div class="item-stats">
                <div style="color: var(--highlight)">${values[i]}</div>
                <div style="font-size: 11px; color: var(--text-muted)">${w} кг</div>
            </div>
        `
    elements.comboView.appendChild(card)
  })
}

function renderTableStructure(W, weights) {
  let html = '<table><thead><tr><th>і / w</th>'
  for (let w = 0; w <= W; w++) html += `<th>${w}</th>`
  html += '</tr></thead><tbody>'

  for (let i = 0; i <= weights.length; i++) {
    html += `<tr><th>${i === 0 ? '0' : `Предм. ${i}`}</th>`
    for (let w = 0; w <= W; w++) {
      html += `<td id="cell-${i}-${w}">0</td>`
    }
    html += '</tr>'
  }
  html += '</tbody></table>'
  elements.tableContainer.innerHTML = html
}

function updateStepUI() {
  if (currentStepIdx < 0) return

  const step = solver.steps[currentStepIdx]

  elements.currComboIdx.innerText = `${step.idx + 1} / ${solver.steps.length}`
  elements.currValue.innerText = step.value
  elements.currWeight.innerText = `${step.weight} / ${solver.W}`

  elements.currWeight.style.color = step.isValid ? 'var(--text-main)' : 'var(--danger)'

  if (step.isNewBest) {
    const recordMsg = step.status
      ? `${step.status} — <span style="color:var(--success)">Новий рекорд!</span>`
      : `<span style="color:var(--success)">Знайдено новий рекорд: ${step.value}!</span>`
    elements.statusText.innerHTML = recordMsg
    elements.bestValue.innerText = step.currentBestValue
    elements.bestWeight.innerText = step.currentBestWeight
    elements.bestItems.innerText = step.currentBestItems.map((i) => i + 1).join(', ')

    // Візуальний ефект для результатів
    elements.bestValue.classList.remove('pulse')
    void elements.bestValue.offsetWidth
    elements.bestValue.classList.add('pulse')
  } else {
    elements.statusText.innerText = step.status || (step.isValid ? 'Перевірка комбінації...' : 'Перевищення ваги!')
  }

  for (let j = 0; j < solver.n; j++) {
    const card = document.getElementById(`item-${j}`)
    if (step.items.includes(j)) {
      card.classList.remove('excluded')
      card.classList.add('selected')
    } else {
      card.classList.remove('selected')
      card.classList.add('excluded')
    }
  }

  if (elements.algorithm.value === 'dynamic-programming' || elements.algorithm.value === 'recursive') {
    const oldCurrent = document.querySelectorAll('td.current-cell, td.involved-cell')
    oldCurrent.forEach((c) => c.classList.remove('current-cell', 'involved-cell'))

    const { i, w } = solver.steps[currentStepIdx].cell
    const currentCell = document.getElementById(`cell-${i}-${w}`)

    if (currentCell) {
      currentCell.innerText = step.value
      currentCell.classList.add('current-cell')

      if (i > 0) {
        const prevCellExclude = document.getElementById(`cell-${i - 1}-${w}`)
        if (prevCellExclude) prevCellExclude.classList.add('involved-cell')

        const itemWeight = solver.weights[i - 1]
        if (w >= itemWeight) {
          const prevCellInclude = document.getElementById(`cell-${i - 1}-${w - itemWeight}`)
          if (prevCellInclude) prevCellInclude.classList.add('involved-cell')
        }
      }

      currentCell.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' })
    }
  }
}

function nextStep() {
  if (currentStepIdx < solver.steps.length - 1) {
    currentStepIdx++
    updateStepUI()
  } else {
    stopPlay()
    elements.statusText.innerHTML = `<span style="color:var(--highlight)">Алгоритм завершено! Оптимальний результат знайдено.</span>`
  }
}

function togglePlay() {
  if (isPlaying) {
    stopPlay()
  } else {
    isPlaying = true
    elements.btnPlay.innerText = 'Пауза'
    playInterval = setInterval(nextStep, elements.speed.value)
  }
}

function stopPlay() {
  isPlaying = false
  elements.btnPlay.innerText = 'Авто-гра'
  clearInterval(playInterval)
}

function resetSimulation() {
  stopPlay()
  solver = null
  currentStepIdx = -1
  elements.comboView.innerHTML = ''
  elements.tableContainer.innerHTML = ''
  elements.btnStep.disabled = true
  elements.btnPlay.disabled = true
  elements.btnStart.disabled = false
  elements.bestValue.innerText = '0'
  elements.bestWeight.innerText = '0'
  elements.bestItems.innerText = '—'
  elements.currComboIdx.innerText = '0 / 0'
  elements.currValue.innerText = '0'
  elements.currWeight.innerText = '0 / 0'
  elements.statusText.innerText = "Готово. Натисніть 'Запустити алгоритм' для початку."
}

init()
