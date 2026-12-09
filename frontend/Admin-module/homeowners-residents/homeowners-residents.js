import { dashboardData, homeownerRecords } from '../shared/data.js';

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));
const activeMembers = (owner) => owner.members.filter((member) => !member.removedAt);
const propertyLabel = (property) => `Blk ${property.block} · Lot ${property.lot}`;
const propertyKey = (property) => `${String(Number(property.block)).padStart(2, '0')}-${String(Number(property.lot)).padStart(2, '0')}`;
const statusClass = (status) => `homeowner-status--${status.toLocaleLowerCase().replaceAll(' ', '-')}`;
const canManage = (role) => role === 'Community Admin';
const normalizePhone = (value) => value.replace(/[\s()-]/g, '');
const auditDate = () => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  .format(new Date(`${dashboardData.today}T12:00:00`));

function validateTrimmedFields(form, names) {
  const invalid = names.some((name) => {
    const field = form.elements.namedItem(name);
    if (!field) return false;
    field.setCustomValidity(String(field.value || '').trim() ? '' : 'This field is required.');
    return !field.validity.valid;
  });
  if (!invalid) return true;
  form.reportValidity();
  names.forEach((name) => form.elements.namedItem(name)?.setCustomValidity(''));
  return false;
}

function addHistory(owner, change, reason) {
  owner.history.unshift({ date: auditDate(), by: 'Maria Lopez', change, reason });
}

function propertySummary(owner) {
  if (owner.properties.length > 1) return `${owner.properties.length} properties`;
  return owner.properties.length ? propertyLabel(owner.properties[0]) : 'No property listed';
}

function householdSummary(owner) {
  const count = activeMembers(owner).length;
  return count ? `${count} ${count === 1 ? 'member' : 'members'}` : 'None on-site';
}

function addRegisterPropertyRow(container, index) {
  container.insertAdjacentHTML('beforeend', `
    <div class="homeowner-register-property-row" data-register-property-row>
      <div><label for="register-property-block-${index}">Block</label><select class="form-select" id="register-property-block-${index}" name="propertyBlock" required><option value="">Select block</option>${Array.from({ length: 12 }, (_, block) => `<option value="${String(block + 1).padStart(2, '0')}">Block ${String(block + 1).padStart(2, '0')}</option>`).join('')}</select></div>
      <div><label for="register-property-lot-${index}">Lot</label><input class="form-control" id="register-property-lot-${index}" name="propertyLot" inputmode="numeric" pattern="[0-9]{1,3}" maxlength="3" placeholder="e.g. 19" required></div>
      ${index ? `<button class="btn btn-outline-danger btn-sm" type="button" aria-label="Remove property" data-remove-property><i class="bi bi-trash" aria-hidden="true"></i> Remove</button>` : '<span aria-hidden="true"></span>'}
    </div>`);
}

function propertyMarkup(owner, role) {
  return owner.properties.map((property) => `
    <div class="homeowner-property-item">
      <div><strong>${escapeHTML(propertyLabel(property))}</strong>
        ${property.tenant ? `<small>Tenant: <a href="#residents/households">${escapeHTML(property.tenant)}</a></small>` : ''}
      </div>
      <span class="homeowner-status ${property.occupancy === 'Owner-occupied' ? 'homeowner-status--active' : property.occupancy === 'Vacant' ? 'homeowner-status--inactive' : 'homeowner-status--pending-verification'}">${escapeHTML(property.occupancy)}</span>
    </div>`).join('') || '<p class="text-secondary small mb-0">No property records.</p>';
}

function memberMarkup(owner, member, index, admin) {
  return `<div class="homeowner-member-item">
    <div><strong>${escapeHTML(member.name)}</strong><small>${escapeHTML(member.relation)} · ${escapeHTML(member.role)}</small></div>
    ${admin ? `<div class="homeowner-member-actions"><button class="btn btn-light border btn-sm" type="button" data-edit-member="${index}">Edit</button><button class="btn btn-outline-danger btn-sm" type="button" data-remove-member="${index}">Remove from household</button></div>` : ''}
  </div>`;
}

function renderDetail(owner, role) {
  const title = document.querySelector('[data-homeowner-detail-title]');
  const subtitle = document.querySelector('[data-homeowner-detail-subtitle]');
  const body = document.querySelector('[data-homeowner-detail-body]');
  if (!owner) return;
  title.textContent = `${owner.name} · ${owner.id}`;
  subtitle.textContent = role === 'Treasurer' ? 'Homeowner account' : `${owner.residenceType} · ${propertySummary(owner)}`;
  const admin = canManage(role);
  const treasurer = role === 'Treasurer';
  if (treasurer) {
    body.innerHTML = `<section class="homeowner-detail-section" aria-labelledby="homeowner-treasurer-heading"><header><h3 id="homeowner-treasurer-heading">Account summary</h3></header><div class="homeowner-detail-section-body"><dl class="homeowner-profile-grid"><div><dt>Account</dt><dd>${escapeHTML(owner.id)}</dd></div><div><dt>Dues balance</dt><dd>₱${Number(owner.duesBalance).toFixed(2)}</dd></div></dl><div class="homeowner-dues-note mt-3"><a href="#financial/dues">Open Association Dues &amp; Billing</a></div></div></section>`;
    return;
  }
  const controls = admin
    ? `<div class="homeowner-detail-actions">
        <button class="btn btn-primary btn-sm" type="button" data-edit-profile>Edit profile</button>
        ${owner.residenceType === 'Owner-resident' ? '<button class="btn btn-outline-primary btn-sm" type="button" data-add-household-member>+ Add household member</button>' : ''}
        ${owner.properties.length ? '<button class="btn btn-outline-secondary btn-sm" type="button" data-record-ownership>Record ownership change</button>' : ''}
        ${owner.status === 'Pending verification' ? '<button class="btn btn-success btn-sm" type="button" data-verify-owner>Verify</button><button class="btn btn-outline-warning btn-sm" type="button" data-request-information>Request more information</button>' : ''}
      </div>`
    : '';
  const profile = `<dl class="homeowner-profile-grid">
        <div><dt>Mobile number</dt><dd>${escapeHTML(owner.mobile || 'Not provided')}</dd></div>
        <div><dt>Email</dt><dd>${escapeHTML(owner.email || 'Not provided')}</dd></div>
        <div><dt>Emergency contact</dt><dd>${escapeHTML(owner.emergencyContact || 'Not on file')}</dd></div>
        <div><dt>Registered</dt><dd>${escapeHTML(owner.registeredAt || '—')}</dd></div>
      </dl>`;
  const members = `<section class="homeowner-detail-section" aria-labelledby="homeowner-household-heading"><header><h3 id="homeowner-household-heading">Household members</h3></header><div class="homeowner-detail-section-body">
      ${owner.residenceType === 'Non-resident owner' ? '<p class="small text-secondary mb-0">None on-site. Tenants and their household records are managed in Households &amp; Tenants.</p>' : (activeMembers(owner).map((member) => memberMarkup(owner, member, owner.members.indexOf(member), admin)).join('') || '<p class="small text-secondary mb-0">No household members are recorded.</p>')}
    </div></section>`;
  const linked = `<div class="homeowner-linked-grid">
        <div class="homeowner-linked-item"><small>Dues balance</small><strong>₱${Number(owner.duesBalance).toFixed(2)}</strong><a href="#financial/dues">Association Dues &amp; Billing</a></div>
        <div class="homeowner-linked-item"><small>Open concerns</small><strong>${Number(owner.concerns)} open</strong><a href="#concerns/maintenance">Maintenance Requests</a></div>
        <div class="homeowner-linked-item"><small>Reservations</small><strong>${escapeHTML(owner.reservations)}</strong><a href="#reservations/requests">Reservation Requests</a></div>
        <div class="homeowner-linked-item"><small>Vehicle stickers</small><strong>${escapeHTML(owner.stickers)}</strong><a href="#security/guards">Security &amp; Guard</a></div>
      </div>`;
  const history = `<section class="homeowner-detail-section" aria-labelledby="homeowner-history-heading"><header><h3 id="homeowner-history-heading">Change history</h3></header><div class="homeowner-detail-section-body"><ol class="homeowner-change-history">
      ${owner.history.map((entry) => `<li><strong>${escapeHTML(entry.change)}</strong><small>${escapeHTML(entry.date)} · ${escapeHTML(entry.by)}</small><span>Reason: ${escapeHTML(entry.reason || 'Not provided')}</span></li>`).join('')}
    </ol></div></section>`;
  body.innerHTML = `${controls}
    <div class="homeowner-status mb-3 ${statusClass(owner.status)}">${escapeHTML(owner.status)}</div>
    <section class="homeowner-detail-section" aria-labelledby="homeowner-profile-heading"><header><h3 id="homeowner-profile-heading">Profile</h3></header><div class="homeowner-detail-section-body">${profile}</div></section>
    <section class="homeowner-detail-section" aria-labelledby="homeowner-properties-heading"><header><h3 id="homeowner-properties-heading">Properties owned</h3></header><div class="homeowner-detail-section-body">
      ${propertyMarkup(owner, role)}<p class="homeowner-property-notice">Records are for HOA administration and do not establish legal ownership.</p>
      ${owner.residenceType === 'Non-resident owner' ? '<p class="homeowner-property-notice"><strong>Dues are billed to the property owner.</strong></p>' : ''}
    </div></section>
    ${members}
    <section class="homeowner-detail-section" aria-labelledby="homeowner-linked-heading"><header><h3 id="homeowner-linked-heading">Linked records</h3></header><div class="homeowner-detail-section-body">${linked}</div></section>
    ${history}`;
}

function renderRows(state) {
  const rows = state.mount.querySelector('[data-homeowners-rows]');
  let filtered = state.records.filter((owner) => {
    const searchableContact = state.role === 'Treasurer' ? '' : owner.mobile || '';
    const matchesSearch = `${owner.name} ${owner.id} ${owner.properties.map(propertyLabel).join(' ')} ${searchableContact}`
      .toLocaleLowerCase().includes(state.search.toLocaleLowerCase());
    const matchesStatus = state.status === 'All' || owner.status === state.status;
    const matchesResidence = state.residence === 'All' || owner.residenceType === state.residence;
    return matchesSearch && matchesStatus && matchesResidence;
  });
  if (state.sortKey) {
    filtered.sort((a, b) => String(a[state.sortKey]).localeCompare(String(b[state.sortKey])) * state.sortDirection);
  }
  const pageCount = Math.max(1, Math.ceil(filtered.length / state.pageSize));
  state.page = Math.min(state.page, pageCount - 1);
  const visible = filtered.slice(state.page * state.pageSize, (state.page + 1) * state.pageSize);
  state.mount.querySelectorAll('[data-treasurer-hide]').forEach((column) => column.hidden = state.role === 'Treasurer');
  state.mount.querySelectorAll('[data-treasurer-only]').forEach((column) => column.hidden = state.role !== 'Treasurer');
  rows.innerHTML = visible.length ? visible.map((owner) => `
    <tr>
      <td><span class="homeowner-primary"><strong>${escapeHTML(owner.name)}</strong><small>${escapeHTML(owner.id)}</small></span></td>
      <td data-treasurer-hide>${escapeHTML(owner.residenceType)}</td>
      <td data-treasurer-hide><span class="homeowner-property-cell">${escapeHTML(propertySummary(owner))}${owner.properties.length > 1 ? owner.properties.map(propertyLabel).map((property) => `<small>${escapeHTML(property)}</small>`).join('') : ''}</span></td>
      <td data-treasurer-hide>${escapeHTML(householdSummary(owner))}</td>
      <td data-treasurer-hide><span class="homeowner-status ${statusClass(owner.status)}">${escapeHTML(owner.status)}</span></td>
      <td data-treasurer-only hidden>₱${Number(owner.duesBalance).toFixed(2)}</td>
      <td class="text-end"><button type="button" class="btn btn-sm btn-light border" data-view-homeowner="${escapeHTML(owner.id)}"><i class="bi bi-eye me-1" aria-hidden="true"></i>View</button></td>
    </tr>`).join('')     : `<tr><td class="empty-table-state" colspan="${state.role === 'Treasurer' ? 3 : 6}"><i class="bi bi-search" aria-hidden="true"></i><strong>No matching homeowners</strong><span>Adjust your search or filters and try again.</span></td></tr>`;
  const start = visible.length ? state.page * state.pageSize + 1 : 0;
  const end = state.page * state.pageSize + visible.length;
  state.mount.querySelector('[data-homeowners-count]').textContent = `Showing ${start}-${end} of ${filtered.length} records`;
  state.mount.querySelector('[data-homeowners-page]').textContent = `${state.page + 1} / ${pageCount}`;
  state.mount.querySelector('[data-homeowners-prev]').closest('.page-item').classList.toggle('disabled', state.page === 0);
  state.mount.querySelector('[data-homeowners-next]').closest('.page-item').classList.toggle('disabled', state.page >= pageCount - 1);
}

function renderAccess(state) {
  const message = state.mount.querySelector('[data-homeowners-access]');
  const workspace = state.mount.querySelector('[data-homeowners-workspace]');
  const roleMessage = state.mount.querySelector('[data-homeowners-role-message]');
  const registerButton = state.mount.querySelector('[data-register-homeowner]');
  const blocked = state.role === 'Security' || state.role === 'Maintenance';
  const resident = state.role === 'Resident';
  workspace.hidden = blocked || resident;
  roleMessage.hidden = !resident;
  roleMessage.innerHTML = resident ? '<div><span class="module-summary-icon tint-blue"><i class="bi bi-person-circle" aria-hidden="true"></i></span><h2>You can view your own profile in your resident account.</h2><p class="text-secondary mb-0">Homeowner records are not available in this preview.</p></div>' : '';
  message.hidden = !blocked;
  message.textContent = blocked ? "You don't have access to homeowner records." : '';
  registerButton.hidden = !canManage(state.role);
  state.mount.querySelector('[data-export-homeowners]').hidden = !canManage(state.role);
  state.mount.querySelectorAll('[data-treasurer-hide]').forEach((element) => element.hidden = state.role === 'Treasurer');
  state.mount.querySelectorAll('[data-treasurer-only]').forEach((element) => element.hidden = state.role !== 'Treasurer');
  state.mount.querySelector('.homeowners-summary').hidden = state.role === 'Treasurer';
  if (!blocked && !resident) renderRows(state);
}

function openDetail(state, owner) {
  state.selectedId = owner.id;
  renderDetail(owner, state.role);
  state.drawer.show();
}

function setAction(state, kind, owner, memberIndex = null) {
  state.action = { kind, ownerId: owner.id, memberIndex };
  const title = state.actionTitle;
  const body = state.actionBody;
  const submit = state.actionSubmit;
  const member = memberIndex === null ? null : owner.members[memberIndex];
  const fields = {
    edit: {
      title: 'Edit homeowner profile', button: 'Save profile',
      body: `<div class="homeowner-action-fields">
        <div><label class="form-label" for="edit-owner-name">Full name</label><input class="form-control" id="edit-owner-name" name="name" value="${escapeHTML(owner.name)}" maxlength="120" required></div>
        <div><label class="form-label" for="edit-owner-mobile">Mobile number</label><input class="form-control" id="edit-owner-mobile" name="mobile" type="tel" value="${escapeHTML(owner.mobile || '')}" required></div>
        <div><label class="form-label" for="edit-owner-email">Email</label><input class="form-control" id="edit-owner-email" name="email" type="email" value="${escapeHTML(owner.email || '')}" maxlength="190"></div>
        <div><label class="form-label" for="edit-owner-emergency">Emergency contact</label><input class="form-control" id="edit-owner-emergency" name="emergencyContact" value="${escapeHTML(owner.emergencyContact || '')}" maxlength="120"></div>
      </div>`,
    },
    member: {
      title: 'Add household member', button: 'Add member',
      body: `<div class="homeowner-action-fields">
        <div><label class="form-label" for="member-name">Full name</label><input class="form-control" id="member-name" name="name" maxlength="120" required></div>
        <div><label class="form-label" for="member-relation">Relationship</label><input class="form-control" id="member-relation" name="relation" maxlength="50" placeholder="e.g. Spouse, Child" required></div>
        <div><label class="form-label" for="member-role">Role</label><select class="form-select" id="member-role" name="role" required><option>Member</option><option>Household head</option></select></div>
        <div><label class="form-label" for="member-birth-date">Date of birth (optional)</label><input class="form-control" id="member-birth-date" name="birthDate" type="date"></div>
        <div><label class="form-label" for="member-mobile">Mobile number (optional)</label><input class="form-control" id="member-mobile" name="phone" type="tel" placeholder="+63 917 555 0142"></div>
      </div>`,
    },
    ownership: {
      title: 'Record ownership change', button: 'Record change',
      body: `<div class="homeowner-action-fields">
        <div><label class="form-label" for="ownership-property">Property</label><select class="form-select" id="ownership-property" name="property" required>${owner.properties.map((property, index) => `<option value="${index}">${escapeHTML(propertyLabel(property))}</option>`).join('')}</select></div>
        <div><label class="form-label" for="ownership-existing-owner">New owner (existing record, optional)</label><select class="form-select" id="ownership-existing-owner" name="existingOwner"><option value="">Enter a new owner below</option>${state.records.filter((record) => record.id !== owner.id).map((record) => `<option value="${escapeHTML(record.id)}">${escapeHTML(record.name)} · ${escapeHTML(record.id)}</option>`).join('')}</select></div>
        <div><label class="form-label" for="ownership-new-owner">New owner name</label><input class="form-control" id="ownership-new-owner" name="newOwner" maxlength="120" placeholder="Required for a new owner"></div>
        <div><label class="form-label" for="ownership-date">Effective date</label><input class="form-control" id="ownership-date" name="date" type="date" value="${dashboardData.today}" required></div>
        <div><label class="form-label" for="ownership-reason">Reason (required)</label><textarea class="form-control" id="ownership-reason" name="reason" rows="3" maxlength="500" required></textarea></div>
      </div>`,
    },
    verify: {
      title: 'Verify homeowner record?', button: 'Verify record',
      body: `<p>Confirm that the submitted homeowner record has been reviewed by authorized personnel.</p><div class="homeowner-action-fields"><div><label class="form-label" for="verify-reason">Verification note (required)</label><textarea class="form-control" id="verify-reason" name="reason" rows="3" maxlength="500" required></textarea></div></div>`,
    },
    request: {
      title: 'Request more information', button: 'Send request',
      body: `<p>Record the information needed before verification.</p><div class="homeowner-action-fields"><div><label class="form-label" for="request-info-reason">Request details (required)</label><textarea class="form-control" id="request-info-reason" name="reason" rows="3" maxlength="500" required></textarea></div></div>`,
    },
    remove: {
      title: `Remove ${member ? escapeHTML(member.name) : 'member'} from household?`, button: 'Confirm removal',
      body: `<p>This keeps the historical record and removes the person from the active household roster.</p><div><label class="form-label" for="remove-member-reason">Reason (required)</label><textarea class="form-control" id="remove-member-reason" name="reason" rows="3" maxlength="500" required></textarea></div>`,
    },
    memberEdit: {
      title: 'Edit household member', button: 'Save member',
      body: `<div class="homeowner-action-fields">
        <div><label class="form-label" for="member-edit-name">Full name</label><input class="form-control" id="member-edit-name" name="name" value="${escapeHTML(member?.name)}" maxlength="120" required></div>
        <div><label class="form-label" for="member-edit-relation">Relationship</label><input class="form-control" id="member-edit-relation" name="relation" value="${escapeHTML(member?.relation)}" maxlength="50" required></div>
        <div><label class="form-label" for="member-edit-role">Role</label><select class="form-select" id="member-edit-role" name="role"><option${member?.role === 'Household head' ? ' selected' : ''}>Household head</option><option${member?.role === 'Member' ? ' selected' : ''}>Member</option></select></div>
        <div><label class="form-label" for="member-edit-phone">Mobile number (optional)</label><input class="form-control" id="member-edit-phone" name="phone" value="${escapeHTML(member?.phone || '')}" type="tel"></div>
        <div><label class="form-label" for="member-edit-reason">Reason (required)</label><textarea class="form-control" id="member-edit-reason" name="reason" rows="2" maxlength="300" required></textarea></div>
      </div>`,
    },
  }[kind];
  if (!fields) throw new Error(`Unknown homeowner action: ${kind}.`);
  title.textContent = fields.title;
  body.innerHTML = fields.body;
  submit.textContent = fields.button;
  state.actionModal.show();
}

function applyAction(state, form) {
  const { kind, ownerId, memberIndex } = state.action;
  const owner = state.records.find((record) => record.id === ownerId);
  if (!owner) return;
  const values = Object.fromEntries(new FormData(form).entries());
  if (['ownership', 'verify', 'request', 'remove', 'memberEdit'].includes(kind) && !String(values.reason || '').trim()) {
    form.elements.reason.setCustomValidity('A reason is required.');
    form.elements.reason.reportValidity();
    form.elements.reason.setCustomValidity('');
    return;
  }
  if (kind === 'edit') {
    const phone = normalizePhone(String(values.mobile || ''));
    if (!/^\+63\d{10}$/.test(phone)) {
      form.elements.mobile.setCustomValidity('Enter a mobile number with +63 followed by 10 digits.');
      form.reportValidity();
      form.elements.mobile.setCustomValidity('');
      return;
    }
    Object.assign(owner, { name: String(values.name).trim(), mobile: phone, email: String(values.email || '').trim(), emergencyContact: String(values.emergencyContact || '').trim() });
    addHistory(owner, 'Homeowner profile updated', 'Contact and profile details updated by Maria Lopez.');
  } else if (kind === 'member' || kind === 'memberEdit') {
    if (values.role === 'Household head' && activeMembers(owner).some((item, index) => item.role === 'Household head' && (kind === 'member' || index !== memberIndex))) {
      form.elements.role.setCustomValidity('This household already has a household head.');
      form.reportValidity();
      form.elements.role.setCustomValidity('');
      return;
    }
    if (kind === 'member') {
      owner.members.push({ name: String(values.name).trim(), relation: String(values.relation).trim(), role: values.role, birthDate: values.birthDate || '', phone: String(values.phone || '').trim() });
      owner.householdCount = activeMembers(owner).length;
      addHistory(owner, `Household member added: ${String(values.name).trim()}`, 'Added by Maria Lopez.');
    } else {
      const target = owner.members[memberIndex];
      Object.assign(target, { name: String(values.name).trim(), relation: String(values.relation).trim(), role: values.role, phone: String(values.phone || '').trim() });
      owner.householdCount = activeMembers(owner).length;
      addHistory(owner, `Household member updated: ${target.name}`, String(values.reason).trim());
    }
  } else if (kind === 'remove') {
    const target = owner.members[memberIndex];
    target.removedAt = auditDate();
    target.removedReason = String(values.reason).trim();
    owner.householdCount = activeMembers(owner).length;
    addHistory(owner, `Removed ${target.name} from household`, target.removedReason);
  } else if (kind === 'verify') {
    owner.status = 'Active';
    addHistory(owner, 'Homeowner record verified by Maria Lopez', String(values.reason).trim());
  } else if (kind === 'request') {
    addHistory(owner, 'More information requested', String(values.reason).trim());
  } else if (kind === 'ownership') {
    const propertyIndex = Number(values.property);
    const property = owner.properties[propertyIndex];
    const targetOwnerId = String(values.existingOwner || '');
    const newOwnerName = String(values.newOwner || '').trim();
    if (!targetOwnerId && !newOwnerName) {
      form.elements.newOwner.setCustomValidity('Choose an existing homeowner or enter the new owner name.');
      form.reportValidity();
      form.elements.newOwner.setCustomValidity('');
      return;
    }
    const date = String(values.date);
    const reason = String(values.reason).trim();
    const previousLabel = propertyLabel(property);
    owner.properties.splice(propertyIndex, 1);
    const target = targetOwnerId ? state.records.find((record) => record.id === targetOwnerId) : null;
    if (target) {
      target.properties.push(property);
      target.residenceType = target.properties.some((item) => item.occupancy === 'Owner-occupied') ? 'Owner-resident' : 'Non-resident owner';
      addHistory(target, `Ownership recorded for ${previousLabel}`, `Previous owner: ${owner.name}. ${reason}`);
    } else {
      const sequence = Math.max(...state.records.map((record) => Number(record.id.replace('AG-', '')) || 0)) + 1;
      const created = {
        id: `AG-${String(sequence).padStart(3, '0')}`, name: newOwnerName,
        residenceType: 'Non-resident owner', status: 'Pending verification',
        properties: [property], householdCount: 0, mobile: '', email: '', emergencyContact: '',
        registeredAt: date, duesBalance: owner.duesBalance, concerns: 0, reservations: '0 pending',
        stickers: '0 active', members: [], history: [],
      };
      addHistory(created, `Ownership recorded for ${previousLabel}`, `Previous owner: ${owner.name}. ${reason}`);
      state.records.push(created);
    }
    addHistory(owner, `Ownership change recorded for ${previousLabel}`, `${date}: ${reason}`);
    if (!owner.properties.length) owner.status = 'Inactive';
  }
  renderRows(state);
  const selected = state.records.find((record) => record.id === state.selectedId);
  if (selected) renderDetail(selected, state.role);
  state.actionModal.hide();
  window.kkToast(kind === 'verify' ? 'Homeowner record verified.' : 'Homeowner record updated.', 'success');
}

function addRegisterMemberRow(container, index) {
  container.insertAdjacentHTML('beforeend', `
    <div class="homeowner-register-member-row" data-register-member-row>
      <div><label for="register-member-name-${index}">Name</label><input class="form-control" id="register-member-name-${index}" name="memberName" maxlength="120" required></div>
      <div><label for="register-member-relation-${index}">Relationship</label><input class="form-control" id="register-member-relation-${index}" name="memberRelation" maxlength="50" placeholder="e.g. Spouse" required></div>
      <button class="btn btn-outline-danger btn-sm" type="button" aria-label="Remove household member" data-remove-register-member><i class="bi bi-trash" aria-hidden="true"></i> Remove</button>
    </div>`);
}

function initModule() {
  const mount = document.querySelector('[data-module-view]');
  const state = {
    mount, records: homeownerRecords, page: 0, pageSize: 5, search: '', status: 'All', residence: 'All',
    sortKey: '', sortDirection: 1, role: 'Community Admin', selectedId: '', action: null,
    drawer: bootstrap.Offcanvas.getOrCreateInstance(mount.querySelector('#homeowner-detail-drawer')),
    registerModal: bootstrap.Modal.getOrCreateInstance(mount.querySelector('#homeowner-register-modal')),
    actionModal: bootstrap.Modal.getOrCreateInstance(mount.querySelector('#homeowner-action-modal')),
    actionTitle: mount.querySelector('[data-action-title]'),
    actionBody: mount.querySelector('[data-action-body]'),
    actionSubmit: mount.querySelector('[data-action-submit]'),
  };
  const registerForm = mount.querySelector('[data-register-form]');
  const actionForm = mount.querySelector('[data-homeowner-action-form]');
  const registerProperties = mount.querySelector('[data-register-properties]');
  const registerMembers = mount.querySelector('[data-register-members]');
  let nextPropertyRow = 0;
  let nextRegisterMember = 0;
  addRegisterPropertyRow(registerProperties, nextPropertyRow++);

  mount.querySelector('[data-homeowners-role]').addEventListener('change', (event) => {
    state.role = event.target.value;
    state.search = '';
    state.status = 'All';
    state.residence = 'All';
    state.page = 0;
    mount.querySelector('[data-homeowners-search]').value = '';
    mount.querySelector('[data-homeowners-status]').value = 'All';
    mount.querySelector('[data-homeowners-residence]').value = 'All';
    renderAccess(state);
    if (state.role !== 'Community Admin') {
      state.registerModal.hide();
      state.actionModal.hide();
    }
    if (state.selectedId) {
      if (['Security', 'Maintenance', 'Resident'].includes(state.role)) {
        state.drawer.hide();
        state.selectedId = '';
      } else {
        const owner = state.records.find((record) => record.id === state.selectedId);
        if (owner) renderDetail(owner, state.role);
      }
    }
  });
  mount.querySelector('[data-homeowners-search]').addEventListener('input', (event) => { state.search = event.target.value.trim(); state.page = 0; renderRows(state); });
  mount.querySelector('[data-homeowners-status]').addEventListener('change', (event) => { state.status = event.target.value; state.page = 0; renderRows(state); });
  mount.querySelector('[data-homeowners-residence]').addEventListener('change', (event) => { state.residence = event.target.value; state.page = 0; renderRows(state); });
  mount.querySelector('[data-clear-homeowners]').addEventListener('click', () => {
    state.search = ''; state.status = 'All'; state.residence = 'All'; state.page = 0;
    mount.querySelector('[data-homeowners-search]').value = '';
    mount.querySelector('[data-homeowners-status]').value = 'All';
    mount.querySelector('[data-homeowners-residence]').value = 'All';
    renderRows(state);
  });
  mount.querySelectorAll('[data-sort-homeowners]').forEach((button) => button.addEventListener('click', () => {
    const key = button.dataset.sortHomeowners;
    state.sortDirection = state.sortKey === key ? -state.sortDirection : 1;
    state.sortKey = key;
    renderRows(state);
  }));
  mount.querySelector('[data-homeowners-prev]').addEventListener('click', () => { if (state.page > 0) { state.page -= 1; renderRows(state); } });
  mount.querySelector('[data-homeowners-next]').addEventListener('click', () => { state.page += 1; renderRows(state); });
  mount.querySelector('[data-export-homeowners]').addEventListener('click', () => {
    const header = ['Homeowner', 'Account', 'Residence', 'Properties', 'Household', 'Status'];
    const rows = state.records.map((owner) => [owner.name, owner.id, owner.residenceType, owner.properties.map(propertyLabel).join('; '), householdSummary(owner), owner.status]);
    const csv = [header, ...rows].map((row) => row.map((field) => {
      const value = String(field);
      const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
      return `"${safe.replaceAll('"', '""')}"`;
    }).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url; link.download = 'homeowners-residents.csv'; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  });

  mount.addEventListener('click', (event) => {
    const view = event.target.closest('[data-view-homeowner]');
    if (view) {
      const owner = state.records.find((record) => record.id === view.dataset.viewHomeowner);
      if (owner) openDetail(state, owner);
      return;
    }
    const drawerBody = event.target.closest('[data-homeowner-detail-body]');
    if (!drawerBody) return;
    const owner = state.records.find((record) => record.id === state.selectedId);
    if (!owner) return;
    if (event.target.closest('[data-edit-profile]')) setAction(state, 'edit', owner);
    else if (event.target.closest('[data-add-household-member]')) setAction(state, 'member', owner);
    else if (event.target.closest('[data-record-ownership]')) setAction(state, 'ownership', owner);
    else if (event.target.closest('[data-verify-owner]')) setAction(state, 'verify', owner);
    else if (event.target.closest('[data-request-information]')) setAction(state, 'request', owner);
    else if (event.target.closest('[data-edit-member]')) setAction(state, 'memberEdit', owner, Number(event.target.closest('[data-edit-member]').dataset.editMember));
    else if (event.target.closest('[data-remove-member]')) setAction(state, 'remove', owner, Number(event.target.closest('[data-remove-member]').dataset.removeMember));
  });

  actionForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const mobile = actionForm.querySelector('[name="mobile"]');
    const requiredNames = state.action?.kind === 'edit' ? ['name']
      : state.action?.kind === 'member' || state.action?.kind === 'memberEdit' ? ['name', 'relation'] : [];
    if (!validateTrimmedFields(actionForm, requiredNames)) return;
    if (state.action?.kind === 'edit' && mobile) {
      mobile.setCustomValidity(/^\+63\d{10}$/.test(normalizePhone(mobile.value)) ? '' : 'Enter a mobile number with +63 followed by 10 digits.');
      if (!mobile.checkValidity()) { mobile.reportValidity(); return; }
      mobile.setCustomValidity('');
    }
    if (!actionForm.reportValidity()) return;
    applyAction(state, actionForm);
  });

  mount.querySelector('[data-register-homeowner]').addEventListener('click', () => {
    registerForm.reset();
    registerProperties.innerHTML = '';
    nextPropertyRow = 0;
    addRegisterPropertyRow(registerProperties, nextPropertyRow++);
    registerMembers.innerHTML = '';
    nextRegisterMember = 0;
    mount.querySelector('[data-register-members-section]').hidden = true;
    mount.querySelector('[data-register-error]').hidden = true;
    mount.querySelector('[data-register-property-error]').hidden = true;
    state.registerModal.show();
  });
  mount.querySelector('[data-add-property]').addEventListener('click', () => {
    addRegisterPropertyRow(registerProperties, nextPropertyRow++);
  });
  mount.querySelector('[data-register-residence]').addEventListener('change', (event) => {
    const isResident = event.target.value === 'Owner-resident';
    mount.querySelector('[data-register-members-section]').hidden = !isResident;
    if (!isResident) {
      registerMembers.innerHTML = '';
      nextRegisterMember = 0;
    }
  });
  mount.querySelector('[data-add-register-member]').addEventListener('click', () => {
    addRegisterMemberRow(registerMembers, nextRegisterMember++);
  });
  mount.addEventListener('click', (event) => {
    if (event.target.closest('[data-remove-property]')) {
      if (registerProperties.querySelectorAll('[data-register-property-row]').length > 1) event.target.closest('[data-register-property-row]').remove();
    }
    if (event.target.closest('[data-remove-register-member]')) event.target.closest('[data-register-member-row]').remove();
  });

  registerForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const error = mount.querySelector('[data-register-error]');
    const propertyError = mount.querySelector('[data-register-property-error]');
    const mobile = registerForm.elements.mobile;
    if (!validateTrimmedFields(registerForm, ['name'])) return;
    mobile.setCustomValidity(/^\+63\d{10}$/.test(normalizePhone(mobile.value)) ? '' : 'Enter a mobile number with +63 followed by 10 digits.');
    if (!registerForm.reportValidity()) { mobile.setCustomValidity(''); return; }
    mobile.setCustomValidity('');
    const blocks = [...registerForm.querySelectorAll('[name="propertyBlock"]')].map((field) => field.value);
    const lots = [...registerForm.querySelectorAll('[name="propertyLot"]')].map((field) => String(field.value).padStart(2, '0'));
    if (!blocks.length || blocks.some((block) => !block) || lots.some((lot) => !lot)) {
      propertyError.textContent = 'Add at least one property with a block and lot.';
      propertyError.hidden = false;
      return;
    }
    const properties = blocks.map((block, index) => ({ block, lot: lots[index], occupancy: registerForm.elements.residenceType.value === 'Owner-resident' ? 'Owner-occupied' : 'Vacant' }));
    const existing = new Set(state.records.flatMap((owner) => owner.properties.map(propertyKey)));
    const propertyKeys = properties.map(propertyKey);
    if (propertyKeys.some((key) => existing.has(key)) || new Set(propertyKeys).size !== propertyKeys.length) {
      error.textContent = 'This property already has a registered owner. Use Record ownership change.';
      error.hidden = false;
      return;
    }
    const sequence = Math.max(...state.records.map((owner) => Number(owner.id.replace('AG-', '')) || 0)) + 1;
    const name = String(registerForm.elements.name.value).trim();
    const isResident = registerForm.elements.residenceType.value === 'Owner-resident';
    const members = isResident ? [
      { name, relation: 'Self', role: 'Household head', phone: normalizePhone(mobile.value) },
      ...[...registerForm.querySelectorAll('[name="memberName"]')].map((field, index) => ({
        name: field.value.trim(),
        relation: registerForm.querySelectorAll('[name="memberRelation"]')[index].value.trim(),
        role: 'Member',
        phone: '',
      })),
    ] : [];
    if (members.some((member) => !member.name || !member.relation)) {
      error.textContent = 'Enter a name and relationship for each household member.';
      error.hidden = false;
      return;
    }
    const owner = {
      id: `AG-${String(sequence).padStart(3, '0')}`, name, residenceType: registerForm.elements.residenceType.value,
      status: 'Pending verification', properties, householdCount: members.length,
      mobile: normalizePhone(mobile.value), email: String(registerForm.elements.email.value || '').trim(),
      emergencyContact: String(registerForm.elements.emergencyContact.value || '').trim() || 'Not on file',
      registeredAt: auditDate(), duesBalance: 0, concerns: 0, reservations: '0 pending', stickers: '0 active',
      members, history: [],
    };
    addHistory(owner, 'Homeowner profile submitted', 'Awaiting authorized verification.');
    state.records.unshift(owner);
    renderRows(state);
    state.registerModal.hide();
    window.kkToast('Homeowner registered. Pending verification.', 'success');
  });

  renderAccess(state);
}

export { initModule };
