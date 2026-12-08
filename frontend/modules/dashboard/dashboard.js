import { getSelectedCommunityId } from '../shared/community-state.js';
import { getCommunitySettings, isDashboardWidgetEnabled, isModuleEnabled } from '../shared/settings.js';

const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const collectionSets = {
  2026: {
    collected: [510, 570, 620, 590, 680, 710, 690, 745, 730, 780, 843, 0],
    outstanding: [130, 120, 110, 125, 105, 96, 118, 102, 98, 94, 184, 0],
  },
  2025: {
    collected: [420, 465, 490, 530, 555, 590, 610, 600, 645, 670, 690, 730],
    outstanding: [145, 138, 132, 125, 118, 110, 105, 115, 98, 92, 85, 78],
  },
};

function renderDuesChart(year = 2026) {
  const canvas = document.querySelector('#dues-chart');
  if (!canvas || !window.Chart) throw new Error('Chart.js is unavailable; the dashboard chart could not be initialized.');

  const existingChart = Chart.getChart(canvas);
  if (existingChart) existingChart.destroy();

  canvas.chartInstance = new Chart(canvas.getContext('2d'), {
    type: 'bar',
    data: {
      labels: monthLabels,
      datasets: [
        {
          label: 'Collected (₱ thousands)',
          data: collectionSets[year].collected,
          backgroundColor: '#2563EB',
          borderRadius: 4,
          borderSkipped: false,
          maxBarThickness: 18,
        },
        {
          label: 'Outstanding (₱ thousands)',
          data: collectionSets[year].outstanding,
          backgroundColor: '#16A085',
          borderRadius: 4,
          borderSkipped: false,
          maxBarThickness: 18,
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      animation: { duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 350 },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'bottom',
          align: 'start',
          labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 7, boxHeight: 7, padding: 18, color: '#64748B', font: { family: 'Inter', size: 10 } },
        },
        tooltip: { callbacks: { label: (context) => `${context.dataset.label}: ₱${context.parsed.y.toLocaleString()}k` } },
      },
      scales: {
        x: { grid: { display: false }, border: { display: false }, ticks: { color: '#8A98AB', font: { family: 'Inter', size: 10 } } },
        y: { beginAtZero: true, max: 1000, border: { display: false, dash: [3, 4] }, grid: { color: '#EDF1F6' }, ticks: { stepSize: 250, color: '#8A98AB', font: { family: 'Inter', size: 9 }, callback: (value) => `₱${value}k` } },
      },
    },
  });
}

function applyDashboardSettings() {
  const communityId = getSelectedCommunityId();
  const settings = getCommunitySettings(communityId);
  const role = settings.dashboardPreviewRole || 'Admin';

  document.querySelectorAll('[data-dashboard-widget]').forEach((widget) => {
    widget.hidden = !isDashboardWidgetEnabled(widget.dataset.dashboardWidget, role, settings);
  });
  document.querySelectorAll('[data-quick-action-module]').forEach((action) => {
    action.hidden = !isModuleEnabled(action.dataset.quickActionModule, communityId);
  });

  const roleLabel = document.querySelector('[data-dashboard-preview-role]');
  if (roleLabel) {
    roleLabel.textContent = `Dashboard preview · ${role}`;
    roleLabel.hidden = false;
  }
  const chartCanvas = document.querySelector('#dues-chart');
  const showCollections = isDashboardWidgetEnabled('collectionsSummary', role, settings);
  if (showCollections && chartCanvas && !Chart.getChart(chartCanvas)) renderDuesChart();
  if (!showCollections && chartCanvas) Chart.getChart(chartCanvas)?.destroy();
  return showCollections;
}

export function initModule() {
  applyDashboardSettings();
  document.querySelectorAll('[data-chart-year]').forEach((button) => {
    button.addEventListener('click', () => {
      const year = Number(button.dataset.chartYear);
      renderDuesChart(year);
      document.querySelector('[data-chart-year-label]').textContent = String(year);
    });
  });

  window.kkFilterCurrentModule = (query) => {
    const rows = [...document.querySelectorAll('.dashboard-activity tbody tr[data-activity-row]')];
    let visibleRows = 0;
    rows.forEach((row) => {
      const matches = row.textContent.toLocaleLowerCase().includes(query.toLocaleLowerCase());
      row.hidden = !matches;
      if (matches) visibleRows += 1;
    });
    const emptyRow = document.querySelector('[data-activity-empty]');
    if (emptyRow) emptyRow.hidden = visibleRows > 0;
  };
}

window.addEventListener('kksettingschange', applyDashboardSettings);
window.addEventListener('kkcommunitychange', applyDashboardSettings);
