let array = [];
let operationCount = 0;
let startTime;
let chart;
let animationFrame;
let theoreticalValue;
let isSorting = false;
let animationChart; // For animated complexity graph

const canvas = document.getElementById('arrayCanvas');
const ctx = canvas.getContext('2d');
const barWidth = 15;
const delayTime = 50;

// Initialize actual operations vs. theoretical complexity chart
const complexityCtx = document.getElementById('complexityChart').getContext('2d');
chart = new Chart(complexityCtx, {
  type: 'line',
  data: {
    labels: [],
    datasets: [
      {
        label: 'Actual Operations',
        data: [],
        borderColor: '#4CAF50',
        fill: false,
        tension: 0.1,
        borderWidth: 2,
      },
      {
        label: 'Theoretical Complexity',
        data: [],
        borderColor: '#ff6384',
        borderDash: [5, 5],
        fill: false,
        tension: 0.1,
        borderWidth: 2,
      },
    ],
  },
  options: {
    responsive: true,
    scales: {
      x: { title: { display: true, text: 'Steps' }, ticks: { color: '#333' } },
      y: { title: { display: true, text: 'Operations' }, ticks: { color: '#333' } },
    },
  },
});

// Initialize animated complexity chart
const complexityAnimationCtx = document.getElementById('complexityAnimationChart').getContext('2d');
function updateComplexityAnimationChart() {
  const algorithm = document.getElementById('algorithmSelect').value;
  const n = array.length || 5; // default value if array is empty
  let dataPoints = [];
  let labels = [];
  // Generate data points for x = 1 to n
  for (let x = 1; x <= n; x++) {
    labels.push(x.toString());
    if (
      algorithm === 'bubbleSort' ||
      algorithm === 'selectionSort' ||
      algorithm === 'insertionSort'
    ) {
      dataPoints.push(x * x);
    } else {
      dataPoints.push(x * Math.log2(x));
    }
  }
  if (animationChart) {
    animationChart.data.labels = labels;
    animationChart.data.datasets[0].data = dataPoints;
    animationChart.options.animation.duration = 2000;
    animationChart.update();
  } else {
    animationChart = new Chart(complexityAnimationCtx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Theoretical Complexity Curve',
            data: dataPoints,
            borderColor: '#FF5733',
            backgroundColor: 'rgba(255, 87, 51, 0.1)',
            fill: true,
            tension: 0.4,
            borderWidth: 3,
          },
        ],
      },
      options: {
        responsive: true,
        animation: {
          duration: 2000,
          easing: 'easeOutQuart',
        },
        scales: {
          x: {
            title: { display: true, text: 'Input Size (n)' },
            ticks: { color: '#333' },
          },
          y: {
            title: { display: true, text: 'Operations Count' },
            ticks: { color: '#333' },
          },
        },
      },
    });
  }
}


document.getElementById('algorithmSelect').addEventListener('change', function () {
  const algo = this.value;

  const complexities = {
    bubbleSort: {
      best: 'O(n)',
      avg: 'O(n²)',
      worst: 'O(n²)',
    },
    selectionSort: {
      best: 'O(n²)',
      avg: 'O(n²)',
      worst: 'O(n²)',
    },
    insertionSort: {
      best: 'O(n)',
      avg: 'O(n²)',
      worst: 'O(n²)',
    },
    mergeSort: {
      best: 'O(n log n)',
      avg: 'O(n log n)',
      worst: 'O(n log n)',
    },
    quickSort: {
      best: 'O(n log n)',
      avg: 'O(n log n)',
      worst: 'O(n²)',
    },
    heapSort: {
      best: 'O(n log n)',
      avg: 'O(n log n)',
      worst: 'O(n log n)',
    },
  };

  if (complexities[algo]) {
    const { best, avg, worst } = complexities[algo];
    document.getElementById('bestCase').textContent = best;
    document.getElementById('avgCase').textContent = avg;
    document.getElementById('worstCase').textContent = worst;
  }

  updateComplexityAnimationChart(); // still call the chart updater
});



function drawArray(arr, highlightIndex = -1) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const maxVal = Math.max(...arr);
  arr.forEach((val, index) => {
    const x = index * (barWidth + 2);
    const height = (val / maxVal) * canvas.height;
    const y = canvas.height - height;
    // Use a bold blue for regular bars and a striking accent when highlighted
    ctx.fillStyle = index === highlightIndex ? '#ff6384' : '#007BFF';
    ctx.fillRect(x, y, barWidth, height);
  });
}

function updateChart() {
  const step = chart.data.labels.length;
  chart.data.labels.push(step);
  chart.data.datasets[0].data.push(operationCount);
  chart.data.datasets[1].data.push(theoreticalValue);
  chart.update();
}

function generateArray() {
  if (isSorting) return;
  const input = document.getElementById('arrayInput').value;
  array = input
    .split(',')
    .map((n) => parseInt(n.trim()))
    .filter((n) => !isNaN(n));
  resetVisualization();
  drawArray(array);
  updateComplexityAnimationChart();
}
//Random array
function generateRandomArray(size = 20, min = 10, max = 100) {
  if (isSorting) return;
  array = Array.from({ length: size }, () =>
    Math.floor(Math.random() * (max - min + 1)) + min
  );
  document.getElementById('arrayInput').value = array.join(',');
  resetVisualization();
  drawArray(array);
  updateComplexityAnimationChart();
}


function resetVisualization() {
  operationCount = 0;
  chart.data.labels = [];
  chart.data.datasets.forEach((dataset) => (dataset.data = []));
  chart.update();
  document.getElementById('executionTime').textContent = 'Execution Time: 0ms';
  document.getElementById('operationCount').textContent = 'Operations: 0';
}

async function startSorting() {
  if (isSorting) return;
  isSorting = true;
  resetVisualization();
  const algorithm = document.getElementById('algorithmSelect').value;
  const arr = [...array];
  const n = arr.length;

  switch (algorithm) {
    case 'bubbleSort':
    case 'selectionSort':
    case 'insertionSort':
      theoreticalValue = n * n;
      break;
    case 'mergeSort':
    case 'quickSort':
    case 'heapSort':
      theoreticalValue = n * Math.log2(n);
      break;
  }

  startTime = performance.now();
  updateStats();

  try {
    switch (algorithm) {
      case 'bubbleSort':
        await bubbleSort(arr);
        break;
      case 'selectionSort':
        await selectionSort(arr);
        break;
      case 'insertionSort':
        await insertionSort(arr);
        break;
      case 'mergeSort':
        await mergeSort(arr);
        break;
      case 'quickSort':
        await quickSort(arr, 0, arr.length - 1);
        break;
      case 'heapSort':
        await heapSort(arr);
        break;
    }
  } catch (error) {
    console.error(error);
  }

  isSorting = false;
  cancelAnimationFrame(animationFrame);
  document.getElementById('executionTime').textContent = `Execution Time: ${(
    performance.now() - startTime
  ).toFixed(2)}ms`;
}

function updateStats() {
  document.getElementById('operationCount').textContent = `Operations: ${operationCount}`;
  document.getElementById('executionTime').textContent = `Execution Time: ${(
    performance.now() - startTime
  ).toFixed(2)}ms`;
  animationFrame = requestAnimationFrame(updateStats);
}

async function delay(ms = delayTime) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Sorting Algorithms
async function bubbleSort(arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      operationCount++;
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        drawArray(arr, j);
        updateChart();
        await delay();
      }
    }
  }
}

async function selectionSort(arr) {
  for (let i = 0; i < arr.length; i++) {
    let min = i;
    for (let j = i + 1; j < arr.length; j++) {
      operationCount++;
      if (arr[j] < arr[min]) min = j;
      updateChart();
      await delay();
    }
    [arr[i], arr[min]] = [arr[min], arr[i]];
    drawArray(arr, i);
    await delay();
  }
}

async function insertionSort(arr) {
  for (let i = 1; i < arr.length; i++) {
    let key = arr[i],
      j = i - 1;
    while (j >= 0 && arr[j] > key) {
      operationCount++;
      arr[j + 1] = arr[j];
      j--;
      drawArray(arr, j);
      updateChart();
      await delay();
    }
    arr[j + 1] = key;
    drawArray(arr, i);
    await delay();
  }
}

async function mergeSort(arr) {
  await performMergeSort(arr, 0, arr.length - 1);
}

async function performMergeSort(arr, l, r) {
  if (l < r) {
    const m = Math.floor((l + r) / 2);
    await performMergeSort(arr, l, m);
    await performMergeSort(arr, m + 1, r);
    await merge(arr, l, m, r);
  }
}

async function merge(arr, l, m, r) {
  const left = arr.slice(l, m + 1);
  const right = arr.slice(m + 1, r + 1);
  let i = 0,
    j = 0,
    k = l;

  while (i < left.length && j < right.length) {
    operationCount++;
    if (left[i] <= right[j]) {
      arr[k++] = left[i++];
    } else {
      arr[k++] = right[j++];
    }
    drawArray(arr, k);
    updateChart();
    await delay();
  }

  while (i < left.length) {
    arr[k++] = left[i++];
    drawArray(arr, k);
    updateChart();
    await delay();
  }

  while (j < right.length) {
    arr[k++] = right[j++];
    drawArray(arr, k);
    updateChart();
    await delay();
  }
}

async function quickSort(arr, low, high) {
  if (low < high) {
    const pi = await partition(arr, low, high);
    await quickSort(arr, low, pi - 1);
    await quickSort(arr, pi + 1, high);
  }
}

async function partition(arr, low, high) {
  let pivot = arr[high];
  let i = low - 1;

  for (let j = low; j < high; j++) {
    operationCount++;
    if (arr[j] < pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      drawArray(arr, j);
      updateChart();
      await delay();
    }
  }

  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}

async function heapSort(arr) {
  const n = arr.length;

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    await heapify(arr, n, i);
  }

  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    operationCount++;
    drawArray(arr, i);
    updateChart();
    await delay();
    await heapify(arr, i, 0);
  }
}

async function heapify(arr, n, i) {
  let largest = i;
  const l = 2 * i + 1;
  const r = 2 * i + 2;

  if (l < n && arr[l] > arr[largest]) largest = l;
  if (r < n && arr[r] > arr[largest]) largest = r;

  if (largest !== i) {
    [arr[i], arr[largest]] = [arr[largest], arr[i]];
    operationCount++;
    drawArray(arr, i);
    updateChart();
    await delay();
    await heapify(arr, n, largest);
  }
}
window.addEventListener('DOMContentLoaded', () => {
  const title = document.getElementById('animatedTitle');
  const text = title.textContent;
  title.textContent = ''; // Clear existing text

  [...text].forEach((char, index) => {
    const span = document.createElement('span');
    span.textContent = char === ' ' ? '\u00A0' : char; // handle spaces
    span.classList.add('letter');
    span.style.animationDelay = `${index * 0.05}s`;
    title.appendChild(span);
  });
});


// Initialize complexity info on load
//document.getElementById('complexityInfo').textContent = 'Algorithm Complexity: O(n²)';
document.getElementById('algorithmSelect').dispatchEvent(new Event('change'));
// window.addEventListener('DOMContentLoaded', () => {
//   document.getElementById('algorithmSelect').dispatchEvent(new Event('change'));
// });

