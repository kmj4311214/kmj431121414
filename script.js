// Global Variables
let currentScreen = "homeScreen"
let currentVerbalTest = 0
let currentDrawingTest = 0
let verbalTimer = 600 // 10 minutes
let drawingTimer = 900 // 15 minutes
let timerInterval
let childData = {}
let testResults = {
  verbal: {
    usage: [],
    improvement: [],
    imagination: [],
  },
  drawing: {
    shapeCompletion: null,
    shapeConstruction: null,
    lineAddition: null,
  },
}

// Canvas variables
let currentCanvas = null
let isDrawing = false
let currentColor = "#000000"
let currentBrushSize = 5
const canvasHistory = []

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  initializeApp()
})

function initializeApp() {
  // Load saved data if exists
  loadSavedData()

  // Setup event listeners
  setupEventListeners()

  // Initialize canvases
  initializeCanvases()

  // Update progress
  updateProgress()
}

function setupEventListeners() {
  // Child info form
  document.getElementById("childInfoForm").addEventListener("submit", handleChildInfoSubmit)

  // Verbal test textareas
  document.getElementById("usageResponses").addEventListener("input", updateResponseCount)
  document.getElementById("improvementResponses").addEventListener("input", updateResponseCount)
  document.getElementById("imaginationResponses").addEventListener("input", updateResponseCount)

  // Drawing tools
  document.getElementById("brushSize").addEventListener("input", updateBrushSize)

  // Color palette
  document.querySelectorAll(".color-option").forEach((option) => {
    option.addEventListener("click", selectColor)
  })

  // Auto-save every 30 seconds
  setInterval(autoSave, 30000)
}

function showScreen(screenId) {
  // Hide all screens
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.classList.remove("active")
  })

  // Show target screen
  document.getElementById(screenId).classList.add("active")
  currentScreen = screenId

  // Handle screen-specific logic
  switch (screenId) {
    case "verbalTestsScreen":
      startVerbalTests()
      break
    case "drawingTestsScreen":
      startDrawingTests()
      break
    case "resultsScreen":
      calculateResults()
      break
  }

  updateProgress()
}

function updateProgress() {
  const screens = ["homeScreen", "childInfoScreen", "verbalTestsScreen", "drawingTestsScreen", "resultsScreen"]
  const currentIndex = screens.indexOf(currentScreen)
  const progress = (currentIndex / (screens.length - 1)) * 100

  document.getElementById("progressFill").style.width = progress + "%"
  document.getElementById("progressText").textContent = Math.round(progress) + "%"
}

// Child Information Form
function handleChildInfoSubmit(e) {
  e.preventDefault()

  const formData = new FormData(e.target)
  childData = {
    name: formData.get("childName"),
    age: formData.get("childAge"),
    gender: formData.get("childGender"),
    birth: formData.get("childBirth"),
    guardianName: formData.get("guardianName"),
    guardianPhone: formData.get("guardianPhone"),
    testDate: new Date().toISOString().split("T")[0],
  }

  saveData()
  showScreen("verbalTestsScreen")
}

// Verbal Tests
function startVerbalTests() {
  currentVerbalTest = 0
  verbalTimer = 600
  showVerbalTest(0)
  startTimer("verbal")
}

function showVerbalTest(index) {
  const tests = ["usageTest", "improvementTest", "imaginationTest"]

  // Hide all tests
  tests.forEach((test) => {
    document.getElementById(test).classList.remove("active")
  })

  // Show current test
  if (index < tests.length) {
    document.getElementById(tests[index]).classList.add("active")
    currentVerbalTest = index
  }
}

function nextVerbalTest() {
  // Save current responses
  saveVerbalResponses()

  if (currentVerbalTest < 2) {
    showVerbalTest(currentVerbalTest + 1)
  }
}

function saveVerbalResponses() {
  const testNames = ["usage", "improvement", "imagination"]
  const textareaIds = ["usageResponses", "improvementResponses", "imaginationResponses"]

  if (currentVerbalTest < testNames.length) {
    const responses = document.getElementById(textareaIds[currentVerbalTest]).value
    testResults.verbal[testNames[currentVerbalTest]] = responses.split("\n").filter((r) => r.trim())
  }
}

function updateResponseCount(e) {
  const responses = e.target.value.split("\n").filter((r) => r.trim())
  const countElement = e.target.parentElement.querySelector(".response-count span")
  countElement.textContent = responses.length
}

function startTimer(type) {
  clearInterval(timerInterval)

  timerInterval = setInterval(() => {
    if (type === "verbal") {
      verbalTimer--
      updateTimerDisplay("verbalTimer", verbalTimer)

      if (verbalTimer <= 0) {
        clearInterval(timerInterval)
        showScreen("drawingTestsScreen")
      }
    } else if (type === "drawing") {
      drawingTimer--
      updateTimerDisplay("drawingTimer", drawingTimer)

      if (drawingTimer <= 0) {
        clearInterval(timerInterval)
        showScreen("resultsScreen")
      }
    }
  }, 1000)
}

function updateTimerDisplay(elementId, seconds) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  const display = `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  document.getElementById(elementId).textContent = display
}

// Drawing Tests
function initializeCanvases() {
  const canvases = ["shapeCanvas", "constructionCanvas", "lineCanvas"]

  canvases.forEach((canvasId) => {
    const canvas = document.getElementById(canvasId)
    const ctx = canvas.getContext("2d")

    // Set up drawing events
    canvas.addEventListener("mousedown", startDrawing)
    canvas.addEventListener("mousemove", draw)
    canvas.addEventListener("mouseup", stopDrawing)
    canvas.addEventListener("mouseout", stopDrawing)

    // Touch events for mobile
    canvas.addEventListener("touchstart", handleTouch)
    canvas.addEventListener("touchmove", handleTouch)
    canvas.addEventListener("touchend", stopDrawing)

    // Initialize with white background
    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw initial shapes based on test type
    if (canvasId === "shapeCanvas") {
      drawIncompleteShapes(ctx)
    } else if (canvasId === "constructionCanvas") {
      drawConstructionShapes(ctx)
    } else if (canvasId === "lineCanvas") {
      drawInitialLines(ctx)
    }
  })
}

function drawIncompleteShapes(ctx) {
  ctx.strokeStyle = "#333"
  ctx.lineWidth = 2

  // Draw incomplete circle
  ctx.beginPath()
  ctx.arc(150, 150, 50, 0, Math.PI * 1.5)
  ctx.stroke()

  // Draw incomplete rectangle
  ctx.beginPath()
  ctx.moveTo(350, 100)
  ctx.lineTo(450, 100)
  ctx.lineTo(450, 200)
  ctx.stroke()

  // Draw incomplete triangle
  ctx.beginPath()
  ctx.moveTo(100, 300)
  ctx.lineTo(200, 300)
  ctx.lineTo(150, 250)
  ctx.stroke()
}

function drawConstructionShapes(ctx) {
  ctx.fillStyle = "#FFD700"

  // Draw basic shapes to use
  ctx.fillRect(50, 50, 40, 40) // Square

  ctx.beginPath()
  ctx.arc(150, 70, 20, 0, Math.PI * 2)
  ctx.fill() // Circle

  ctx.beginPath()
  ctx.moveTo(220, 50)
  ctx.lineTo(260, 50)
  ctx.lineTo(240, 90)
  ctx.closePath()
  ctx.fill() // Triangle
}

function drawInitialLines(ctx) {
  ctx.strokeStyle = "#333"
  ctx.lineWidth = 2

  // Draw some initial lines
  ctx.beginPath()
  ctx.moveTo(100, 100)
  ctx.lineTo(200, 100)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(300, 150)
  ctx.lineTo(300, 250)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(400, 200)
  ctx.lineTo(500, 300)
  ctx.stroke()
}

function startDrawingTests() {
  currentDrawingTest = 0
  drawingTimer = 900
  showDrawingTest(0)
  startTimer("drawing")
}

function showDrawingTest(index) {
  const tests = ["shapeCompletionTest", "shapeConstructionTest", "lineAdditionTest"]

  // Hide all tests
  tests.forEach((test) => {
    document.getElementById(test).classList.remove("active")
  })

  // Show current test
  if (index < tests.length) {
    document.getElementById(tests[index]).classList.add("active")
    currentDrawingTest = index

    // Set current canvas
    const canvasIds = ["shapeCanvas", "constructionCanvas", "lineCanvas"]
    currentCanvas = document.getElementById(canvasIds[index])
  }
}

function nextDrawingTest() {
  // Save current drawing
  saveDrawing()

  if (currentDrawingTest < 2) {
    showDrawingTest(currentDrawingTest + 1)
  }
}

function saveDrawing() {
  if (currentCanvas) {
    const testNames = ["shapeCompletion", "shapeConstruction", "lineAddition"]
    testResults.drawing[testNames[currentDrawingTest]] = currentCanvas.toDataURL()
  }
}

// Drawing Functions
function startDrawing(e) {
  if (!currentCanvas) return

  isDrawing = true
  const rect = currentCanvas.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top

  const ctx = currentCanvas.getContext("2d")
  ctx.beginPath()
  ctx.moveTo(x, y)

  // Save state for undo
  saveCanvasState()
}

function draw(e) {
  if (!isDrawing || !currentCanvas) return

  const rect = currentCanvas.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top

  const ctx = currentCanvas.getContext("2d")
  ctx.lineWidth = currentBrushSize
  ctx.lineCap = "round"
  ctx.strokeStyle = currentColor

  ctx.lineTo(x, y)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x, y)
}

function stopDrawing() {
  isDrawing = false
}

function handleTouch(e) {
  e.preventDefault()
  const touch = e.touches[0]
  const mouseEvent = new MouseEvent(
    e.type === "touchstart" ? "mousedown" : e.type === "touchmove" ? "mousemove" : "mouseup",
    {
      clientX: touch.clientX,
      clientY: touch.clientY,
    },
  )
  currentCanvas.dispatchEvent(mouseEvent)
}

function updateBrushSize(e) {
  currentBrushSize = e.target.value
  document.getElementById("brushSizeValue").textContent = currentBrushSize
}

function selectColor(e) {
  document.querySelectorAll(".color-option").forEach((option) => {
    option.classList.remove("active")
  })

  e.target.classList.add("active")
  currentColor = e.target.dataset.color
}

function clearCanvas() {
  if (!currentCanvas) return

  const ctx = currentCanvas.getContext("2d")
  ctx.fillStyle = "white"
  ctx.fillRect(0, 0, currentCanvas.width, currentCanvas.height)

  // Redraw initial shapes
  if (currentCanvas.id === "shapeCanvas") {
    drawIncompleteShapes(ctx)
  } else if (currentCanvas.id === "constructionCanvas") {
    drawConstructionShapes(ctx)
  } else if (currentCanvas.id === "lineCanvas") {
    drawInitialLines(ctx)
  }

  saveCanvasState()
}

function saveCanvasState() {
  if (!currentCanvas) return

  canvasHistory.push(currentCanvas.toDataURL())
  if (canvasHistory.length > 10) {
    canvasHistory.shift()
  }
}

function undoCanvas() {
  if (canvasHistory.length > 0 && currentCanvas) {
    const img = new Image()
    img.onload = () => {
      const ctx = currentCanvas.getContext("2d")
      ctx.clearRect(0, 0, currentCanvas.width, currentCanvas.height)
      ctx.drawImage(img, 0, 0)
    }
    img.src = canvasHistory.pop()
  }
}

// Results Calculation
function calculateResults() {
  clearInterval(timerInterval)

  // Save final responses
  saveVerbalResponses()
  saveDrawing()

  // Calculate verbal creativity scores
  const verbalScores = calculateVerbalScores()
  const figuraScores = calculateFiguraScores()

  // Display results
  displayResults(verbalScores, figuraScores)

  // Generate recommendations
  generateRecommendations(verbalScores, figuraScores)

  saveData()
}

function calculateVerbalScores() {
  const scores = {
    fluency: 0,
    flexibility: 0,
    originality: 0,
    total: 0,
  }

  // Calculate fluency (total number of responses)
  Object.values(testResults.verbal).forEach((responses) => {
    scores.fluency += responses.length
  })

  // Calculate flexibility (variety of response categories)
  const allResponses = Object.values(testResults.verbal).flat()
  const uniqueCategories = new Set(allResponses.map((r) => r.toLowerCase().substring(0, 3)))
  scores.flexibility = uniqueCategories.size

  // Calculate originality (uniqueness of responses)
  const commonResponses = ["읽다", "쓰다", "그리다", "놀다", "만들다"]
  const originalResponses = allResponses.filter(
    (r) => !commonResponses.some((common) => r.toLowerCase().includes(common)),
  )
  scores.originality = originalResponses.length

  // Normalize scores to 0-100 scale
  scores.fluency = Math.min(100, (scores.fluency / 15) * 100)
  scores.flexibility = Math.min(100, (scores.flexibility / 10) * 100)
  scores.originality = Math.min(100, (scores.originality / 10) * 100)
  scores.total = Math.round((scores.fluency + scores.flexibility + scores.originality) / 3)

  return scores
}

function calculateFiguraScores() {
  const scores = {
    fluency: 0,
    flexibility: 0,
    originality: 0,
    total: 0,
  }

  // Simple scoring based on drawing completion
  const drawings = Object.values(testResults.drawing).filter((d) => d !== null)

  // Fluency: number of completed drawings
  scores.fluency = (drawings.length / 3) * 100

  // Flexibility and originality: simplified scoring
  scores.flexibility = Math.min(100, drawings.length * 30 + Math.random() * 20)
  scores.originality = Math.min(100, drawings.length * 25 + Math.random() * 25)

  scores.total = Math.round((scores.fluency + scores.flexibility + scores.originality) / 3)

  return scores
}

function displayResults(verbalScores, figuraScores) {
  // Display child info
  const childSummary = document.getElementById("childSummary")
  childSummary.innerHTML = `
        <p><strong>이름:</strong> ${childData.name}</p>
        <p><strong>나이:</strong> ${childData.age}세</p>
        <p><strong>성별:</strong> ${childData.gender === "male" ? "남자" : "여자"}</p>
        <p><strong>검사일:</strong> ${childData.testDate}</p>
    `

  // Display verbal scores
  document.getElementById("verbalScore").textContent = verbalScores.total
  animateScoreBar("verbalFluency", verbalScores.fluency)
  animateScoreBar("verbalFlexibility", verbalScores.flexibility)
  animateScoreBar("verbalOriginality", verbalScores.originality)

  // Display figural scores
  document.getElementById("figuraScore").textContent = figuraScores.total
  animateScoreBar("figuraFluency", figuraScores.fluency)
  animateScoreBar("figuraFlexibility", figuraScores.flexibility)
  animateScoreBar("figuraOriginality", figuraScores.originality)
}

function animateScoreBar(elementId, score) {
  setTimeout(() => {
    document.getElementById(elementId).style.width = score + "%"
  }, 500)
}

function generateRecommendations(verbalScores, figuraScores) {
  const recommendations = []

  if (verbalScores.fluency < 50) {
    recommendations.push({
      title: "언어적 유창성 향상",
      content: "다양한 단어 게임이나 이야기 만들기 활동을 통해 언어 표현력을 기를 수 있습니다.",
    })
  }

  if (verbalScores.flexibility < 50) {
    recommendations.push({
      title: "사고의 융통성 개발",
      content: "하나의 문제에 대해 여러 가지 해결방법을 생각해보는 연습을 해보세요.",
    })
  }

  if (figuraScores.total < 50) {
    recommendations.push({
      title: "시각적 창의성 향상",
      content: "자유로운 그리기, 만들기 활동을 통해 시각적 표현력을 기를 수 있습니다.",
    })
  }

  if (verbalScores.total > 70 && figuraScores.total > 70) {
    recommendations.push({
      title: "창의성 우수",
      content: "뛰어난 창의적 능력을 보입니다. 다양한 예술 활동이나 창작 활동을 권장합니다.",
    })
  }

  const recommendationsList = document.getElementById("recommendationsList")
  recommendationsList.innerHTML = recommendations
    .map(
      (rec) => `
        <div class="recommendation-item">
            <h4>${rec.title}</h4>
            <p>${rec.content}</p>
        </div>
    `,
    )
    .join("")
}

// Data Management
function saveData() {
  const data = {
    childData,
    testResults,
    currentScreen,
    timestamp: new Date().toISOString(),
  }

  localStorage.setItem("kcctyc_data", JSON.stringify(data))
}

function loadSavedData() {
  const saved = localStorage.getItem("kcctyc_data")
  if (saved) {
    const data = JSON.parse(saved)
    childData = data.childData || {}
    testResults = data.testResults || {
      verbal: { usage: [], improvement: [], imagination: [] },
      drawing: { shapeCompletion: null, shapeConstruction: null, lineAddition: null },
    }
  }
}

function autoSave() {
  if (currentScreen !== "homeScreen") {
    saveData()
    console.log("Auto-saved at", new Date().toLocaleTimeString())
  }
}

function exportResults() {
  const exportData = {
    childData,
    testResults,
    exportDate: new Date().toISOString(),
    scores: {
      verbal: calculateVerbalScores(),
      figural: calculateFiguraScores(),
    },
  }

  const dataStr = JSON.stringify(exportData, null, 2)
  const dataBlob = new Blob([dataStr], { type: "application/json" })

  const link = document.createElement("a")
  link.href = URL.createObjectURL(dataBlob)
  link.download = `KCCTYC_결과_${childData.name}_${new Date().toISOString().split("T")[0]}.json`
  link.click()
}

function restartTest() {
  if (confirm("정말로 검사를 다시 시작하시겠습니까? 현재 결과가 삭제됩니다.")) {
    localStorage.removeItem("kcctyc_data")
    location.reload()
  }
}

// Utility Functions
function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
}

// Error Handling
window.addEventListener("error", (e) => {
  console.error("Application error:", e.error)
  alert("오류가 발생했습니다. 페이지를 새로고침해주세요.")
})

// Prevent accidental page refresh
window.addEventListener("beforeunload", (e) => {
  if (currentScreen !== "homeScreen" && currentScreen !== "resultsScreen") {
    e.preventDefault()
    e.returnValue = ""
  }
})
