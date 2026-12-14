const LAO_FONT = "'Noto Sans Lao', 'Phetsarath OT', 'Saysettha OT', sans-serif";

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getNowTimeStr() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function getOffsetDateStr(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const defaultEntries = [
  { id: 1, date: getTodayStr(), time: '08:15', name: 'ເຂົ້າຜັດໄກ່ + ໄຂ່ດາວ', calories: 580, type: 'food' },
  { id: 2, date: getTodayStr(), time: '17:30', name: 'ແລ່ນ 45 ນາທີ', calories: 480, type: 'workout' },
  { id: 3, date: getTodayStr(), time: '12:20', name: 'ເຂົ້າໜຽວ + ປີ້ງໄກ່', calories: 660, type: 'food' },
  { id: 4, date: getOffsetDateStr(-1), time: '18:00', name: 'ເວດເທຣນນິງ', calories: 720, type: 'workout' },
  { id: 5, date: getOffsetDateStr(-2), time: '16:45', name: 'ຂີ່ລົດຖີບ 1 ຊົ່ວໂມງ', calories: 650, type: 'workout' }
];

let entries = JSON.parse(localStorage.getItem('fitness_entries')) || defaultEntries;
// ຮັບປະກັນວ່າລາຍການເກົ່າມີ time ຄົບ
entries = entries.map(item => ({
  ...item,
  time: item.time || '09:00'
}));

let dailyGoal = parseInt(localStorage.getItem('fitness_goal')) || 2000;
let currentTheme = localStorage.getItem('fitness_theme') || 'dark';

let weeklyChartInstance = null;
let ratioChartInstance = null;

function applyTheme(theme) {
  currentTheme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);
  localStorage.setItem('fitness_theme', currentTheme);

  const iconEl = document.getElementById('themeIcon');
  const textEl = document.getElementById('themeText');
  if (currentTheme === 'light') {
    iconEl.textContent = '🌙';
    textEl.textContent = 'ໂໝດກາງຄືນ';
  } else {
    iconEl.textContent = '☀️';
    textEl.textContent = 'ໂໝດກາງເວັນ';
  }
}

function toggleTheme() {
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
  renderAll();
}

function saveData() {
  localStorage.setItem('fitness_entries', JSON.stringify(entries));
  localStorage.setItem('fitness_goal', dailyGoal.toString());
}

function openModal(type) {
  document.getElementById('entryType').value = type;
  document.getElementById('modalTitle').textContent =
    type === 'food' ? '🍽️ ບັນທຶກແຄລໍຣີອາຫານ (ຮັບເຂົ້າ)' : '🏃 ບັນທຶກການອອກກຳລັງກາຍ (ເຜົາຜານ)';
  document.getElementById('entryName').value = '';
  document.getElementById('entryCalories').value = '';
  document.getElementById('entryDate').value = getTodayStr();
  document.getElementById('entryTime').value = getNowTimeStr();
  document.getElementById('entryModal').classList.add('active');
}

function openGoalModal() {
  document.getElementById('goalInput').value = dailyGoal;
  document.getElementById('goalModal').classList.add('active');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

document.getElementById('entryForm').addEventListener('submit', function (e) {
  e.preventDefault();
  const newEntry = {
    id: Date.now(),
    type: document.getElementById('entryType').value,
    name: document.getElementById('entryName').value.trim(),
    calories: parseInt(document.getElementById('entryCalories').value),
    date: document.getElementById('entryDate').value,
    time: document.getElementById('entryTime').value || getNowTimeStr()
  };
  entries.unshift(newEntry);
  saveData();
  closeModal('entryModal');
  renderAll();
});

document.getElementById('goalForm').addEventListener('submit', function (e) {
  e.preventDefault();
  dailyGoal = parseInt(document.getElementById('goalInput').value) || 2000;
  saveData();
  closeModal('goalModal');
  renderAll();
});

function deleteEntry(id) {
  entries = entries.filter(item => item.id !== id);
  saveData();
  renderAll();
}

function renderAll() {
  const today = getTodayStr();
  const todayEntries = entries.filter(e => e.date === today);

  const intakeToday = todayEntries
    .filter(e => e.type === 'food')
    .reduce((sum, e) => sum + e.calories, 0);

  const burnedToday = todayEntries
    .filter(e => e.type === 'workout')
    .reduce((sum, e) => sum + e.calories, 0);

  const netCalories = intakeToday - burnedToday;

  document.getElementById('totalIntake').textContent = `${intakeToday.toLocaleString()} kcal`;
  document.getElementById('totalBurned').textContent = `${burnedToday.toLocaleString()} kcal`;
  document.getElementById('netCalories').textContent = `${netCalories >= 0 ? '+' : ''}${netCalories.toLocaleString()} kcal`;

  document.getElementById('goalIntakeText').textContent = `${intakeToday.toLocaleString()} kcal`;
  document.getElementById('dailyGoalText').textContent = `${dailyGoal.toLocaleString()} kcal`;

  const percent = Math.min(Math.round((intakeToday / dailyGoal) * 100), 100);
  const progressBar = document.getElementById('progressBar');
  progressBar.style.width = `${percent}%`;
  progressBar.style.background = intakeToday > dailyGoal
    ? 'linear-gradient(90deg, #ef4444, #f97316)'
    : 'linear-gradient(90deg, #10b981, #2dd4bf)';

  const remaining = dailyGoal - intakeToday;
  document.getElementById('goalStatusText').textContent = remaining >= 0
    ? `ບັນລຸແລ້ວ ${percent}% (ຍັງເຫຼືອ ${remaining.toLocaleString()} kcal ຈຶ່ງຮອດເປົ້າໝາຍ)`
    : `ເກີນເປົ້າໝາຍປະຈຳວັນແລ້ວ ${Math.abs(remaining).toLocaleString()} kcal`;

  const workouts = entries.filter(e => e.type === 'workout');
  const foods = entries.filter(e => e.type === 'food');

  if (workouts.length > 0) {
    const topW = workouts.reduce((max, cur) => cur.calories > max.calories ? cur : max, workouts[0]);
    document.getElementById('topWorkoutInsight').textContent = `${topW.name} (${topW.calories.toLocaleString()} kcal)`;
  } else {
    document.getElementById('topWorkoutInsight').textContent = 'ຍັງບໍ່ມີຂໍ້ມູນ';
  }

  if (foods.length > 0) {
    const topF = foods.reduce((max, cur) => cur.calories > max.calories ? cur : max, foods[0]);
    document.getElementById('topFoodInsight').textContent = `${topF.name} (${topF.calories.toLocaleString()} kcal)`;
  } else {
    document.getElementById('topFoodInsight').textContent = 'ຍັງບໍ່ມີຂໍ້ມູນ';
  }

  renderTable();
  renderCharts(intakeToday, burnedToday);
}

function renderTable() {
  const filter = document.getElementById('filterType').value;
  const tbody = document.getElementById('historyTableBody');
  tbody.innerHTML = '';

  const filtered = entries.filter(e => filter === 'all' || e.type === filter);

  filtered.forEach(item => {
    const tr = document.createElement('tr');
    const badgeClass = item.type === 'food' ? 'badge-food' : 'badge-workout';
    const badgeLabel = item.type === 'food' ? 'ຮັບເຂົ້າ' : 'ເຜົາຜານ';

    tr.innerHTML = `
      <td>
        <span>${item.date}</span>
        <span class="time-sub">🕒 ${item.time}</span>
      </td>
      <td>${item.name}</td>
      <td><strong>${item.calories.toLocaleString()} kcal</strong></td>
      <td><span class="badge ${badgeClass}">${badgeLabel}</span></td>
      <td><button class="btn-del" onclick="deleteEntry(${item.id})" title="ລຶບ">🗑️</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function renderCharts(intakeToday, burnedToday) {
  const isLight = currentTheme === 'light';
  const tickColor = isLight ? '#475569' : '#94a3b8';
  const legendColor = isLight ? '#1e293b' : '#f1f5f9';
  const tooltipBg = isLight ? '#ffffff' : '#0f172a';
  const tooltipText = isLight ? '#0f172a' : '#f8fafc';
  const tooltipBorder = isLight ? '#cbd5e1' : '#334155';

  // ເອົາລາຍການລ່າສຸດສູງສຸດ 6 ລາຍການ ເພື່ອໂຊຊື່ທີ່ພິມໃສ່ໃນກຣາຟແບບບໍ່ແອອັດ
  const chartItems = entries.slice(0, 6).reverse();
  const labels = chartItems.map(item => item.name);
  const values = chartItems.map(item => item.calories);
  const barColors = chartItems.map(item =>
    item.type === 'food'
      ? (isLight ? '#0d9488' : '#2dd4bf')
      : (isLight ? '#ea580c' : '#fb923c')
  );

  if (weeklyChartInstance) weeklyChartInstance.destroy();
  weeklyChartInstance = new Chart(document.getElementById('weeklyChart'), {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'ພະລັງງານ (kcal)',
        data: values,
        backgroundColor: barColors,
        borderRadius: 8,
        borderSkipped: false,
        maxBarThickness: 38
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          enabled: true,
          backgroundColor: tooltipBg,
          titleColor: tooltipText,
          bodyColor: tooltipText,
          borderColor: tooltipBorder,
          borderWidth: 1,
          padding: 10,
          titleFont: { family: LAO_FONT, size: 13, weight: 'bold' },
          bodyFont: { family: LAO_FONT, size: 12 },
          callbacks: {
            title: function (items) {
              const idx = items[0].dataIndex;
              return chartItems[idx]?.name || '';
            },
            label: function (ctx) {
              const item = chartItems[ctx.dataIndex];
              if (!item) return '';
              const typeText = item.type === 'food' ? 'ຮັບເຂົ້າ' : 'ເຜົາຜານ';
              return [
                `ພະລັງງານ: ${item.calories.toLocaleString()} kcal (${typeText})`,
                `ວັນທີ: ${item.date}  |  ເວລາ: ${item.time}`
              ];
            }
          }
        }
      },
      scales: {
        x: {
          display: true,
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: tickColor,
            maxRotation: 25,
            minRotation: 0,
            autoSkip: false,
            font: { family: LAO_FONT, size: 11 }
          }
        },
        y: {
          display: false,
          beginAtZero: true,
          grid: { display: false },
          border: { display: false }
        }
      }
    }
  });

  if (ratioChartInstance) ratioChartInstance.destroy();
  ratioChartInstance = new Chart(document.getElementById('ratioChart'), {
    type: 'doughnut',
    data: {
      labels: ['ຮັບເຂົ້າ', 'ເຜົາຜານ'],
      datasets: [{
        data: [intakeToday || 1, burnedToday || 0],
        backgroundColor: [
          isLight ? '#0d9488' : '#2dd4bf',
          isLight ? '#ea580c' : '#fb923c'
        ],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: legendColor,
            font: { family: LAO_FONT, size: 12 }
          }
        },
        tooltip: {
          backgroundColor: tooltipBg,
          titleColor: tooltipText,
          bodyColor: tooltipText,
          borderColor: tooltipBorder,
          borderWidth: 1,
          titleFont: { family: LAO_FONT, size: 12, weight: 'bold' },
          bodyFont: { family: LAO_FONT, size: 12 }
        }
      }
    }
  });
}

function exportCSV() {
  let csv = '\uFEFFວັນທີ,ເວລາ,ລາຍການ,ປະເພດ,ແຄລໍຣີ (kcal)\n';
  entries.forEach(e => {
    const typeText = e.type === 'food' ? 'ອາຫານ (ຮັບເຂົ້າ)' : 'ກິລາ (ເຜົາຜານ)';
    csv += `${e.date},${e.time},"${e.name}",${typeText},${e.calories}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fitness_calories_${getTodayStr()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

applyTheme(currentTheme);
renderAll();