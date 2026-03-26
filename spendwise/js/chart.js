/**
 * chart.js
 * ─────────────────────────────────────────────────────────
 * Wraps Chart.js to render Bar, Doughnut, and Line charts.
 * Equivalent to MPAndroidChart in the web context.
 */

'use strict';

let chartInstance    = null;
let currentChartType = 'bar';

/* ── Public API ────────────────────────────────────────── */

/**
 * Switch the active chart type and re-render.
 * Called from tab onclick handlers in index.html.
 * @param {string} type – 'bar' | 'doughnut' | 'line'
 * @param {HTMLElement} el – clicked tab element
 */
function switchChart(type, el) {
  document.querySelectorAll('.tabs .tab').forEach(t => {
    if (t.closest('.panel-header') === el.closest('.panel-header')) {
      t.classList.remove('active');
    }
  });
  el.classList.add('active');
  currentChartType = type;
  renderChart();
}

/**
 * Build / rebuild the chart for the current month.
 * Reads from the global `currentMonth` (set in app.js).
 */
function renderChart() {
  const data = dbGetMonth(currentMonth).filter(t => t.type === 'expense');
  const ctx  = document.getElementById('mainChart').getContext('2d');

  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  switch (currentChartType) {
    case 'bar':       chartInstance = buildBarChart(ctx, data);      break;
    case 'doughnut':  chartInstance = buildDoughnutChart(ctx, data);  break;
    case 'line':      chartInstance = buildLineChart(ctx);            break;
  }
}

/* ── Chart builders ────────────────────────────────────── */

function buildBarChart(ctx, data) {
  const cats = aggregateByCategory(data);
  const labels = Object.keys(cats);
  const values = Object.values(cats);

  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data:            values,
        backgroundColor: labels.map(l => CAT_COLORS[l] + '99'),
        borderColor:     labels.map(l => CAT_COLORS[l]),
        borderWidth:     1.5,
        borderRadius:    6,
      }],
    },
    options: baseChartOptions(false),
  });
}

function buildDoughnutChart(ctx, data) {
  const cats   = aggregateByCategory(data);
  const labels = Object.keys(cats);
  const values = Object.values(cats);

  return new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data:            values,
        backgroundColor: labels.map(l => CAT_COLORS[l] + 'cc'),
        borderColor:     '#12121a',
        borderWidth:     2,
      }],
    },
    options: {
      ...baseChartOptions(true),
      cutout: '65%',
    },
  });
}

function buildLineChart(ctx) {
  // Show last 7 calendar days
  const days      = [];
  const dayTotals = [];

  for (let i = 6; i >= 0; i--) {
    const d   = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    days.push(d.toLocaleDateString('en-IN', { weekday: 'short' }));
    dayTotals.push(
      db
        .filter(t => t.date === key && t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0)
    );
  }

  return new Chart(ctx, {
    type: 'line',
    data: {
      labels: days,
      datasets: [{
        data:              dayTotals,
        borderColor:       '#f0c060',
        backgroundColor:   'rgba(240,192,96,0.08)',
        tension:           0.4,
        fill:              true,
        pointBackgroundColor: '#f0c060',
        pointRadius:       4,
      }],
    },
    options: baseChartOptions(false),
  });
}

/* ── Helpers ───────────────────────────────────────────── */

function aggregateByCategory(data) {
  return data.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});
}

function baseChartOptions(isDonut) {
  return {
    responsive:          true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: isDonut,
        labels: {
          color:    '#6a6a8a',
          font:     { family: 'DM Mono', size: 11 },
          boxWidth: 12,
          padding:  14,
        },
      },
      tooltip: {
        backgroundColor: '#1a1a26',
        borderColor:     '#2a2a3d',
        borderWidth:     1,
        titleFont:       { family: 'Syne' },
        bodyFont:        { family: 'DM Mono', size: 12 },
        titleColor:      '#e8e8f0',
        bodyColor:       '#a0a0c0',
        callbacks: {
          label: ctx => {
            const val = ctx.parsed.y !== undefined ? ctx.parsed.y : ctx.parsed;
            return ` ₹${val.toLocaleString('en-IN')}`;
          },
        },
      },
    },
    scales: isDonut ? {} : {
      x: {
        ticks: { color: '#6a6a8a', font: { family: 'DM Mono', size: 10 } },
        grid:  { color: '#2a2a3d55' },
      },
      y: {
        ticks: {
          color:    '#6a6a8a',
          font:     { family: 'DM Mono', size: 10 },
          callback: v => '₹' + v.toLocaleString('en-IN'),
        },
        grid: { color: '#2a2a3d55' },
      },
    },
  };
}
