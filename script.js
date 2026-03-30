let currentCurrency = 'usd'; 
let currencySymbol = '$';
let currentPage = 1;
let myChart = null;
let sliderInterval;
let scrollPos = 0;
const blockSize = 30; // Grid configuration
let columns;

// 1. INITIALIZATION (Run on Load)
document.addEventListener('DOMContentLoaded', () => {
    createGrid();
    getTrending();
    getTableData(1);
    
    // Pagination Button Listeners
    document.getElementById("nextPage").onclick = () => { 
        currentPage++; 
        updateUI(); 
    };

    document.getElementById("prevPage").onclick = () => { 
        if(currentPage > 1) { 
            currentPage--; 
            updateUI(); 
        } 
    };
});

// 2. CURRENCY CHANGER
document.getElementById("country").addEventListener("change", (e) => {
    currentCurrency = e.target.value;
    if(currentCurrency === 'inr') currencySymbol = '₹';
    else if(currentCurrency === 'usd') currencySymbol = '$';
    else if(currentCurrency === 'eur') currencySymbol = '€';
    else if(currentCurrency === 'gbp') currencySymbol = '£';

    getTrending();
    getTableData(currentPage);
});

// 3. FETCH TRENDING (Slider)
async function getTrending() {
    try {
        const res = await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currentCurrency}&order=market_cap_desc&per_page=10&page=1`);
        const data = await res.json();
        const container = document.querySelector("#topcryptocontaine");
        
        container.innerHTML = data.map(coin => {
            const price = coin.current_price ? coin.current_price.toLocaleString() : "0";
            const change = coin.price_change_percentage_24h ? coin.price_change_percentage_24h.toFixed(2) : "0.00";
            
            return `
                <div class="topbitcoin" onclick="showDetails('${coin.id}', '${coin.name}')">
                    <img src="${coin.image}" width="50">
                    <h3>${coin.name}</h3>
                    <p>${currencySymbol}${price}</p>
                    <p class="${coin.price_change_percentage_24h > 0 ? 'up' : 'down'}">${change}%</p>
                </div>`;
        }).join("");
        
        clearInterval(sliderInterval);
        scrollPos = 0;
        document.querySelector("#topcryptocontaine").style.transform = `translateX(0px)`;
        startSlider();
    } catch (e) { console.error("Slider fetch error:", e); }
}

// 4. SLIDER ANIMATION
function startSlider() {
    const slider = document.querySelector("#topcryptocontaine");
    const wrapper = document.querySelector("#slider-wrapper");
    const cardWidth = 270; 
    const move = () => {
        sliderInterval = setInterval(() => {
            scrollPos -= cardWidth;
            if (Math.abs(scrollPos) >= cardWidth * 7) scrollPos = 0;
            slider.style.transform = `translateX(${scrollPos}px)`;
        }, 3000);
    };
    move();
    wrapper.onmouseenter = () => clearInterval(sliderInterval);
    wrapper.onmouseleave = () => move();
}

// 5. TABLE DATA & PAGINATION
async function getTableData(page) {
    try {
        const res = await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currentCurrency}&order=market_cap_desc&per_page=10&page=${page}`);
        const data = await res.json();
        const tbody = document.querySelector("#crypto-table tbody");
        
        tbody.innerHTML = data.map(coin => {
            const price = coin.current_price ? coin.current_price.toLocaleString() : "0";
            const change = coin.price_change_percentage_24h ? coin.price_change_percentage_24h.toFixed(2) : "0.00";
            return `
                <tr onclick="showDetails('${coin.id}', '${coin.name}')" style="cursor:pointer">
                    <td><img src="${coin.image}" width="30"></td>
                    <td>${coin.name}</td>
                    <td>${currencySymbol}${price}</td>
                    <td class="${coin.price_change_percentage_24h > 0 ? 'up' : 'down'}">${change}%</td>
                </tr>`;
        }).join("");
    } catch (e) { console.error("Table fetch error:", e); }
}

function updateUI() {
    const pageDisplay = document.getElementById("pageNumber");
    if(pageDisplay) pageDisplay.innerText = `Page ${currentPage}`;
    getTableData(currentPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 6. GRAPH / DETAILS
async function showDetails(id, name) {
    document.getElementById("coinModal").style.display = "block";
    document.getElementById("modalTitle").innerText = `${name} - 7 Day Trend (${currencySymbol})`;
    try {
        const res = await fetch(`https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=${currentCurrency}&days=7`);
        const data = await res.json();
        const prices = data.prices.map(p => p[1]);
        const labels = data.prices.map(p => new Date(p[0]).toLocaleDateString());
        if (myChart) myChart.destroy();
        const ctx = document.getElementById('coinChart').getContext('2d');
        myChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: `Price (${currentCurrency.toUpperCase()})`,
                    data: prices,
                    borderColor: 'orange',
                    backgroundColor: 'rgba(255, 165, 0, 0.1)',
                    fill: true,
                    tension: 0.3
                }]
            }
        });
    } catch (e) { console.error("Chart error:", e); }
}
function closeModal() { document.getElementById("coinModal").style.display = "none"; }

// 7. PRO AI ASSISTANT (Gemini)
// --- Send Message Function (Azaad) ---
async function sendMessage() {
    const API_KEY = "YOUR_KEY";
    // ... baki sara code ...
    try {
        // ... fetch logic ...
    } catch (e) {
        // ... error logic ...
    }
} // <--- Ye bracket yahan khatam hona chahiye

// --- Toggle Chat Function (Azaad) ---
function toggleChat() {
    const chatBody = document.getElementById("chat-body");
    const chatIcon = document.getElementById("chat-icon");
    
    if (chatBody.style.display === "none" || chatBody.style.display === "") {
        chatBody.style.display = "flex";
        if(chatIcon) chatIcon.classList.replace("fa-chevron-up", "fa-chevron-down");
    } else {
        chatBody.style.display = "none";
        if(chatIcon) chatIcon.classList.replace("fa-chevron-down", "fa-chevron-up");
    }
}
// 8. GRID INTERACTION
// 1. In variables ko check karein ki ye function se BAHAR hon

// 2. Naya Fixed Function
function createGrid() {
    const container = document.getElementById('grid-container');
    if (!container) return;

    container.innerHTML = ""; 
    
    // Exact math for big screens
    columns = Math.ceil(window.innerWidth / blockSize);
    rows = Math.ceil(window.innerHeight / blockSize);
    
    const totalBlocks = columns * rows;

    for (let i = 0; i < totalBlocks; i++) {
        const block = document.createElement('div');
        block.className = 'grid-block';
        // JS se size enforce karna zaroori hai sync ke liye
        block.style.width = blockSize + "px";
        block.style.height = blockSize + "px";
        container.appendChild(block);
    }
}

// 3. Naya Sync Tracking
window.addEventListener('mousemove', (e) => {
    const blockSize = 30; // Aapke CSS se match karta hai
    
    // Browser kitne columns bana raha hai, wo calculate karo
    const numCols = Math.floor(window.innerWidth / blockSize);
    
    // Mouse ki current position
    const x = e.clientX;
    const y = e.clientY;

    // Correct column aur row find karne ka formula
    // Isse 'gap' ya 'distance' khatam ho jayegi
    const col = Math.floor(x / (window.innerWidth / numCols));
    const row = Math.floor(y / blockSize);
    
    const index = (row * numCols) + col;

    const blocks = document.getElementsByClassName('grid-block');
    
    if (blocks[index]) {
        blocks[index].classList.add('active');
        
        // Trail animation ke liye timeout
        setTimeout(() => {
            blocks[index].classList.remove('active');
        }, 300); 
    }
});

// 4. Smart Resize
window.addEventListener('resize', () => {
    clearTimeout(window.gridTimeout);
    window.gridTimeout = setTimeout(createGrid, 200);
});
// --- 9. SEARCH LOGIC (Smart Filtering) ---
document.getElementById("search-input").addEventListener("input", (e) => {
    const searchValue = e.target.value.toLowerCase();
    const rows = document.querySelectorAll("#crypto-table tbody tr");
    
    rows.forEach(row => {
        // Table ke second column (Name) mein search karega
        const coinName = row.querySelector("td:nth-child(2)").innerText.toLowerCase();
        
        if (coinName.includes(searchValue)) {
            row.style.display = ""; // Show
        } else {
            row.style.display = "none"; // Hide
        }
    });
});
// Add this so Enter key triggers the send
document.getElementById("user-msg").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        sendMessage();
    }
});
