import { ModelInfo, ModelId, UserSettings, Project, Chat } from '../types';

export const MODELS: ModelInfo[] = [
  {
    id: 'va-3.7-sonnet',
    name: 'VA 3.7 Sonnet Ultra',
    badge: 'Ultra Reasoning (Free)',
    description: 'Supreme intelligence with unlimited Extended Thinking, hybrid reasoning, full application coding, and live artifacts. Completely free with zero bounds.',
    contextWindow: 'Unlimited 200K tokens',
    supportsThinking: true,
    category: 'flagship',
  },
  {
    id: 'va-3.5-sonnet',
    name: 'VA 3.5 Sonnet Pro',
    badge: 'Ultra Vision & Code (Free)',
    description: 'Premier speed and intelligence for full-stack engineering, interactive UI, vector graphics, and visual analysis. Completely free.',
    contextWindow: 'Unlimited 200K tokens',
    supportsThinking: false,
    category: 'flagship',
  },
  {
    id: 'va-3-opus',
    name: 'VA 3 Opus Deep',
    badge: 'Ultra Deep Research (Free)',
    description: 'Unbounded depth for complex multi-document synthesis, mathematical proofs, philosophical analysis, and master-level writing. Completely free.',
    contextWindow: 'Unlimited 200K tokens',
    supportsThinking: true,
    category: 'reasoning',
  },
  {
    id: 'va-3.5-haiku',
    name: 'VA 3.5 Haiku Flash',
    badge: 'Instant Ultra (Free)',
    description: 'Near-instantaneous responsiveness for rapid transformations, instant calculations, and live chat. Completely free.',
    contextWindow: 'Unlimited 200K tokens',
    supportsThinking: false,
    category: 'fast',
  },
];

export const DEFAULT_USER_SETTINGS: UserSettings = {
  userName: 'Vedansh Rawat',
  userEmail: 'vedanshrawat59@gmail.com',
  theme: 'light',
  customInstructions: 'Please give thoughtful, comprehensive answers with clean formatting and Claude-style artifacts when writing code or documents.',
  defaultModel: 'va-3.7-sonnet',
  enableThinkingDefault: true,
  autoOpenArtifacts: true,
  fontSize: 'md',
};

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-default-1',
    name: 'Web Engineering & UI',
    description: 'Design systems, TypeScript web applications, and interactive React/Tailwind components.',
    color: '#D97746',
    customInstructions: 'Focus on production-grade TypeScript, responsive Tailwind CSS layouts, and interactive artifacts with live previews.',
    files: [
      {
        id: 'file-1',
        name: 'design-tokens.json',
        size: 1420,
        content: `{\n  "colors": {\n    "brand": "#D97746",\n    "paper": "#FAF8F5",\n    "ink": "#1F1E1D"\n  },\n  "typography": {\n    "serif": "Lora",\n    "sans": "Plus Jakarta Sans"\n  }\n}`,
        addedAt: Date.now() - 86400000 * 2,
      },
    ],
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'proj-default-2',
    name: 'Data & Architecture',
    description: 'Distributed systems, database schemas, and algorithmic problem solving.',
    color: '#4B7B94',
    customInstructions: 'Provide architectural blueprints, performance trade-offs, and mermaid diagrams when answering.',
    files: [],
    createdAt: Date.now() - 86400000 * 5,
  },
];

export const SEED_CHAT: Chat = {
  id: 'seed-chat-welcome',
  title: 'Interactive Sales & Analytics Dashboard',
  model: 'va-3.7-sonnet',
  createdAt: Date.now() - 3600000 * 2,
  updatedAt: Date.now() - 3600000 * 2,
  isPinned: true,
  messages: [
    {
      id: 'seed-msg-1',
      role: 'user',
      content: 'Can you build a high-performance interactive dashboard for sales analytics with real-time KPI metrics, dark/light toggle, and chart filters? Make it an interactive artifact so I can preview it live.',
      timestamp: Date.now() - 3600000 * 2,
    },
    {
      id: 'seed-msg-2',
      role: 'assistant',
      model: 'va-3.7-sonnet',
      thought: `Thinking Process:
1. Understand the goal: Build a full-featured, self-contained interactive sales analytics dashboard artifact.
2. Requirements:
   - High visual aesthetic matching clean modern SaaS dashboards
   - Dynamic KPI cards (Revenue, MRR, Conversion Rate, Customer Acquisition Cost)
   - Interactive date filters (Last 7 Days, 30 Days, Year-to-Date)
   - Chart visualizations (Revenue trend line, Regional sales breakdown)
   - Interactive table with status badges and search filter
   - Self-contained HTML with embedded styles, modern icons, and reactive JavaScript
3. Architecture:
   - Use Tailwind CDN and Chart.js CDN for fluid visuals
   - Create safe, modular Vanilla JS state management for instant interactive responsiveness
4. Encapsulate in <antArtifact> tag of type "text/html" for instant live rendering in the preview panel.`,
      thoughtDurationSeconds: 8,
      content: `I've created an interactive sales and revenue analytics dashboard artifact for you. It includes live interactive filtering, interactive charts powered by Chart.js, KPI trend indicators, and a responsive transactions data table with search and filtering.

<antArtifact identifier="sales-analytics-dashboard" type="text/html" title="Interactive Sales Analytics Dashboard">
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sales Analytics Dashboard</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background-color: #0f172a; color: #f8fafc; }
    .card { background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 1rem; }
  </style>
</head>
<body class="p-6 min-h-screen">
  <div class="max-w-7xl mx-auto space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-800">
      <div>
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></span>
          <h1 class="text-2xl font-bold text-white tracking-tight">Enterprise Revenue Pulse</h1>
        </div>
        <p class="text-sm text-slate-400 mt-1">Live data telemetry & performance metrics</p>
      </div>
      <div class="flex items-center gap-2">
        <select id="timeRange" onchange="updateData()" class="bg-slate-800 border border-slate-700 text-sm text-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-amber-500">
          <option value="7d">Last 7 Days</option>
          <option value="30d" selected>Last 30 Days</option>
          <option value="90d">Last Quarter</option>
        </select>
        <button onclick="refreshData()" class="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-medium text-sm rounded-lg transition-colors flex items-center gap-1.5 shadow-lg shadow-amber-900/30">
          ↻ Refresh
        </button>
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="card p-5">
        <div class="text-xs uppercase font-semibold text-slate-400 tracking-wider">Total Gross Revenue</div>
        <div class="text-3xl font-bold text-white mt-2" id="kpi-revenue">$148,290</div>
        <div class="flex items-center text-xs text-emerald-400 font-medium mt-2">
          ↑ +18.4% <span class="text-slate-400 ml-1">vs previous period</span>
        </div>
      </div>

      <div class="card p-5">
        <div class="text-xs uppercase font-semibold text-slate-400 tracking-wider">Monthly Recurring (MRR)</div>
        <div class="text-3xl font-bold text-white mt-2" id="kpi-mrr">$42,850</div>
        <div class="flex items-center text-xs text-emerald-400 font-medium mt-2">
          ↑ +9.1% <span class="text-slate-400 ml-1">net new expansion</span>
        </div>
      </div>

      <div class="card p-5">
        <div class="text-xs uppercase font-semibold text-slate-400 tracking-wider">Avg Deal Size</div>
        <div class="text-3xl font-bold text-white mt-2" id="kpi-deal">$4,920</div>
        <div class="flex items-center text-xs text-emerald-400 font-medium mt-2">
          ↑ +4.2% <span class="text-slate-400 ml-1">higher tier adoptions</span>
        </div>
      </div>

      <div class="card p-5">
        <div class="text-xs uppercase font-semibold text-slate-400 tracking-wider">Active Customers</div>
        <div class="text-3xl font-bold text-white mt-2" id="kpi-cust">1,842</div>
        <div class="flex items-center text-xs text-emerald-400 font-medium mt-2">
          ↑ +124 <span class="text-slate-400 ml-1">new this month</span>
        </div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="card p-5 lg:col-span-2">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-semibold text-white">Revenue Growth Trajectory</h2>
          <span class="text-xs text-slate-400">Target: $160,000</span>
        </div>
        <div class="h-64">
          <canvas id="revenueChart"></canvas>
        </div>
      </div>

      <div class="card p-5">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-semibold text-white">Regional Share</h2>
          <span class="text-xs text-slate-400">Global</span>
        </div>
        <div class="h-64 flex items-center justify-center">
          <canvas id="categoryChart"></canvas>
        </div>
      </div>
    </div>

    <!-- Interactive Table -->
    <div class="card p-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h2 class="text-base font-semibold text-white">Recent High-Value Contracts</h2>
        <input type="text" id="tableSearch" onkeyup="filterTable()" placeholder="Search client or plan..." class="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-md px-3 py-1.5 outline-none focus:border-amber-500 w-full sm:w-64" />
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm" id="dealTable">
          <thead class="text-xs uppercase bg-slate-800/60 text-slate-400 border-b border-slate-700">
            <tr>
              <th class="py-3 px-4">Client</th>
              <th class="py-3 px-4">Plan</th>
              <th class="py-3 px-4">Amount</th>
              <th class="py-3 px-4">Status</th>
              <th class="py-3 px-4">Date</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800 text-slate-300" id="tableBody">
            <tr class="hover:bg-slate-800/40">
              <td class="py-3 px-4 font-medium text-white">Nexus Aerospace</td>
              <td class="py-3 px-4">Enterprise Plus</td>
              <td class="py-3 px-4 font-mono text-emerald-400">$32,000</td>
              <td class="py-3 px-4"><span class="px-2 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-400">Settled</span></td>
              <td class="py-3 px-4 text-xs text-slate-400">Today, 2:40 PM</td>
            </tr>
            <tr class="hover:bg-slate-800/40">
              <td class="py-3 px-4 font-medium text-white">Aura AI Labs</td>
              <td class="py-3 px-4">Scale Tier</td>
              <td class="py-3 px-4 font-mono text-emerald-400">$18,500</td>
              <td class="py-3 px-4"><span class="px-2 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-400">Settled</span></td>
              <td class="py-3 px-4 text-xs text-slate-400">Today, 11:15 AM</td>
            </tr>
            <tr class="hover:bg-slate-800/40">
              <td class="py-3 px-4 font-medium text-white">Vertex Global</td>
              <td class="py-3 px-4">Enterprise</td>
              <td class="py-3 px-4 font-mono text-amber-400">$24,000</td>
              <td class="py-3 px-4"><span class="px-2 py-0.5 rounded text-xs bg-amber-500/20 text-amber-400">Processing</span></td>
              <td class="py-3 px-4 text-xs text-slate-400">Yesterday</td>
            </tr>
            <tr class="hover:bg-slate-800/40">
              <td class="py-3 px-4 font-medium text-white">Starlight Bio</td>
              <td class="py-3 px-4">Team Pro</td>
              <td class="py-3 px-4 font-mono text-emerald-400">$8,400</td>
              <td class="py-3 px-4"><span class="px-2 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-400">Settled</span></td>
              <td class="py-3 px-4 text-xs text-slate-400">Nov 27</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <script>
    let revChart, catChart;

    function initCharts() {
      const ctxRev = document.getElementById('revenueChart').getContext('2d');
      revChart = new Chart(ctxRev, {
        type: 'line',
        data: {
          labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
          datasets: [{
            label: 'Actual Revenue ($k)',
            data: [42, 58, 65, 82, 95, 115, 132, 148],
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            fill: true,
            tension: 0.35,
            borderWidth: 2.5
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
            y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
          }
        }
      });

      const ctxCat = document.getElementById('categoryChart').getContext('2d');
      catChart = new Chart(ctxCat, {
        type: 'doughnut',
        data: {
          labels: ['North America', 'Europe', 'Asia Pacific', 'Latin America'],
          datasets: [{
            data: [48, 28, 16, 8],
            backgroundColor: ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { color: '#cbd5e1', font: { size: 11 } } }
          }
        }
      });
    }

    function updateData() {
      const range = document.getElementById('timeRange').value;
      if (range === '7d') {
        revChart.data.labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        revChart.data.datasets[0].data = [18, 24, 21, 29, 34, 38, 42];
        document.getElementById('kpi-revenue').innerText = '$42,300';
      } else if (range === '30d') {
        revChart.data.labels = ['W1', 'W2', 'W3', 'W4'];
        revChart.data.datasets[0].data = [35, 68, 102, 148];
        document.getElementById('kpi-revenue').innerText = '$148,290';
      } else {
        revChart.data.labels = ['Q1', 'Q2', 'Q3', 'Q4'];
        revChart.data.datasets[0].data = [240, 380, 490, 610];
        document.getElementById('kpi-revenue').innerText = '$610,000';
      }
      revChart.update();
    }

    function refreshData() {
      const btn = event.currentTarget;
      btn.innerText = 'Syncing...';
      setTimeout(() => {
        btn.innerText = '↻ Refresh';
        updateData();
      }, 400);
    }

    function filterTable() {
      const term = document.getElementById('tableSearch').value.toLowerCase();
      const rows = document.querySelectorAll('#tableBody tr');
      rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(term) ? '' : 'none';
      });
    }

    window.onload = initCharts;
  </script>
</body>
</html>
</antArtifact>

You can now click on the artifact card to inspect the full HTML code, preview the live responsive dashboard, or download it!`,
      timestamp: Date.now() - 3600000 * 2 + 10000,
    },
  ],
};
