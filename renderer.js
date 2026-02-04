const { ipcRenderer } = require('electron');
const https = require('https');

// UI Elements
const londonPriceEl = document.getElementById('london-price');
const londonChangeEl = document.getElementById('london-change');
const londonChartEl = document.getElementById('london-chart');
const priceStatusEl = document.getElementById('price-status');
const dayHighEl = document.getElementById('day-high');
const dayLowEl = document.getElementById('day-low');
const lastUpdateEl = document.getElementById('last-update');
const refreshBtn = document.getElementById('refresh-btn');
const closeBtn = document.getElementById('close-btn');
const miniBtn = document.getElementById('mini-btn');

// Mode Toggle Logic
let isMiniMode = false;

miniBtn.addEventListener('click', toggleMiniMode);

// Double click background to toggle
document.addEventListener('dblclick', (e) => {
    // Don't toggle if clicking buttons
    if (e.target.tagName === 'BUTTON' || e.target.closest('button')) return;
    toggleMiniMode();
});

function toggleMiniMode() {
  isMiniMode = !isMiniMode;
  
  if (isMiniMode) {
    document.body.classList.add('mini-mode');
    miniBtn.textContent = '□'; // Square for maximize
  } else {
    document.body.classList.remove('mini-mode');
    miniBtn.textContent = '_'; // Dash for minimize
  }
  
  ipcRenderer.send('set-mini-mode', isMiniMode);
}

// Constants
// Removed g_icbc from request as user requested
const API_URL = 'https://hq.sinajs.cn/list=hf_XAU'; 
const HISTORY_KEY = 'gold_history_v1';
const MAX_HISTORY_POINTS = 200; // Increased to 200

// State
let lastLondonPrice = 0;
let priceHistory = loadHistory();

// Helper: History Management
function loadHistory() {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveHistory() {
  try {
    if (priceHistory.length > MAX_HISTORY_POINTS) {
      priceHistory = priceHistory.slice(priceHistory.length - MAX_HISTORY_POINTS);
    }
    localStorage.setItem(HISTORY_KEY, JSON.stringify(priceHistory));
  } catch (e) {
    console.error('Save history failed', e);
  }
}

function addToHistory(price) {
  const now = Date.now();
  const last = priceHistory[priceHistory.length - 1];
  // Debounce logic: only skip if identical price within 1 min
  if (last && last.price === price && (now - last.time < 60000)) {
    return; 
  }
  priceHistory.push({ time: now, price: price });
  saveHistory();
  drawChart();
}

function drawChart() {
  if (priceHistory.length < 2) return;
  
  const width = 40;
  const height = 15;
  const prices = priceHistory.map(p => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  
  if (max === min) {
    londonChartEl.innerHTML = `<line x1="0" y1="${height/2}" x2="${width}" y2="${height/2}" stroke="#ffd700" stroke-width="1.5" />`;
    return;
  }

  const range = max - min;
  const points = prices.map((p, i) => {
    const x = (i / (prices.length - 1)) * width;
    const y = height - ((p - min) / range) * height;
    return `${x},${y}`;
  });

  londonChartEl.innerHTML = `<polyline points="${points.join(' ')}" fill="none" stroke="#ffd700" stroke-width="1.5" />`;
}

// Close App
closeBtn.addEventListener('click', () => {
  ipcRenderer.send('close-app');
});

// Manual Refresh
refreshBtn.addEventListener('click', () => {
  lastUpdateEl.textContent = '更新中...';
  lastUpdateEl.style.color = '#ccc';
  fetchData();
});

// Data Fetching
function fetchData() {
  const options = {
    headers: {
      'Referer': 'https://finance.sina.com.cn/',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
  };

  const req = https.get(API_URL, options, (res) => {
    let chunks = [];
    res.on('data', (chunk) => chunks.push(chunk));
    res.on('end', () => {
      try {
        const buffer = Buffer.concat(chunks);
        const decoder = new TextDecoder('gb18030');
        const text = decoder.decode(buffer);
        
        if (!text || text.trim() === '') {
          lastUpdateEl.textContent = '数据为空';
          lastUpdateEl.style.color = 'red';
          return;
        }

        parseData(text);
        
        const now = new Date();
        lastUpdateEl.textContent = `更新: ${now.toLocaleTimeString()}`;
        lastUpdateEl.style.color = '#ccc';
      } catch (err) {
        console.error('Decode/Parse error:', err);
        lastUpdateEl.textContent = '解析错误';
        lastUpdateEl.style.color = 'red';
      }
    });
  });

  req.on('error', (e) => {
    console.error('Request error:', e);
    lastUpdateEl.textContent = '网络错误';
    lastUpdateEl.style.color = 'red';
  });
}

function parseData(scriptText) {
  const lines = scriptText.split(';');

  lines.forEach(line => {
    if (line.includes('hf_XAU')) {
      updateLondonGold(line);
    }
  });
}

function updateLondonGold(line) {
  try {
    const match = line.match(/"([^"]+)"/);
    if (!match) return;
    const fields = match[1].split(',');
    
    // hf_XAU fields: 
    // 0=Price
    // 4=Day High (Verify field index)
    // 5=Day Low (Verify field index)
    // 7=PrevClose
    // Note: Sina futures field mapping can vary. 
    // Usually: 0=Price, ..., 6=Open, 4=High?, 5=Low?
    // Let's assume standard Sina Futures: 
    // 0=Price, 1=?, 2=?, 3=?, 4=High, 5=Low, 6=Open, 7=PrevClose
    
    const currentPrice = parseFloat(fields[0]);
    const dayHigh = parseFloat(fields[4]);
    const dayLow = parseFloat(fields[5]);
    const prevClose = parseFloat(fields[7]);

    if (!isNaN(currentPrice) && currentPrice > 0) {
      // 1. Determine Color
      let colorClass = '';
      if (lastLondonPrice > 0) {
        if (currentPrice > lastLondonPrice) colorClass = 'trend-up';
        else if (currentPrice < lastLondonPrice) colorClass = 'trend-down';
      } else {
        // Initial color based on change
         if (!isNaN(prevClose)) {
            if (currentPrice > prevClose) colorClass = 'trend-up';
            else if (currentPrice < prevClose) colorClass = 'trend-down';
         }
      }
      
      // Update element
      londonPriceEl.textContent = `$${currentPrice.toFixed(2)}`;
      londonPriceEl.className = 'price ' + colorClass;

      // 2. High/Low Status Label (Chinese)
      // Logic: If current >= dayHigh -> "高价位"
      //        If current <= dayLow -> "低价位"
      // Use epsilon
      priceStatusEl.textContent = '';
      priceStatusEl.className = 'price-status';

      if (!isNaN(dayHigh) && currentPrice >= dayHigh - 0.05) {
        priceStatusEl.textContent = '高价位';
        priceStatusEl.className = 'price-status status-high';
      } else if (!isNaN(dayLow) && currentPrice <= dayLow + 0.05) {
        priceStatusEl.textContent = '低价位';
        priceStatusEl.className = 'price-status status-low';
      }

      // 3. Update Range UI
      if (!isNaN(dayHigh)) dayHighEl.textContent = `$${dayHigh.toFixed(2)}`;
      if (!isNaN(dayLow)) dayLowEl.textContent = `$${dayLow.toFixed(2)}`;

      // Update Change Text
      if (!isNaN(prevClose) && prevClose > 0) {
        const change = currentPrice - prevClose;
        const percent = (change / prevClose) * 100;
        const sign = change >= 0 ? '+' : '';
        londonChangeEl.textContent = `${sign}${change.toFixed(2)} (${sign}${percent.toFixed(2)}%)`;
        londonChangeEl.className = 'change ' + (change >= 0 ? 'up' : 'down');
      }

      // Save state
      lastLondonPrice = currentPrice;
      addToHistory(currentPrice);
    }
  } catch (e) {
    console.error('Error parsing London Gold:', e);
  }
}

// Removed updateICBCGold function as requested

// Initial fetch
fetchData();

// Auto refresh every 3 seconds
setInterval(fetchData, 3000);
