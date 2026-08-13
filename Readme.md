# CryptoPulse — Real-Time Cryptocurrency Analytics & AI Assistant

A web-based financial analytics dashboard that processes live market data, renders historical performance charts, supports multi-currency conversion, and provides an integrated Large Language Model (LLM) assistant for market queries.

---

## Technical Overview

CryptoPulse delivers real-time market insights using asynchronous API queries, dynamic client-side filtering, and data visualization tools. It provides users with live pricing, volume analysis, dynamic currency updates, and interactive chart overlays without requiring full-page reloads.

### Core Capabilities

* **Live Market Streaming:** Fetches real-time price changes, 24-hour volume fluctuations, and market capitalization stats via the CoinGecko REST API.
* **Multi-Currency Conversion:** Dynamically re-calculates pricing tables and charts across USD ($), INR (₹), EUR (€), and GBP (£).
* **Interactive Charting:** Generates historical 7-day price movement trends using Chart.js inside asynchronous UI modal popups.
* **Generative AI Market Assistant:** Integrated conversational interface powered by the `llama-3.3-70b-versatile` model via the Groq Cloud API for contextual crypto information.
* **Client-Side Filtering & Pagination:** Implements real-time search indexing and page segmentation for efficient DOM updates and performance.
* **Custom Interactive FX:** Implements a non-blocking HTML5 Canvas/DOM grid background that tracks and responds to cursor coordinate tracking.

---

## Tech Stack

* **Frontend:** HTML5, CSS3 (Flexbox/Grid), JavaScript (ES6+ ES Modules)
* **Data & Visualization:** CoinGecko REST API, Chart.js Library
* **Artificial Intelligence:** Groq Cloud API (`llama-3.3-70b-versatile`)
* **Assets & Styling:** FontAwesome 6 (Vector Icons), Native CSS Variables

---

## Directory Structure
├── index.html        # Main Application UI Structure & Imports
├── style.css         # Custom Design System, Grid Overlays & Component Styles
└── script.js         # REST API Integration, Chart Rendering, AI Logic & Event Handling


## Getting Started

### Prerequisites

* A modern web browser (Chrome, Firefox, Edge, Safari).
* A valid **Groq API Key** for LLM assistant functionality.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/VanshSharma3/crypto-project-.git