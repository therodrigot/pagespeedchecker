document.addEventListener('DOMContentLoaded', () => {

    // UI Elements
    const btnAddUrl = document.getElementById('btn-add-url');
    const addUrlForm = document.getElementById('add-url-form');
    const formNewUrl = document.getElementById('form-new-url');
    const urlsTbody = document.getElementById('urls-tbody');

    const chartModal = document.getElementById('chart-modal');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const modalUrlTitle = document.getElementById('modal-url-title');
    const btnToggles = document.querySelectorAll('.btn-toggle');
    const ctx = document.getElementById('historyChart').getContext('2d');

    let currentChart = null;
    let currentUrlId = null;
    let currentStrategy = 'desktop';

    // Toggle Add URL Form
    btnAddUrl.addEventListener('click', () => {
        const isHidden = addUrlForm.classList.contains('hidden');
        if (isHidden) {
            addUrlForm.classList.remove('hidden');
            setTimeout(() => addUrlForm.classList.remove('opacity-0'), 10);
            btnAddUrl.textContent = '- Cancelar';
            btnAddUrl.className = 'inline-block px-6 py-3 rounded-lg font-semibold text-sm cursor-pointer transition-all duration-200 border border-white/10 bg-transparent text-white';
        } else {
            addUrlForm.classList.add('opacity-0');
            setTimeout(() => addUrlForm.classList.add('hidden'), 300);
            btnAddUrl.textContent = '+ Adicionar URL';
            btnAddUrl.className = 'inline-block px-6 py-3 rounded-lg font-semibold text-sm cursor-pointer transition-all duration-200 border-none bg-blue-500 text-white shadow-[0_4px_14px_0_rgba(59,130,246,0.39)] hover:bg-blue-600 hover:-translate-y-0.5';
        }
    });

    // Chart Modal Close
    btnCloseModal.addEventListener('click', () => closeModal());
    chartModal.addEventListener('click', (e) => {
        if (e.target === chartModal) closeModal();
    });

    function closeModal() {
        chartModal.classList.remove('active');
    }

    // Load URLs
    async function loadUrls() {
        try {
            const res = await fetch('api/urls.php');
            const urls = await res.json();
            renderTable(urls);
        } catch (err) {
            console.error(err);
            urlsTbody.innerHTML = '<tr><td colspan="8" class="text-center p-4">Failed to load data.</td></tr>';
        }
    }

    // Function to render score
    function renderScore(score) {
        if (score === null || score === undefined) return '<span class="inline-block px-2.5 py-1 rounded-full font-semibold text-[0.85rem] text-slate-400 bg-slate-400/10">-</span>';
        let styleClass = 'text-red-500 bg-red-500/10';
        if (score >= 90) styleClass = 'text-emerald-500 bg-emerald-500/10';
        else if (score >= 50) styleClass = 'text-amber-500 bg-amber-500/10';
        return `<span class="inline-block px-2.5 py-1 rounded-full font-semibold text-[0.85rem] ${styleClass}">${Math.round(score)}</span>`;
    }

    // Render Table
    function renderTable(urls) {
        if (urls.length === 0) {
            urlsTbody.innerHTML = '<tr><td colspan="8" class="text-center p-4">No URLs tracked yet.</td></tr>';
            return;
        }

        urlsTbody.innerHTML = urls.map(u => {
            // Priority to desktop, fallback mobile
            const latest = u.latest_desktop || u.latest_mobile || {};

            return `
                <tr class="transition-colors duration-200 border-b border-white/10 last:border-0 hover:bg-white/5">
                    <td class="p-4" style="white-space: nowrap;  text-overflow: ellipsis;" title="${u.url}">${u.url}</td>
                    <td class="p-4 capitalize">${u.frequency}</td>
                    <td class="p-4">${renderScore(latest.performance_score)}</td>
                    <td class="p-4">${renderScore(latest.accessibility_score)}</td>
                    <td class="p-4">${renderScore(latest.best_practices_score)}</td>
                    <td class="p-4">${renderScore(latest.seo_score)}</td>
                    <td class="p-4">${u.last_checked ? new Date(u.last_checked).toLocaleDateString() : 'Never'}</td>
                    <td class="p-4">
                        <div class="flex items-center gap-2">
                            <button class="px-3 py-1.5 bg-blue-500/10 text-blue-400 font-medium text-xs rounded-md border border-blue-500/20 hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all duration-300 shadow-sm flex items-center gap-1.5 cursor-pointer" onclick="checkUrlNow(event, ${u.id})" title="Check Now"><span>🔄</span> Checar agora</button>
                            <button class="px-3 py-1.5 bg-indigo-500/10 text-indigo-400 font-medium text-xs rounded-md border border-indigo-500/20 hover:bg-indigo-500 hover:text-white hover:border-indigo-500 transition-all duration-300 shadow-sm flex items-center gap-1.5 cursor-pointer" onclick="viewHistory(${u.id}, '${u.url}')" title="View History"><span>📊</span> Histórico</button>
                            <button class="px-3 py-1.5 bg-red-500/10 text-red-500 font-medium text-xs rounded-md border border-red-500/20 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-300 shadow-sm flex items-center gap-1.5 cursor-pointer" onclick="deleteUrl(${u.id})" title="Delete"><span>🗑️</span> Apagar</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Add New URL
    formNewUrl.addEventListener('submit', async (e) => {
        e.preventDefault();
        const urlInput = document.getElementById('url').value;
        const freqInput = document.getElementById('frequency').value;

        const btnSubmit = formNewUrl.querySelector('button[type="submit"]');
        const prevText = btnSubmit.textContent;
        btnSubmit.textContent = 'Adding...';
        btnSubmit.disabled = true;

        try {
            const res = await fetch('api/urls.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: urlInput, frequency: freqInput })
            });
            const data = await res.json();

            if (data.success) {
                formNewUrl.reset();
                btnAddUrl.click(); // close form
                loadUrls();
            } else {
                alert(data.error || 'Error adding URL');
            }
        } catch (err) {
            alert('Failed to connect to API');
        } finally {
            btnSubmit.textContent = prevText;
            btnSubmit.disabled = false;
        }
    });

    // Delete URL
    window.deleteUrl = async (id) => {
        if (!confirm('Are you sure you want to delete this URL?')) return;

        try {
            const res = await fetch('api/urls.php', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });
            const data = await res.json();
            if (data.success) {
                loadUrls();
            }
        } catch (err) {
            alert('Error deleting URL');
        }
    };

    // Toast UI
    function showToast(message, type = 'info') {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        let borderClass = 'border-slate-500/30';
        let icon = 'ℹ️';
        if (type === 'success') { borderClass = 'border-emerald-500/50'; icon = '✅'; }
        else if (type === 'error') { borderClass = 'border-red-500/50'; icon = '❌'; }
        else if (type === 'progress') { borderClass = 'border-blue-500/50'; icon = '⏳'; }

        toast.className = `px-5 py-3.5 rounded-xl border ${borderClass} bg-slate-900/90 text-sm font-medium transition-all duration-300 transform translate-y-8 opacity-0 flex items-center gap-3 shadow-[0_8px_30px_rgb(0,0,0,0.3)] backdrop-blur-md max-w-sm`;

        const iconSpan = type === 'progress'
            ? `<span class="animate-spin inline-block origin-center w-4 h-4 rounded-full border-2 border-slate-600 border-t-blue-500"></span>`
            : `<span>${icon}</span>`;

        toast.innerHTML = `${iconSpan} <span class="text-slate-200 leading-tight">${message}</span>`;
        container.appendChild(toast);

        // Animate in
        setTimeout(() => toast.classList.remove('translate-y-8', 'opacity-0'), 10);

        if (type !== 'progress') {
            setTimeout(() => {
                toast.classList.add('translate-y-8', 'opacity-0');
                setTimeout(() => toast.remove(), 300);
            }, 5000);
        }

        return toast;
    }

    // Check URL Now
    window.checkUrlNow = async (event, id) => {
        const btn = event.currentTarget;
        const actionsContainer = btn.parentElement; // div flex items-center gap-2

        // Disable buttons visually
        const rowBtns = actionsContainer.querySelectorAll('button');
        rowBtns.forEach(b => {
            b.disabled = true;
            b.classList.add('opacity-50', 'pointer-events-none');
        });

        // Insert small loading spinner at the end
        let spinner = document.getElementById('spinner-' + id);
        if (!spinner) {
            spinner = document.createElement('div');
            spinner.id = 'spinner-' + id;
            spinner.className = 'w-4 h-4 rounded-full border-2 border-slate-600 border-t-emerald-500 animate-spin ml-2 flex-shrink-0';
            actionsContainer.appendChild(spinner);
        }

        let activeToast = showToast('Checando Desktop... isso leva quase ~60s', 'progress');

        // Helper to remove toast safely without closure bugs
        const removeToast = (t) => {
            if (t) {
                t.classList.add('translate-y-8', 'opacity-0');
                setTimeout(() => t.remove(), 300);
            }
        };

        try {
            // 1. Check Desktop
            let res = await fetch('api/check.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, strategy: 'desktop' })
            });
            let data = await res.json();

            if (!data.success) throw new Error(data.error || 'Falha no Desktop');

            removeToast(activeToast);
            activeToast = showToast('Desktop concluído. Checando Mobile...', 'progress');

            // 2. Check Mobile
            res = await fetch('api/check.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, strategy: 'mobile' })
            });
            data = await res.json();

            if (!data.success) throw new Error(data.error || 'Falha no Mobile');

            removeToast(activeToast);
            showToast('As pontuações foram atualizadas!', 'success');
            loadUrls();
        } catch (err) {
            removeToast(activeToast);
            showToast('Erro: ' + err.message, 'error');
        } finally {
            rowBtns.forEach(b => {
                b.disabled = false;
                b.classList.remove('opacity-50', 'pointer-events-none');
            });
            if (spinner) spinner.remove();
        }
    };

    // View History Modal
    window.viewHistory = (id, urlTitle) => {
        currentUrlId = id;
        modalUrlTitle.textContent = urlTitle;
        chartModal.classList.add('active');
        fetchAndRenderChart();
    };

    // Strategy Toggle
    btnToggles.forEach(btn => {
        btn.addEventListener('click', (e) => {
            btnToggles.forEach(b => {
                b.className = 'btn-toggle bg-transparent text-slate-400 border border-white/10 px-6 py-2 rounded-full cursor-pointer font-medium transition-all duration-200';
            });
            e.target.className = 'btn-toggle active bg-blue-500 text-white border-blue-500 border px-6 py-2 rounded-full cursor-pointer font-medium transition-all duration-200';
            currentStrategy = e.target.dataset.strategy;
            fetchAndRenderChart();
        });
    });

    // Chart Configuration
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Montserrat', sans-serif";

    async function fetchAndRenderChart() {
        if (!currentUrlId) return;

        try {
            const res = await fetch(`api/results.php?url_id=${currentUrlId}`);
            const allResults = await res.json();

            // Filter by selected strategy
            const results = allResults.filter(r => r.strategy === currentStrategy);

            const labels = results.map(r => {
                const d = new Date(r.checked_at.replace(/-/g, '/')); // simple fix for safari
                return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
            });

            const datasets = [
                {
                    label: 'Performance',
                    data: results.map(r => r.performance_score),
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Accessibility',
                    data: results.map(r => r.accessibility_score),
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.0)',
                    tension: 0.4,
                    fill: false
                },
                {
                    label: 'Best Practices',
                    data: results.map(r => r.best_practices_score),
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.0)',
                    tension: 0.4,
                    fill: false
                },
                {
                    label: 'SEO',
                    data: results.map(r => r.seo_score),
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.0)',
                    tension: 0.4,
                    fill: false
                }
            ];
            console.log(datasets);

            if (currentChart) {
                currentChart.destroy();
            }

            currentChart = new Chart(ctx, {
                type: 'line',
                data: { labels, datasets },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            min: 0,
                            max: 100,
                            grid: {
                                color: 'rgba(255, 255, 255, 0.05)'
                            }
                        },
                        x: {
                            grid: {
                                color: 'rgba(255, 255, 255, 0.05)'
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });

        } catch (err) {
            console.error('Error fetching chart data', err);
        }
    }

    // Initial Load
    loadUrls();
});
