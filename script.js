const GROQ_API_KEY = "api key here ";

let currentCurrency = 'usd'; 
let currencySymbol = '$';
let currentPage = 1;
let myChart = null;
let sliderInterval;
let scrollPos = 0;
const blockSize = 30; 
let columns = 0;
let rows = 0;

// 1. INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    createGrid();
    getTrending();
    getTableData(1);
    
    const nextPageBtn = document.getElementById("nextPage");
    if (nextPageBtn) {
        nextPageBtn.onclick = () => { 
            currentPage++; 
            updateUI(); 
        };
    }

    const prevPageBtn = document.getElementById("prevPage");
    if (prevPageBtn) {
        prevPageBtn.onclick = () => { 
            if (currentPage > 1) { 
                currentPage--; 
                updateUI(); 
            } 
        };
    }

    const userMsgInput = document.getElementById("user-msg");
    if (userMsgInput) {
        userMsgInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") {
                sendMessage();
            }
        });
    }
});

// 2. CURRENCY CHANGER
const countrySelect = document.getElementById("country");
if (countrySelect) {
    countrySelect.addEventListener("change", (e) => {
        currentCurrency = e.target.value;
        if (currentCurrency === 'inr') currencySymbol = '₹';
        else if (currentCurrency === 'usd') currencySymbol = '$';
        else if (currentCurrency === 'eur') currencySymbol = '€';
        else if (currentCurrency === 'gbp') currencySymbol = '£';

        getTrending();
        getTableData(currentPage);
    });
}

// 3. FETCH TRENDING (Slider)
async function getTrending() {
    try {
        const res = await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currentCurrency}&order=market_cap_desc&per_page=10&page=1`);
        const data = await res.json();
        const container = document.querySelector("#topcryptocontaine");
        if (!container) return;
        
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
        container.style.transform = `translateX(0px)`;
        startSlider();
    } catch (e) { console.error("Slider fetch error:", e); }
}

// 4. SLIDER ANIMATION
function startSlider() {
    const slider = document.querySelector("#topcryptocontaine");
    const wrapper = document.querySelector("#slider-wrapper");
    if (!slider || !wrapper) return;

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
        if (!tbody) return;
        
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
    if (pageDisplay) pageDisplay.innerText = `Page ${currentPage}`;
    getTableData(currentPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 6. GRAPH / DETAILS
async function showDetails(id, name) {
    const modal = document.getElementById("coinModal");
    if (modal) modal.style.display = "block";
    
    const title = document.getElementById("modalTitle");
    if (title) title.innerText = `${name} - 7 Day Trend (${currencySymbol})`;
    
    try {
        const res = await fetch(`https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=${currentCurrency}&days=7`);
        const data = await res.json();
        const prices = data.prices.map(p => p[1]);
        const labels = data.prices.map(p => new Date(p[0]).toLocaleDateString());
        if (myChart) myChart.destroy();
        
        const chartEl = document.getElementById('coinChart');
        if (chartEl) {
            const ctx = chartEl.getContext('2d');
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
        }
    } catch (e) { console.error("Chart error:", e); }
}

function closeModal() { 
    const modal = document.getElementById("coinModal");
    if (modal) modal.style.display = "none"; 
}

// 7. PRO AI ASSISTANT (Groq API Engine)
async function sendMessage() {
    const inputEl = document.getElementById("user-msg");
    const messagesContainer = document.getElementById("chat-messages");
    if (!inputEl || !messagesContainer) return;

    const userText = inputEl.value.trim();
    if (!userText) return;

    // Show User Message
    const userMsgDiv = document.createElement("div");
    userMsgDiv.className = "user-msg";
    userMsgDiv.innerText = userText;
    messagesContainer.appendChild(userMsgDiv);

    inputEl.value = "";
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Show Bot Loading State
    const botMsgDiv = document.createElement("div");
    botMsgDiv.className = "bot-msg";
    botMsgDiv.innerText = "Thinking...";
    messagesContainer.appendChild(botMsgDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    try {
        const url = "https://api.groq.com/openai/v1/chat/completions";
        
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${GROQ_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    {
                        role: "system",
                        content: "You are a concise, helpful Crypto Assistant integrated into a real-time crypto dashboard. Answer crypto market, price, or blockchain-related queries clearly."
                    },
                    {
                        role: "user",
                        content: userText
                    }
                ],
                temperature: 0.7
            })
        });

        const data = await response.json();

        if (data.error) {
            console.error("Groq API Error Detail:", data.error);
            botMsgDiv.innerText = `API Error: ${data.error.message}`;
        } else {
            const reply = data.choices?.[0]?.message?.content;
            botMsgDiv.innerText = reply || "No response received.";
        }
    } catch (error) {
        console.error("Fetch Error:", error);
        botMsgDiv.innerText = `Network Error: ${error.message}`;
    }

    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Toggle Chat Widget
function toggleChat() {
    const chatBody = document.getElementById("chat-body");
    const chatIcon = document.getElementById("chat-icon");
    if (!chatBody) return;

    if (chatBody.style.display === "none" || chatBody.style.display === "") {
        chatBody.style.display = "flex";
        if (chatIcon) {
            chatIcon.classList.remove("fa-chevron-up");
            chatIcon.classList.add("fa-chevron-down");
        }
    } else {
        chatBody.style.display = "none";
        if (chatIcon) {
            chatIcon.classList.remove("fa-chevron-down");
            chatIcon.classList.add("fa-chevron-up");
        }
    }
}

// 8. GRID INTERACTION
function createGrid() {
    const container = document.getElementById('grid-container');
    if (!container) return;

    container.innerHTML = ""; 
    columns = Math.ceil(window.innerWidth / blockSize);
    rows = Math.ceil(window.innerHeight / blockSize);
    const totalBlocks = columns * rows;

    for (let i = 0; i < totalBlocks; i++) {
        const block = document.createElement('div');
        block.className = 'grid-block';
        block.style.width = blockSize + "px";
        block.style.height = blockSize + "px";
        container.appendChild(block);
    }
}

window.addEventListener('mousemove', (e) => {
    const numCols = Math.floor(window.innerWidth / blockSize);
    const x = e.clientX;
    const y = e.clientY;

    const col = Math.floor(x / (window.innerWidth / numCols));
    const row = Math.floor(y / blockSize);
    const index = (row * numCols) + col;

    const blocks = document.getElementsByClassName('grid-block');
    if (blocks[index]) {
        blocks[index].classList.add('active');
        setTimeout(() => {
            blocks[index].classList.remove('active');
        }, 300); 
    }
});

window.addEventListener('resize', () => {
    clearTimeout(window.gridTimeout);
    window.gridTimeout = setTimeout(createGrid, 200);
});

// 9. SEARCH LOGIC
const searchInput = document.getElementById("search-input");
if (searchInput) {
    searchInput.addEventListener("input", (e) => {
        const searchValue = e.target.value.toLowerCase();
        const tableRows = document.querySelectorAll("#crypto-table tbody tr");
        
        tableRows.forEach(row => {
            const coinName = row.querySelector("td:nth-child(2)")?.innerText.toLowerCase() || "";
            if (coinName.includes(searchValue)) {
                row.style.display = ""; 
            } else {
                row.style.display = "none"; 
            }
        });
    });
}

// WINDOW BINDINGS (CRITICAL FOR HTML ONCLICK EVENTS)
window.closeModal = closeModal;
window.toggleChat = toggleChat;
window.sendMessage = sendMessage;
window.showDetails = showDetails;