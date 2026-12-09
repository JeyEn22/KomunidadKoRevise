const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const statusClass = (value) => {
  const status = String(value).toLocaleLowerCase();
  if (/overdue|rejected|urgent|maintenance|suspended|late/.test(status)) return 'is-overdue';
  if (/unpaid|pending|draft|vacant|scheduled|new|open|submitted/.test(status)) return 'is-pending';
  if (/paid|approved|published|resolved|closed|active|occupied|complete|checked out|collected|available|on duty/.test(status)) return 'is-paid';
  return 'is-review';
};

function renderField(field) {
  const inputId = `action-${field.name}`;
  if (field.options) {
    return `<div class="col-12"><label class="form-label fw-semibold small" for="${inputId}">${escapeHTML(field.label)}</label><select class="form-select" id="${inputId}" name="${escapeHTML(field.name)}" ${field.required === false ? '' : 'required'}>${field.options.map((option) => `<option>${escapeHTML(option)}</option>`).join('')}</select></div>`;
  }
  const type = field.type || 'text';
  return `<div class="col-12"><label class="form-label fw-semibold small" for="${inputId}">${escapeHTML(field.label)}</label><input class="form-control" id="${inputId}" name="${escapeHTML(field.name)}" type="${escapeHTML(type)}" ${field.required === false ? '' : 'required'} ${field.placeholder ? `placeholder="${escapeHTML(field.placeholder)}"` : ''}></div>`;
}

export function initializeListing(config) {
  const mount = document.querySelector('[data-module-view]');
  const records = [...config.records];
  const pageSize = 5;
  let page = 0;
  let search = '';
  let statusFilter = 'All statuses';
  let sortKey = '';
  let sortDirection = 1;

  const summary = config.summary.map((item) => `
    <div class="col-12 col-sm-6 col-xl-3"><article class="card module-summary-card h-100"><div class="card-body">
      <span class="module-summary-icon ${escapeHTML(item.tint || 'tint-blue')}"><i class="bi ${escapeHTML(item.icon)}" aria-hidden="true"></i></span>
      <span class="module-summary-label">${escapeHTML(item.label)}</span><strong>${escapeHTML(item.value)}</strong><small>${escapeHTML(item.note)}</small>
    </div></article></div>`).join('');
  const statusOptions = [...new Set(records.map((record) => record.status).filter(Boolean))];
  const filter = statusOptions.length > 0
    ? `<select class="form-select module-status-filter" id="module-status-filter" name="statusFilter" aria-label="Filter by status" data-status-filter><option>All statuses</option>${statusOptions.map((value) => `<option>${escapeHTML(value)}</option>`).join('')}</select>`
    : '';

  mount.innerHTML = `
    <section class="module-page module-page--${escapeHTML(config.moduleId)}" aria-labelledby="module-page-title">
      <div class="module-page-heading">
        <div><p class="eyebrow mb-2"><span class="eyebrow-dot"></span> ${escapeHTML(config.kicker.toUpperCase())}</p><h1 id="module-page-title">${escapeHTML(config.title)}</h1><p>${escapeHTML(config.description)}</p></div>
        <button class="btn btn-primary" type="button" data-open-module-action><i class="bi bi-plus-lg me-2" aria-hidden="true"></i>${escapeHTML(config.actionLabel)}</button>
      </div>
      <div class="row g-3 module-summary-row">${summary}</div>
      <section class="card module-list-card" aria-labelledby="module-list-title">
        <div class="card-header module-list-header">
          <div><h2 id="module-list-title">${escapeHTML(config.listTitle)}</h2><p>${escapeHTML(config.listDescription)}</p></div>
          <button type="button" class="btn btn-outline-secondary btn-sm" data-module-export><i class="bi bi-download me-2" aria-hidden="true"></i>Export</button>
        </div>
        <div class="module-toolbar">
          <label class="module-search"><i class="bi bi-search" aria-hidden="true"></i><span class="visually-hidden">Search records</span><input type="search" class="form-control" id="module-search" name="moduleSearch" placeholder="Search ${escapeHTML(config.searchPlaceholder)}…" data-module-search></label>
          ${filter}
          <button class="btn btn-outline-secondary btn-sm" type="button" data-clear-filters><i class="bi bi-x-circle me-1" aria-hidden="true"></i>Clear filters</button>
        </div>
        <div class="table-responsive">
          <table class="table module-table align-middle mb-0">
            <thead><tr>${config.columns.map((column) => `<th scope="col"><button type="button" class="table-sort" data-sort="${escapeHTML(column.key)}">${escapeHTML(column.label)}<i class="bi bi-arrow-down-up ms-2" aria-hidden="true"></i></button></th>`).join('')}<th scope="col" class="text-end">Action</th></tr></thead>
            <tbody data-module-rows></tbody>
          </table>
        </div>
        <div class="module-table-footer"><span data-result-count></span><nav aria-label="Table pages"><ul class="pagination pagination-sm mb-0"><li class="page-item"><button class="page-link" type="button" data-page-prev aria-label="Previous page"><i class="bi bi-chevron-left" aria-hidden="true"></i></button></li><li class="page-item disabled"><span class="page-link" data-page-label>1 / 1</span></li><li class="page-item"><button class="page-link" type="button" data-page-next aria-label="Next page"><i class="bi bi-chevron-right" aria-hidden="true"></i></button></li></ul></nav></div>
      </section>
      <p class="prototype-note mt-3 mb-0"><i class="bi bi-info-circle me-1" aria-hidden="true"></i>Sample records only. Actions in this frontend preview are not saved to a database.</p>
    </section>`;

  const modal = document.getElementById('module-action-modal');
  document.getElementById('module-action-title').textContent = config.actionLabel;
  document.getElementById('module-action-description').textContent = config.actionDescription;
  document.getElementById('module-action-fields').innerHTML = `<div class="row g-3">${config.fields.map(renderField).join('')}<p class="prototype-note mb-0">This prototype stores new records in memory until you leave the page.</p></div>`;
  const body = mount.querySelector('[data-module-rows]');
  const resultCount = mount.querySelector('[data-result-count]');
  const pageLabel = mount.querySelector('[data-page-label]');
  const previous = mount.querySelector('[data-page-prev]');
  const next = mount.querySelector('[data-page-next]');

  function getFilteredRecords() {
    let filtered = records.filter((record) => {
      const matchesSearch = Object.values(record).join(' ').toLocaleLowerCase().includes(search.toLocaleLowerCase());
      const matchesStatus = statusFilter === 'All statuses' || record.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
    if (sortKey) filtered = filtered.sort((a, b) => String(a[sortKey] ?? '').localeCompare(String(b[sortKey] ?? ''), undefined, { numeric: true }) * sortDirection);
    return filtered;
  }

  function renderRows() {
    const filtered = getFilteredRecords();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pageCount - 1);
    const visible = filtered.slice(page * pageSize, (page + 1) * pageSize);
    body.innerHTML = visible.length
      ? visible.map((record, rowIndex) => `<tr>${config.columns.map((column) => {
        const value = escapeHTML(record[column.key]);
        if (column.key === 'status') return `<td><span class="status-pill ${statusClass(record[column.key])}">${value}</span></td>`;
        if (column.key === 'primary') return `<td><span class="module-primary-cell"><strong>${value}</strong><small>${escapeHTML(record.secondary || '')}</small></span></td>`;
        return `<td>${value}</td>`;
      }).join('')}<td class="text-end"><button type="button" class="btn btn-sm btn-light border" data-view-record="${page * pageSize + rowIndex}"><i class="bi bi-eye me-1" aria-hidden="true"></i>View</button></td></tr>`).join('')
      : `<tr><td class="empty-table-state" colspan="${config.columns.length + 1}"><i class="bi bi-search" aria-hidden="true"></i><strong>No matching records</strong><span>Adjust your search or filters and try again.</span></td></tr>`;
    resultCount.textContent = `Showing ${visible.length ? page * pageSize + 1 : 0}–${Math.min((page + 1) * pageSize, filtered.length)} of ${filtered.length} records`;
    pageLabel.textContent = `${page + 1} / ${pageCount}`;
    previous.closest('.page-item').classList.toggle('disabled', page === 0);
    next.closest('.page-item').classList.toggle('disabled', page >= pageCount - 1);
  }

  const searchInput = mount.querySelector('[data-module-search]');
  const statusInput = mount.querySelector('[data-status-filter]');
  searchInput.addEventListener('input', () => { search = searchInput.value.trim(); page = 0; renderRows(); });
  if (statusInput) statusInput.addEventListener('change', () => { statusFilter = statusInput.value; page = 0; renderRows(); });
  mount.querySelector('[data-clear-filters]').addEventListener('click', () => {
    search = '';
    statusFilter = 'All statuses';
    searchInput.value = '';
    if (statusInput) statusInput.value = statusFilter;
    page = 0;
    renderRows();
  });
  mount.querySelector('[data-page-prev]').addEventListener('click', () => { if (page > 0) { page -= 1; renderRows(); } });
  mount.querySelector('[data-page-next]').addEventListener('click', () => { if ((page + 1) * pageSize < getFilteredRecords().length) { page += 1; renderRows(); } });
  mount.querySelectorAll('[data-sort]').forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.sort;
      sortDirection = sortKey === key ? -sortDirection : 1;
      sortKey = key;
      renderRows();
    });
  });
  mount.querySelector('[data-module-export]').addEventListener('click', () => window.kkToast(`Export preview: ${config.title}. No file has been generated.`));
  mount.querySelector('[data-open-module-action]').addEventListener('click', () => bootstrap.Modal.getOrCreateInstance(modal).show());

  mount.addEventListener('click', (event) => {
    const viewButton = event.target.closest('[data-view-record]');
    if (!viewButton) return;
    const item = getFilteredRecords()[page * pageSize + Number(viewButton.dataset.viewRecord) % pageSize];
    if (item) window.kkToast(`${config.title}: ${item.primary || item[config.columns[0].key]}${item.status ? ` · ${item.status}` : ''}`);
  });

  const form = document.getElementById('module-action-form');
  form.onsubmit = (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const newRecord = Object.fromEntries(config.columns.map((column) => [column.key, values[column.key] || '—']));
    newRecord.secondary = values.secondary || 'Added just now';
    if (config.columns.some((column) => column.key === 'status') && !newRecord.status) newRecord.status = 'Pending';
    if (config.onCreate?.(newRecord, values, form) === false) return;
    records.unshift(newRecord);
    search = '';
    searchInput.value = '';
    statusFilter = 'All statuses';
    if (statusInput) statusInput.value = statusFilter;
    page = 0;
    renderRows();
    bootstrap.Modal.getOrCreateInstance(modal).hide();
    window.kkToast(`${config.title}: preview record added.`);
    form.reset();
  };

  window.kkFilterCurrentModule = (value) => {
    search = value.trim();
    searchInput.value = search;
    page = 0;
    renderRows();
  };

  renderRows();
}
