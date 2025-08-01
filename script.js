// DOM Elements
const arrayContainer = document.getElementById('array-container');
const bubbleSortBtn = document.getElementById('bubblesort');
const quickSortBtn = document.getElementById('quicksort');
const mergeSortBtn = document.getElementById('mergesort');
const insertionSortBtn = document.getElementById('insertionsort');
const refreshBtn = document.getElementById('refresh');
const sizeSlider = document.getElementById('size');
const speedSlider = document.getElementById('speed');
const sizeValue = document.getElementById('size-value');
const speedValue = document.getElementById('speed-value');
const comparisonsEl = document.getElementById('comparisons');
const swapsEl = document.getElementById('swaps');
const timeEl = document.getElementById('time');
const recommendationEl = document.getElementById('recommendation');

// State variables
let array = [];
let size = parseInt(sizeSlider.value);
let speed = parseInt(speedSlider.value);
let isSorting = false;
let comparisons = 0;
let swaps = 0;
let startTime = 0;

// Color constants
const COLORS = {
    DEFAULT: '#6c5ce7',
    COMPARING: '#fdcb6e',
    SWAPPING: '#ff7675',
    SORTED: '#55efc4',
    PIVOT: '#a29bfe',
    LEFT_PARTITION: '#74b9ff',
    RIGHT_PARTITION: '#ffeaa7'
};

// Initialize the app
function init() {
    updateSizeValue();
    updateSpeedValue();
    generateNewArray();
    setupEventListeners();
}

// Set up event listeners
function setupEventListeners() {
    sizeSlider.addEventListener('input', () => {
        size = parseInt(sizeSlider.value);
        updateSizeValue();
        if (!isSorting) generateNewArray();
    });

    speedSlider.addEventListener('input', () => {
        speed = parseInt(speedSlider.value);
        updateSpeedValue();
    });

    refreshBtn.addEventListener('click', generateNewArray);
}

// Update displayed size value
function updateSizeValue() {
    sizeValue.textContent = size;
}

// Update displayed speed value
function updateSpeedValue() {
    speedValue.textContent = speed;
}

// Generate a new random array
function generateNewArray() {
    if (isSorting) return;
    
    resetMetrics();
    array = [];
    for (let i = 0; i < size; i++) {
        array.push(Math.floor(Math.random() * 100) + 5);
    }
    renderArray();
    analyzeArray();
}

// Render the array as bars
function renderArray() {
    arrayContainer.innerHTML = '';
    const containerWidth = arrayContainer.clientWidth;
    const maxBarHeight = arrayContainer.clientHeight - 30;
    const maxValue = Math.max(...array, 1);
    const barWidth = Math.min(30, (containerWidth / array.length) - 2);

    array.forEach((value, index) => {
        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.style.height = `${(value / maxValue) * maxBarHeight}px`;
        bar.style.width = `${barWidth}px`;
        bar.style.backgroundColor = COLORS.DEFAULT;
        
        const label = document.createElement('span');
        label.textContent = value;
        bar.appendChild(label);
        
        bar.setAttribute('data-index', index);
        arrayContainer.appendChild(bar);
    });
}

// Reset performance metrics
function resetMetrics() {
    comparisons = 0;
    swaps = 0;
    comparisonsEl.textContent = '0';
    swapsEl.textContent = '0';
    timeEl.textContent = '0';
}

// Update metrics display
function updateMetrics() {
    comparisonsEl.textContent = comparisons;
    swapsEl.textContent = swaps;
}

// Calculate sleep time based on speed
function getDelay() {
    return 101 - speed; // Invert speed (1-100) to delay (100-1ms)
}

// Sleep helper function
async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Analyze array to recommend best algorithm
function analyzeArray() {
    const length = array.length;
    let sortedness = 0;
    
    // Check how sorted the array already is
    for (let i = 0; i < length - 1; i++) {
        if (array[i] <= array[i + 1]) sortedness++;
    }
    
    const sortedPercentage = (sortedness / (length - 1)) * 100;
    
    if (length <= 10) {
        if (sortedPercentage > 80) {
            recommendationEl.textContent = 'Insertion';
        } else {
            recommendationEl.textContent = 'Bubble';
        }
    } else if (length <= 20) {
        if (sortedPercentage > 90) {
            recommendationEl.textContent = 'Insertion';
        } else {
            recommendationEl.textContent = 'Quick';
        }
    } else {
        recommendationEl.textContent = 'Merge';
    }
}

// Toggle sorting state
function setSortingState(sorting) {
    isSorting = sorting;
    bubbleSortBtn.disabled = sorting;
    quickSortBtn.disabled = sorting;
    mergeSortBtn.disabled = sorting;
    insertionSortBtn.disabled = sorting;
    sizeSlider.disabled = sorting;
    refreshBtn.disabled = sorting;
}

// Highlight bars being compared
async function highlightBars(index1, index2, color = COLORS.COMPARING) {
    const bars = document.querySelectorAll('.bar');
    if (index1 >= 0 && index1 < bars.length) {
        bars[index1].style.backgroundColor = color;
    }
    if (index2 >= 0 && index2 < bars.length) {
        bars[index2].style.backgroundColor = color;
    }
    await sleep(getDelay());
}

// Reset bar colors
async function resetBarColors() {
    const bars = document.querySelectorAll('.bar');
    bars.forEach(bar => {
        bar.style.backgroundColor = COLORS.DEFAULT;
    });
}

// Swap two bars in the visualization
async function swapBars(index1, index2) {
    comparisons++;
    updateMetrics();
    
    const bars = document.querySelectorAll('.bar');
    if (index1 === index2) return;
    
    // Highlight bars being swapped
    await highlightBars(index1, index2, COLORS.SWAPPING);
    
    // Swap values in array
    [array[index1], array[index2]] = [array[index2], array[index1]];
    swaps++;
    updateMetrics();
    
    // Update heights
    const maxBarHeight = arrayContainer.clientHeight - 30;
    const maxValue = Math.max(...array, 1);
    
    bars[index1].style.height = `${(array[index1] / maxValue) * maxBarHeight}px`;
    bars[index2].style.height = `${(array[index2] / maxValue) * maxBarHeight}px`;
    
    // Update labels
    bars[index1].querySelector('span').textContent = array[index1];
    bars[index2].querySelector('span').textContent = array[index2];
    
    await sleep(getDelay());
}

/* ===================== SORTING ALGORITHMS ===================== */

// Bubble Sort
async function bubbleSort() {
    if (isSorting) return;
    setSortingState(true);
    startTime = performance.now();
    
    const len = array.length;
    let swapped;
    
    for (let i = 0; i < len - 1; i++) {
        swapped = false;
        
        for (let j = 0; j < len - i - 1; j++) {
            await highlightBars(j, j + 1);
            
            if (array[j] > array[j + 1]) {
                await swapBars(j, j + 1);
                swapped = true;
            }
            
            await resetBarColors();
        }
        
        // Mark the sorted element
        const bars = document.querySelectorAll('.bar');
        bars[len - 1 - i].style.backgroundColor = COLORS.SORTED;
        
        if (!swapped) break;
    }
    
    // Mark all as sorted
    const bars = document.querySelectorAll('.bar');
    bars.forEach(bar => {
        bar.style.backgroundColor = COLORS.SORTED;
    });
    
    timeEl.textContent = Math.floor(performance.now() - startTime);
    setSortingState(false);
}

// Quick Sort
async function quickSort() {
    if (isSorting) return;
    setSortingState(true);
    startTime = performance.now();
    
    await quickSortHelper(0, array.length - 1);
    
    // Mark all as sorted
    const bars = document.querySelectorAll('.bar');
    for (let i = 0; i < bars.length; i++) {
        bars[i].style.backgroundColor = COLORS.SORTED;
        await sleep(getDelay() / 2);
    }
    
    timeEl.textContent = Math.floor(performance.now() - startTime);
    setSortingState(false);
}

async function quickSortHelper(low, high) {
    if (low < high) {
        const pivotIndex = await partition(low, high);
        await Promise.all([
            quickSortHelper(low, pivotIndex - 1),
            quickSortHelper(pivotIndex + 1, high)
        ]);
    } else if (low === high) {
        const bars = document.querySelectorAll('.bar');
        bars[low].style.backgroundColor = COLORS.SORTED;
    }
}

async function partition(low, high) {
    const bars = document.querySelectorAll('.bar');
    const pivotValue = array[high];
    bars[high].style.backgroundColor = COLORS.PIVOT;
    
    let pivotIndex = low;
    
    for (let i = low; i < high; i++) {
        await highlightBars(i, high);
        
        if (array[i] < pivotValue) {
            await swapBars(i, pivotIndex);
            pivotIndex++;
        }
        
        await resetBarColors();
        bars[high].style.backgroundColor = COLORS.PIVOT;
    }
    
    await swapBars(pivotIndex, high);
    
    // Reset colors
    await resetBarColors();
    
    // Mark pivot as sorted
    bars[pivotIndex].style.backgroundColor = COLORS.SORTED;
    
    return pivotIndex;
}

// Merge Sort
async function mergeSort() {
    if (isSorting) return;
    setSortingState(true);
    startTime = performance.now();
    
    await mergeSortHelper(0, array.length - 1);
    
    // Mark all as sorted
    const bars = document.querySelectorAll('.bar');
    for (let i = 0; i < bars.length; i++) {
        bars[i].style.backgroundColor = COLORS.SORTED;
        await sleep(getDelay() / 2);
    }
    
    timeEl.textContent = Math.floor(performance.now() - startTime);
    setSortingState(false);
}

async function mergeSortHelper(left, right) {
    if (left < right) {
        const mid = Math.floor((left + right) / 2);
        
        await mergeSortHelper(left, mid);
        await mergeSortHelper(mid + 1, right);
        await merge(left, mid, right);
    }
}

async function merge(left, mid, right) {
    const bars = document.querySelectorAll('.bar');
    const leftArray = array.slice(left, mid + 1);
    const rightArray = array.slice(mid + 1, right + 1);
    
    let i = 0, j = 0, k = left;
    
    // Color the left and right partitions
    for (let x = left; x <= mid; x++) {
        bars[x].style.backgroundColor = COLORS.LEFT_PARTITION;
    }
    for (let x = mid + 1; x <= right; x++) {
        bars[x].style.backgroundColor = COLORS.RIGHT_PARTITION;
    }
    await sleep(getDelay());
    
    while (i < leftArray.length && j < rightArray.length) {
        await highlightBars(left + i, mid + 1 + j);
        
        if (leftArray[i] <= rightArray[j]) {
            array[k] = leftArray[i];
            i++;
        } else {
            array[k] = rightArray[j];
            j++;
        }
        
        updateBar(k);
        bars[k].style.backgroundColor = COLORS.SORTED;
        k++;
        comparisons++;
        updateMetrics();
        
        await sleep(getDelay());
    }
    
    while (i < leftArray.length) {
        array[k] = leftArray[i];
        updateBar(k);
        bars[k].style.backgroundColor = COLORS.SORTED;
        i++;
        k++;
        await sleep(getDelay());
    }
    
    while (j < rightArray.length) {
        array[k] = rightArray[j];
        updateBar(k);
        bars[k].style.backgroundColor = COLORS.SORTED;
        j++;
        k++;
        await sleep(getDelay());
    }
}

function updateBar(index) {
    const bars = document.querySelectorAll('.bar');
    const maxBarHeight = arrayContainer.clientHeight - 30;
    const maxValue = Math.max(...array, 1);
    
    bars[index].style.height = `${(array[index] / maxValue) * maxBarHeight}px`;
    bars[index].querySelector('span').textContent = array[index];
}

// Insertion Sort
async function insertionSort() {
    if (isSorting) return;
    setSortingState(true);
    startTime = performance.now();
    
    const bars = document.querySelectorAll('.bar');
    
    for (let i = 1; i < array.length; i++) {
        let j = i - 1;
        const key = array[i];
        bars[i].style.backgroundColor = COLORS.COMPARING;
        
        while (j >= 0 && array[j] > key) {
            await highlightBars(j, j + 1);
            
            array[j + 1] = array[j];
            updateBar(j + 1);
            bars[j + 1].style.backgroundColor = COLORS.SWAPPING;
            
            j--;
            comparisons++;
            updateMetrics();
            
            await sleep(getDelay());
        }
        
        array[j + 1] = key;
        updateBar(j + 1);
        bars[j + 1].style.backgroundColor = COLORS.SORTED;
        
        await resetBarColors();
        
        // Mark sorted portion
        for (let k = 0; k <= i; k++) {
            bars[k].style.backgroundColor = COLORS.SORTED;
        }
    }
    
    timeEl.textContent = Math.floor(performance.now() - startTime);
    setSortingState(false);
}

// Initialize the application
document.addEventListener('DOMContentLoaded', init);

// Tab functionality for algorithm info
document.querySelectorAll('.tab-btn').forEach(button => {
    button.addEventListener('click', () => {
        const tabId = button.getAttribute('data-tab');
        
        // Remove active class from all buttons and content
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        // Add active class to clicked button and corresponding content
        button.classList.add('active');
        document.getElementById(tabId).classList.add('active');
    });
});