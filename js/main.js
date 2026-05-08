import { BruteForceSolver } from './solvers/BruteForceSolver.js'
import { DynamicProgrammingSolver } from './solvers/DynamicProgrammingSolver.js'
import { RecursiveSolver } from './solvers/RecursiveSolver.js'
import { GreedySolver } from './solvers/GreedySolver.js'
import { BranchAndBoundSolver } from './solvers/BranchAndBoundSolver.js'
import { elements, renderInitialItems, renderTableStructure, updateStepUI, clearUI } from './ui.js'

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

function nextStep() {
  if (currentStepIdx < solver.steps.length - 1) {
    currentStepIdx++
    updateStepUI(currentStepIdx, solver)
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
  clearUI()
}

// Initialize the application
init()
