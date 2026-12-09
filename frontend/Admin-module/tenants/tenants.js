const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const tenants = [
  {
    id: 'tenant-1', tenantName: 'James Reyes', phone: '+63 918 555 0175', email: 'james.reyes@example.test',
    owner: 'Maria Santos', block: '12', lot: '08', leaseType: 'Fixed-term',
    leaseStart: '2026-03-01', leaseEnd: '2027-02-28', moveInDate: '2026-03-05', monthlyRent: 18500,
    status: 'Active', occupantCount: 4, leaseContract: 'Reyes_Lease_2026.pdf',
    occupants: [
      { name: 'James Reyes', relation: 'Tenant', phone: '+63 918 555 0175' },
      { name: 'Mika Reyes', relation: 'Spouse', phone: '+63 917 555 0176' },
      { name: 'Liam Reyes', relation: 'Child', phone: '—' },
      { name: 'Nina Reyes', relation: 'Child', phone: '—' },
    ],
    emergencyContact: 'Rosa Reyes · +63 917 555 0102', pets: '1 dog · Beagle',
    vehicles: ['ABC 1234 · Toyota Vios'], gatePass: 'RFID-AG-1208 · Active', visitorPrivileges: true,
    duesPayer: 'Property owner', amenityAccess: ['Clubhouse', 'Pool', 'Court'],
    violations: 'None', concerns: 'None open',
  },
  {
    id: 'tenant-2', tenantName: 'Ana Villanueva', phone: '+63 917 555 0203', email: 'ana.villanueva@example.test',
    owner: 'Maria Santos', block: '02', lot: '11', leaseType: 'Fixed-term',
    leaseStart: '2026-01-01', leaseEnd: '2026-12-22', moveInDate: '2026-01-03', monthlyRent: 22000,
    status: 'Expiring soon', occupantCount: 2, leaseContract: 'Villanueva_Lease_2026.pdf',
    occupants: [
      { name: 'Ana Villanueva', relation: 'Tenant', phone: '+63 917 555 0203' },
      { name: 'Eli Villanueva', relation: 'Spouse', phone: '+63 917 555 0204' },
    ],
    emergencyContact: 'Luz Villanueva · +63 918 555 0210', pets: 'None declared',
    vehicles: ['NDE 4821 · Honda City'], gatePass: 'RFID-AG-0211 · Active', visitorPrivileges: true,
    duesPayer: 'Property owner', amenityAccess: ['Clubhouse', 'Pool'],
    violations: 'None', concerns: 'Gate remote replacement · In review',
  },
  {
    id: 'tenant-3', tenantName: 'Paolo Dizon', phone: '+63 905 555 0312', email: 'paolo.dizon@example.test',
    owner: 'Grace Lim', block: '03', lot: '11', leaseType: 'Month-to-month',
    leaseStart: '2026-11-01', leaseEnd: '2027-10-31', moveInDate: '2026-11-02', monthlyRent: null,
    status: 'Pending verification', occupantCount: 3, leaseContract: 'Dizon_Lease_Draft.pdf',
    occupants: [
      { name: 'Paolo Dizon', relation: 'Tenant', phone: '+63 905 555 0312' },
      { name: 'Mara Dizon', relation: 'Partner', phone: '+63 917 555 0313' },
      { name: 'Isla Dizon', relation: 'Child', phone: '—' },
    ],
    emergencyContact: 'Ramon Dizon · +63 916 555 0309', pets: '1 cat · Puti',
    vehicles: ['DCE 9901 · Suzuki Ertiga'], gatePass: 'Not issued · Awaiting verification', visitorPrivileges: false,
    duesPayer: 'Property owner', amenityAccess: [],
    violations: 'None', concerns: 'Owner verification pending',
  },
  {
    id: 'tenant-4', tenantName: 'Lea Ramos', phone: '+63 916 555 0441', email: 'lea.ramos@example.test',
    owner: 'Maria Santos', block: '08', lot: '19', leaseType: 'Fixed-term',
    leaseStart: '2026-04-15', leaseEnd: '2027-04-14', moveInDate: '2026-04-18', monthlyRent: 19500,
    status: 'Active', occupantCount: 2, leaseContract: 'Ramos_Lease_2026.pdf',
    occupants: [
      { name: 'Lea Ramos', relation: 'Tenant', phone: '+63 916 555 0441' },
      { name: 'Joel Ramos', relation: 'Sibling', phone: '+63 917 555 0442' },
    ],
    emergencyContact: 'Liza Ramos · +63 905 555 0445', pets: 'None declared',
    vehicles: ['GHT 7712 · Mitsubishi Mirage'], gatePass: 'RFID-AG-0819 · Active', visitorPrivileges: true,
    duesPayer: 'Property owner', amenityAccess: ['Pool', 'Court'],
    violations: 'Noise reminder · Resolved', concerns: 'None open',
  },
  {
    id: 'tenant-5', tenantName: 'Miguel Bautista', phone: '+63 918 555 0515', email: 'miguel.bautista@example.test',
    owner: 'Rico Tan', block: '10', lot: '02', leaseType: 'Fixed-term',
    leaseStart: '2025-11-01', leaseEnd: '2026-10-31', moveInDate: '2025-11-04', monthlyRent: 17000,
    status: 'Lease ended', occupantCount: 3, leaseContract: 'Bautista_Lease_2025.pdf',
    occupants: [
      { name: 'Miguel Bautista', relation: 'Tenant', phone: '+63 918 555 0515' },
      { name: 'Carlo Bautista', relation: 'Brother', phone: '+63 917 555 0516' },
      { name: 'Bea Bautista', relation: 'Child', phone: '—' },
    ],
    emergencyContact: 'Mila Bautista · +63 917 555 0509', pets: '1 dog · Aspin',
    vehicles: ['KLM 2044 · Nissan Almera'], gatePass: 'Revoked · Lease ended', visitorPrivileges: false,
    duesPayer: 'Tenant', amenityAccess: [],
    violations: 'None', concerns: 'Move-out inspection completed',
  },
  {
    id: 'tenant-6', tenantName: 'Carla Mendoza', phone: '+63 917 555 0606', email: 'carla.mendoza@example.test',
    owner: 'Grace Lim', block: '01', lot: '07', leaseType: 'Fixed-term',
    leaseStart: '2026-02-01', leaseEnd: '2026-12-30', moveInDate: '2026-02-02', monthlyRent: 24000,
    status: 'Expiring soon', occupantCount: 1, leaseContract: 'Mendoza_Lease_2026.pdf',
    occupants: [{ name: 'Carla Mendoza', relation: 'Tenant', phone: '+63 917 555 0606' }],
    emergencyContact: 'Dina Mendoza · +63 905 555 0610', pets: 'None declared',
    vehicles: ['JXR 3388 · Hyundai Creta'], gatePass: 'RFID-AG-0107 · Active', visitorPrivileges: true,
    duesPayer: 'Tenant', amenityAccess: ['Clubhouse', 'Pool'],
    violations: 'None', concerns: 'Renewal request received',
  },
  {
    id: 'tenant-7', tenantName: 'Daniel Torres', phone: '+63 905 555 0717', email: 'daniel.torres@example.test',
    owner: 'Maria Santos', block: '12', lot: '09', leaseType: 'Month-to-month',
    leaseStart: '2026-06-01', leaseEnd: '2027-05-31', moveInDate: '2026-06-04', monthlyRent: 16000,
    status: 'Active', occupantCount: 3, leaseContract: 'Torres_Lease_2026.pdf',
    occupants: [
      { name: 'Daniel Torres', relation: 'Tenant', phone: '+63 905 555 0717' },
      { name: 'Mia Torres', relation: 'Spouse', phone: '+63 917 555 0718' },
      { name: 'Toby Torres', relation: 'Child', phone: '—' },
    ],
    emergencyContact: 'Andres Torres · +63 918 555 0719', pets: '1 cat · Luna',
    vehicles: ['QAZ 6123 · Toyota Wigo', 'QAZ 6124 · Yamaha NMAX'], gatePass: 'RFID-AG-1209 · Active', visitorPrivileges: true,
    duesPayer: 'Property owner', amenityAccess: ['Pool', 'Court'],
    violations: 'None', concerns: 'None open',
  },
];

const pageSize = 5;
let currentPage = 0;
let currentSearch = '';
let currentStatus = 'All';
let currentLeaseType = 'All lease types';
let currentSort = '';
let sortDirection = 1;
let selectedTenantId = '';
let editingTenantId = '';
let nextTenantNumber = 8;

function initials(name) {
  return String(name).trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}

function propertyLabel(tenant) {
  return `Block ${tenant.block} · Lot ${tenant.lot}`;
}

function shortPropertyLabel(tenant) {
  return `Blk ${tenant.block} · Lot ${tenant.lot}`;
}

function formatDate(value) {
  if (!value) return 'Not provided';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? 'Not provided'
    : new Intl.DateTimeFormat('en-PH', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

function dateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function statusToken(status) {
  return status.toLocaleLowerCase().replaceAll(' ', '-');
}

function getFilteredTenants() {
  let filtered = tenants.filter((tenant) => {
    const searchable = [
      tenant.tenantName, tenant.owner, tenant.block, tenant.lot, propertyLabel(tenant),
    ].join(' ').toLocaleLowerCase();
    return (!currentSearch || searchable.includes(currentSearch))
      && (currentStatus === 'All' || tenant.status === currentStatus)
      && (currentLeaseType === 'All lease types' || tenant.leaseType === currentLeaseType);
  });

  if (currentSort) {
    filtered = filtered.slice().sort((first, second) => {
      let firstValue = first[currentSort];
      let secondValue = second[currentSort];
      if (currentSort === 'property') {
        firstValue = `${first.block} ${first.lot}`;
        secondValue = `${second.block} ${second.lot}`;
      }
      return String(firstValue ?? '').localeCompare(String(secondValue ?? ''), undefined, { numeric: true }) * sortDirection;
    });
  }
  return filtered;
}

export function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const modalMount = document.getElementById('modal-mount');
  modalMount.querySelectorAll('.tenant-page-modal').forEach((modal) => {
    const instance = bootstrap.Modal.getInstance(modal);
    if (modal.classList.contains('show')) instance?.hide();
    instance?.dispose();
    modal.remove();
  });
  const tenantModals = [...mount.querySelectorAll('.tenant-page-modal')];
  tenantModals.forEach((modal) => modalMount.append(modal));
  window.addEventListener('hashchange', () => {
    tenantModals.forEach((modal) => {
      if (modal.classList.contains('show')) bootstrap.Modal.getInstance(modal)?.hide();
    });
  }, { once: true });
  const searchInput = mount.querySelector('[data-tenant-search]');
  const statusInput = mount.querySelector('[data-tenant-status]');
  const leaseInput = mount.querySelector('[data-tenant-lease]');
  const rows = mount.querySelector('[data-tenant-rows]');
  const resultCount = mount.querySelector('[data-tenant-result-count]');
  const pageLabel = mount.querySelector('[data-tenant-page]');
  const previous = mount.querySelector('[data-tenant-prev]');
  const next = mount.querySelector('[data-tenant-next]');
  const detailDrawer = bootstrap.Offcanvas.getOrCreateInstance(mount.querySelector('#tenant-detail-drawer'));
  const formModal = bootstrap.Modal.getOrCreateInstance(modalMount.querySelector('#tenant-form-modal'));
  const endModal = bootstrap.Modal.getOrCreateInstance(modalMount.querySelector('#tenant-end-confirmation'));
  const renewModal = bootstrap.Modal.getOrCreateInstance(modalMount.querySelector('#tenant-renew-modal'));

  function renderRows() {
    const filtered = getFilteredTenants();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    currentPage = Math.min(currentPage, pageCount - 1);
    const visible = filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

    rows.innerHTML = visible.length
      ? visible.map((tenant) => `
        <tr>
          <td><span class="tenant-primary-cell"><strong>${escapeHTML(tenant.tenantName)}</strong><small>${escapeHTML(tenant.occupantCount)} occupants</small></span></td>
          <td>${escapeHTML(tenant.owner)}</td>
          <td>${escapeHTML(propertyLabel(tenant))}</td>
          <td><span class="tenant-lease-period">${escapeHTML(formatDate(tenant.leaseStart))} – ${escapeHTML(formatDate(tenant.leaseEnd))}</span><small class="d-block text-secondary">${escapeHTML(tenant.leaseType)}</small></td>
          <td><span class="tenant-status tenant-status--${escapeHTML(statusToken(tenant.status))}">${escapeHTML(tenant.status)}</span></td>
          <td class="text-end"><button class="btn btn-sm btn-light border tenant-view-button" type="button" data-view-tenant="${escapeHTML(tenant.id)}"><i class="bi bi-eye me-1" aria-hidden="true"></i>View</button></td>
        </tr>`).join('')
      : `<tr><td class="empty-table-state" colspan="6"><i class="bi bi-search" aria-hidden="true"></i><strong>No matching tenants</strong><span>Adjust your search or filters and try again.</span></td></tr>`;

    const first = visible.length ? currentPage * pageSize + 1 : 0;
    const last = Math.min((currentPage + 1) * pageSize, filtered.length);
    resultCount.textContent = `Showing ${first}-${last} of ${filtered.length} records`;
    pageLabel.textContent = `${currentPage + 1} / ${pageCount}`;
    previous.closest('.page-item').classList.toggle('disabled', currentPage === 0);
    next.closest('.page-item').classList.toggle('disabled', currentPage >= pageCount - 1);
  }

  function detailItem(label, value, extraClass = '') {
    return `<div class="tenant-detail-item"><small>${escapeHTML(label)}</small><strong class="${extraClass}">${escapeHTML(value || 'Not provided')}</strong></div>`;
  }

  function renderTenantDetails(tenant) {
    selectedTenantId = tenant.id;
    const heading = mount.querySelector('[data-tenant-detail-heading]');
    const body = mount.querySelector('[data-tenant-detail-body]');
    heading.innerHTML = `
      <span class="tenant-avatar" aria-hidden="true">${escapeHTML(initials(tenant.tenantName))}</span>
      <div class="tenant-drawer-title-group">
        <h2 id="tenant-detail-title">${escapeHTML(tenant.tenantName)}</h2>
        <p>Tenant · ${escapeHTML(shortPropertyLabel(tenant))} · Landlord: ${escapeHTML(tenant.owner)}</p>
        <span class="tenant-status tenant-status--${escapeHTML(statusToken(tenant.status))}">${escapeHTML(tenant.status)}</span>
        <div class="tenant-drawer-actions">
          <button type="button" class="btn btn-primary btn-sm" data-renew-tenant="${escapeHTML(tenant.id)}"><i class="bi bi-arrow-repeat me-1" aria-hidden="true"></i>Renew lease</button>
          <button type="button" class="btn btn-outline-secondary btn-sm" data-edit-tenant="${escapeHTML(tenant.id)}">Edit</button>
        </div>
      </div>`;

    const occupantRows = tenant.occupants.map((occupant) => `
      <div class="tenant-member">
        <strong>${escapeHTML(occupant.name)}</strong><span>${escapeHTML(occupant.relation)}</span>
        <small><i class="bi bi-telephone me-1" aria-hidden="true"></i>${escapeHTML(occupant.phone)}</small>
      </div>`).join('');
    const vehicles = tenant.vehicles.length ? tenant.vehicles.join(', ') : 'None registered';
    const accessRevoked = tenant.status === 'Lease ended';
    const gatePass = accessRevoked ? 'No active gate/RFID pass · Revoked' : tenant.gatePass;
    const visitorAccess = accessRevoked ? 'Removed · Lease ended' : tenant.visitorPrivileges ? 'Enabled' : 'Not enabled';
    const amenityAccess = accessRevoked ? 'Suspended · Lease ended' : tenant.amenityAccess.length ? tenant.amenityAccess.join(', ') : 'Not enabled';

    body.innerHTML = `
      <section class="tenant-detail-section" aria-labelledby="tenant-lease-info">
        <h3 id="tenant-lease-info"><i class="bi bi-file-earmark-text" aria-hidden="true"></i>Lease info</h3>
        <div class="tenant-detail-grid">
          ${detailItem('Lease start', formatDate(tenant.leaseStart))}
          ${detailItem('Lease end', formatDate(tenant.leaseEnd))}
          ${detailItem('Move-in date', formatDate(tenant.moveInDate))}
          ${detailItem('Lease type', tenant.leaseType)}
          ${detailItem('Monthly rent', tenant.monthlyRent ? `₱${Number(tenant.monthlyRent).toLocaleString('en-PH')}` : 'Not specified')}
          ${detailItem('Lease contract file', tenant.leaseContract)}
        </div>
      </section>
      <section class="tenant-detail-section" aria-labelledby="tenant-household-info">
        <h3 id="tenant-household-info"><i class="bi bi-people" aria-hidden="true"></i>Household members</h3>
        <div class="tenant-member-list">${occupantRows}</div>
        <div class="tenant-detail-grid tenant-household-meta">
          ${detailItem('Emergency contact', tenant.emergencyContact)}
          ${detailItem('Pets', tenant.pets)}
          ${detailItem('Household size', `${tenant.occupantCount} occupants`)}
          ${detailItem('Tenant contact', `${tenant.phone} · ${tenant.email}`)}
        </div>
      </section>
      <section class="tenant-detail-section" aria-labelledby="tenant-vehicle-info">
        <h3 id="tenant-vehicle-info"><i class="bi bi-car-front" aria-hidden="true"></i>Vehicles and passes</h3>
        <div class="tenant-detail-grid">
          ${detailItem('Vehicle plate number(s)', vehicles)}
          ${detailItem('Gate / RFID pass', gatePass, accessRevoked ? 'tenant-access-revoked' : '')}
          ${detailItem('Visitor privileges', visitorAccess, accessRevoked ? 'tenant-access-revoked' : '')}
          ${detailItem('Property owner', tenant.owner)}
        </div>
      </section>
      <section class="tenant-detail-section" aria-labelledby="tenant-dues-info">
        <h3 id="tenant-dues-info"><i class="bi bi-shield-check" aria-hidden="true"></i>Dues and access</h3>
        <div class="tenant-detail-grid">
          ${detailItem('Dues paid by', tenant.duesPayer)}
          ${detailItem('Amenity access', amenityAccess, accessRevoked ? 'tenant-access-revoked' : '')}
          ${detailItem('Violations', tenant.violations)}
          ${detailItem('Concerns', tenant.concerns)}
        </div>
      </section>
      <div class="tenant-detail-footer">
        <button class="btn btn-outline-danger" type="button" data-end-tenant="${escapeHTML(tenant.id)}" ${accessRevoked ? 'disabled' : ''}><i class="bi bi-calendar-x me-1" aria-hidden="true"></i>End lease</button>
        <span class="prototype-note">Sample preview only</span>
      </div>`;
    detailDrawer.show();
  }

  function resetTenantForm() {
    editingTenantId = '';
    modalMount.querySelector('#tenant-form').reset();
    modalMount.querySelector('#tenant-form-title').textContent = 'Add tenant';
    modalMount.querySelector('#tenant-form .modal-footer [type="submit"]').innerHTML =
      '<i class="bi bi-check2 me-1" aria-hidden="true"></i>Save tenant';
  }

  function openTenantForm(tenant = null) {
    resetTenantForm();
    if (tenant) {
      editingTenantId = tenant.id;
      modalMount.querySelector('#tenant-form-title').textContent = 'Edit tenant';
      modalMount.querySelector('#tenant-form .modal-footer [type="submit"]').textContent = 'Save changes';
      const form = modalMount.querySelector('#tenant-form');
      form.elements.namedItem('name').value = tenant.tenantName;
      form.elements.namedItem('phone').value = tenant.phone;
      form.elements.namedItem('email').value = tenant.email;
      form.elements.namedItem('owner').value = tenant.owner;
      form.elements.namedItem('block').value = tenant.block;
      form.elements.namedItem('lot').value = tenant.lot;
      form.elements.namedItem('leaseType').value = tenant.leaseType;
      form.elements.namedItem('leaseStart').value = tenant.leaseStart;
      form.elements.namedItem('leaseEnd').value = tenant.leaseEnd;
      form.elements.namedItem('occupantCount').value = tenant.occupantCount;
      form.elements.namedItem('monthlyRent').value = tenant.monthlyRent || '';
    }
    formModal.show();
  }

  function openRenewal(tenant) {
    selectedTenantId = tenant.id;
    modalMount.querySelector('[data-renew-tenant-name]').textContent = `${tenant.tenantName} · ${propertyLabel(tenant)}`;
    const start = new Date(`${tenant.leaseEnd}T00:00:00`);
    start.setDate(start.getDate() + 1);
    const end = new Date(start);
    end.setFullYear(end.getFullYear() + 1);
    modalMount.querySelector('#renew-lease-start').value = dateInputValue(start);
    modalMount.querySelector('#renew-lease-end').value = dateInputValue(end);
    renewModal.show();
  }

  searchInput.addEventListener('input', () => {
    currentSearch = searchInput.value.trim().toLocaleLowerCase();
    currentPage = 0;
    renderRows();
  });
  statusInput.addEventListener('change', () => {
    currentStatus = statusInput.value;
    currentPage = 0;
    renderRows();
  });
  leaseInput.addEventListener('change', () => {
    currentLeaseType = leaseInput.value;
    currentPage = 0;
    renderRows();
  });
  mount.querySelector('[data-tenant-clear]').addEventListener('click', () => {
    currentSearch = '';
    currentStatus = 'All';
    currentLeaseType = 'All lease types';
    currentPage = 0;
    searchInput.value = '';
    statusInput.value = currentStatus;
    leaseInput.value = currentLeaseType;
    renderRows();
  });
  mount.querySelectorAll('[data-tenant-sort]').forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.tenantSort;
      sortDirection = currentSort === key ? -sortDirection : 1;
      currentSort = key;
      renderRows();
    });
  });
  previous.addEventListener('click', () => {
    if (currentPage > 0) {
      currentPage -= 1;
      renderRows();
    }
  });
  next.addEventListener('click', () => {
    if ((currentPage + 1) * pageSize < getFilteredTenants().length) {
      currentPage += 1;
      renderRows();
    }
  });
  mount.querySelector('[data-open-add-tenant]').addEventListener('click', () => openTenantForm());
  mount.querySelector('[data-tenant-export]').addEventListener('click', () => {
    const header = ['Tenant', 'Landlord / Owner', 'Block', 'Lot', 'Lease start', 'Lease end', 'Lease type', 'Status'];
    const csvRows = getFilteredTenants().map((tenant) => [
      tenant.tenantName, tenant.owner, tenant.block, tenant.lot,
      tenant.leaseStart, tenant.leaseEnd, tenant.leaseType, tenant.status,
    ]);
    const csv = [header, ...csvRows].map((row) => row.map((value) => {
      const safe = /^[=+\-@]/.test(String(value)) ? `'${value}` : String(value);
      return `"${safe.replaceAll('"', '""')}"`;
    }).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aster-grove-tenant-directory.csv';
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.kkToast('Tenant directory exported from this sample preview.');
  });

  mount.addEventListener('click', (event) => {
    const viewButton = event.target.closest('[data-view-tenant]');
    if (viewButton) {
      const tenant = tenants.find((item) => item.id === viewButton.dataset.viewTenant);
      if (tenant) renderTenantDetails(tenant);
      return;
    }
    const editButton = event.target.closest('[data-edit-tenant]');
    if (editButton) {
      const tenant = tenants.find((item) => item.id === editButton.dataset.editTenant);
      if (tenant) {
        mount.querySelector('#tenant-detail-drawer').addEventListener(
          'hidden.bs.offcanvas',
          () => openTenantForm(tenant),
          { once: true },
        );
        detailDrawer.hide();
      }
      return;
    }
    const renewButton = event.target.closest('[data-renew-tenant]');
    if (renewButton) {
      const tenant = tenants.find((item) => item.id === renewButton.dataset.renewTenant);
      if (tenant) openRenewal(tenant);
      return;
    }
    const endButton = event.target.closest('[data-end-tenant]');
    if (endButton && !endButton.disabled) {
      selectedTenantId = endButton.dataset.endTenant;
      endModal.show();
    }
  });

  modalMount.querySelector('#tenant-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const leaseStart = String(values.get('leaseStart'));
    const leaseEnd = String(values.get('leaseEnd'));
    if (leaseEnd <= leaseStart) {
      const endField = form.elements.namedItem('leaseEnd');
      endField.setCustomValidity('Lease end must be after the lease start.');
      endField.reportValidity();
      endField.setCustomValidity('');
      return;
    }

    const wasEditing = Boolean(editingTenantId);
    const updated = {
      tenantName: String(values.get('name')).trim(),
      phone: String(values.get('phone')).trim(),
      email: String(values.get('email')).trim(),
      owner: String(values.get('owner')).trim(),
      block: String(values.get('block')).trim(),
      lot: String(values.get('lot')).trim(),
      leaseType: String(values.get('leaseType')),
      leaseStart,
      leaseEnd,
      occupantCount: Number(values.get('occupantCount')),
      monthlyRent: values.get('monthlyRent') ? Number(values.get('monthlyRent')) : null,
    };

    if (editingTenantId) {
      const tenant = tenants.find((item) => item.id === editingTenantId);
      if (tenant) Object.assign(tenant, updated);
    } else {
      tenants.unshift({
        ...updated,
        id: `tenant-${nextTenantNumber++}`,
        moveInDate: leaseStart,
        status: 'Pending verification',
        leaseContract: 'Not uploaded',
        occupants: [{ name: updated.tenantName, relation: 'Tenant', phone: updated.phone }],
        emergencyContact: 'Not provided',
        pets: 'Not declared',
        vehicles: [],
        gatePass: 'Not issued · Awaiting verification',
        visitorPrivileges: false,
        duesPayer: 'Property owner',
        amenityAccess: [],
        violations: 'None',
        concerns: 'Pending owner or admin verification',
      });
    }

    formModal.hide();
    resetTenantForm();
    currentPage = 0;
    renderRows();
    window.kkToast(wasEditing ? 'Tenant details updated in this preview.' : 'Tenant added as pending verification.');
  });

  modalMount.querySelector('[data-confirm-end-lease]').addEventListener('click', () => {
    const tenant = tenants.find((item) => item.id === selectedTenantId);
    if (!tenant) return;
    tenant.status = 'Lease ended';
    tenant.gatePass = 'Revoked · Lease ended';
    tenant.visitorPrivileges = false;
    tenant.amenityAccess = [];
    endModal.hide();
    renderRows();
    renderTenantDetails(tenant);
    window.kkToast('Lease ended. Gate, visitor, and amenity access were revoked.', 'warning');
  });

  modalMount.querySelector('#tenant-renew-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const tenant = tenants.find((item) => item.id === selectedTenantId);
    if (!tenant) return;
    const values = new FormData(form);
    const leaseStart = String(values.get('leaseStart'));
    const leaseEnd = String(values.get('leaseEnd'));
    if (leaseEnd <= leaseStart) {
      const endField = form.elements.namedItem('leaseEnd');
      endField.setCustomValidity('Renewal end must be after renewal start.');
      endField.reportValidity();
      endField.setCustomValidity('');
      return;
    }
    tenant.leaseStart = leaseStart;
    tenant.leaseEnd = leaseEnd;
    if (tenant.status === 'Lease ended' || tenant.status === 'Expiring soon') tenant.status = 'Active';
    renewModal.hide();
    renderRows();
    renderTenantDetails(tenant);
    window.kkToast('Lease renewal updated in this preview.');
  });

  window.kkFilterCurrentModule = (value) => {
    currentSearch = String(value).trim().toLocaleLowerCase();
    searchInput.value = String(value);
    currentPage = 0;
    renderRows();
  };

  renderRows();
}
