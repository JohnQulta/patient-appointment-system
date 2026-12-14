window.ClinicApp = window.ClinicApp || {};
window.ClinicApp.Views = window.ClinicApp.Views || {};

window.ClinicApp.Views.Admin = (() => {
  function renderRefundsTab() {
    const { Store, I18n, Icons, App } = window.ClinicApp;
    const t = k => I18n.t(k);
    const list = Store.getState().appointments.filter(a => ['REFUND_PENDING', 'REFUNDED'].includes(a.status));

    return `
      <div class="card-header" style="margin-bottom:14px;">
        <div>
          <h2 class="card-title">${t('adminRefundsTitle')}</h2>
          <p class="card-subtitle">${t('adminRefundsSub')}</p>
        </div>
      </div>

      ${list.length === 0 ? `
        <div class="card empty-state">
          <div class="empty-state-icon">${Icons.checkCircle(26)}</div>
          <div>${t('noPendingPayments')}</div>
        </div>
      ` : `
        <div class="list-stack">
          ${list.map(a => {
            const pat = Store.getUserById(a.patientId);
            const doc = Store.getUserById(a.doctorId);
            const r = a.refund || { percent: 100, amount: a.fee, payoutTarget: pat ? pat.phone : '' };
            return `
              <div class="appt-card">
                <div class="appt-top">
                  <div>
                    <div style="font-weight:800;font-size:16px;">${Store.displayName(pat)}</div>
                    <div style="font-size:13px;color:var(--text-muted);">${Store.displayName(doc)} • ${a.date} ${a.time}</div>
                  </div>
                  ${App.statusBadge(a.status)}
                </div>

                <div class="appt-meta">
                  <span style="font-weight:800;color:var(--purple);">${r.percent}% (${r.amount} ${t('egp')})</span>
                  <span>${Icons.phone(14)} Payout: <strong dir="ltr">${r.payoutTarget}</strong></span>
                </div>

                <div class="appt-actions">
                  <button class="btn btn-secondary btn-sm" data-copy-payout="${r.payoutTarget}">${Icons.copy(14)} ${t('oneTapCopy')}</button>
                  ${a.status === 'REFUND_PENDING' ? `
                    <button class="btn btn-success btn-sm" data-mark-refunded="${a.id}">${Icons.checkCircle(15)} ${t('markRefunded')}</button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  function renderStaffTab() {
    const { Store, I18n, Icons } = window.ClinicApp;
    const t = k => I18n.t(k);
    const staff = Store.getState().users.filter(u => ['doctor', 'receptionist', 'nurse'].includes(u.role));

    return `
      <div class="card-header" style="margin-bottom:14px;">
        <div>
          <h2 class="card-title">${t('adminStaffTitle')}</h2>
          <p class="card-subtitle">${t('adminStaffSub')}</p>
        </div>
        <button class="btn btn-primary btn-sm" id="open-add-staff-btn">${Icons.plus(15)} ${t('addStaffBtn')}</button>
      </div>

      <div class="list-stack">
        ${staff.map(s => `
          <div class="appt-card">
            <div class="appt-top">
              <div>
                <div style="font-weight:800;font-size:15.5px;">${Store.displayName(s)}</div>
                <div style="font-size:13px;color:var(--text-muted);">${s.email} • ${s.phone}</div>
              </div>
              <span class="badge badge-completed">${t('role_' + s.role)}</span>
            </div>
            ${s.role === 'doctor' ? `
              <div class="appt-meta">
                <span>${t('specialtyNames')[s.specialtyId] || ''}</span>
                <span>${t('roomLabel')} ${s.room || '-'}</span>
                <span>${s.fee} ${t('egp')}</span>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderHoursTab() {
    const { Store, I18n, Icons } = window.ClinicApp;
    const t = k => I18n.t(k);
    const doctors = Store.getState().users.filter(u => u.role === 'doctor');

    return `
      <div class="card-header" style="margin-bottom:14px;">
        <div>
          <h2 class="card-title">${t('adminHoursTitle')}</h2>
          <p class="card-subtitle">${t('adminHoursSub')}</p>
        </div>
      </div>

      <div class="list-stack">
        ${doctors.map(doc => `
          <div class="card" data-doc-hours-card="${doc.id}">
            <div class="appt-top" style="margin-bottom:12px;">
              <div>
                <div style="font-weight:800;font-size:16px;">${Store.displayName(doc)}</div>
                <div style="font-size:13px;color:var(--text-muted);">${t('specialtyNames')[doc.specialtyId] || ''} • ${t('roomLabel')} ${doc.room || '-'}</div>
              </div>
              <button class="btn btn-primary btn-sm" data-save-hours="${doc.id}">${Icons.check(15)} ${t('saveHours')}</button>
            </div>

            <div class="form-group">
              <div class="day-toggles">
                ${[0, 1, 2, 3, 4, 5, 6].map(d => `
                  <button type="button" class="day-pill ${(doc.workingDays || []).includes(d) ? 'on' : ''}" data-toggle-day="${d}" data-doc-id="${doc.id}">
                    ${t('days')[d]}
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="form-row">
              <div class="form-group" style="margin:0;">
                <label class="form-label">Start Hour (24h)</label>
                <input class="form-control" type="number" min="7" max="20" data-start-hour="${doc.id}" value="${doc.startHour || 10}" />
              </div>
              <div class="form-group" style="margin:0;">
                <label class="form-label">End Hour (24h)</label>
                <input class="form-control" type="number" min="8" max="22" data-end-hour="${doc.id}" value="${doc.endHour || 16}" />
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderApptsTab() {
    const { Store, I18n, Icons, App } = window.ClinicApp;
    const t = k => I18n.t(k);
    const appts = [...Store.getState().appointments].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    return `
      <div class="card-header" style="margin-bottom:14px;">
        <div>
          <h2 class="card-title">${t('adminApptsTitle')}</h2>
          <p class="card-subtitle">${t('adminApptsSub')}</p>
        </div>
        <button class="btn btn-primary btn-sm" id="open-manual-appt-btn">${Icons.plus(15)} ${t('addManualAppt')}</button>
      </div>

      <div class="list-stack">
        ${appts.map(a => {
          const pat = Store.getUserById(a.patientId);
          const doc = Store.getUserById(a.doctorId);
          return `
            <div class="appt-card">
              <div class="appt-top">
                <div>
                  <div style="font-weight:800;font-size:15.5px;">${Store.displayName(pat)} → ${Store.displayName(doc)}</div>
                  <div style="font-size:13px;color:var(--text-muted);">${a.date} • ${a.time} • ${a.fee} ${t('egp')}</div>
                </div>
                ${App.statusBadge(a.status)}
              </div>
              ${!['CANCELLED', 'REFUNDED', 'REJECTED'].includes(a.status) ? `
                <div class="appt-actions">
                  <button class="btn btn-danger-soft btn-sm" data-admin-cancel="${a.id}">${Icons.xCircle(15)} ${t('cancel')}</button>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function openAddStaffModal() {
    const { Store, I18n, Icons, App } = window.ClinicApp;
    const t = k => I18n.t(k);
    const specs = Store.getState().specialties;

    App.openModal(`
      <div class="modal-header">
        <h3 class="card-title">${t('addStaffBtn')}</h3>
        <button class="icon-btn" data-close-modal>${Icons.x(18)}</button>
      </div>
      <div class="modal-body">
        <form id="add-staff-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${t('fullName')} *</label>
              <input class="form-control" name="name" required />
            </div>
            <div class="form-group">
              <label class="form-label">Role *</label>
              <select class="form-control" name="role" id="staff-role-select">
                <option value="doctor">${t('role_doctor')}</option>
                <option value="receptionist">${t('role_receptionist')}</option>
                <option value="nurse">${t('role_nurse')}</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${t('email')} *</label>
              <input class="form-control" type="email" name="email" required />
            </div>
            <div class="form-group">
              <label class="form-label">${t('phone')} *</label>
              <input class="form-control" name="phone" required />
            </div>
          </div>
          <div id="doc-extra-fields">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">${t('step2')}</label>
                <select class="form-control" name="specialtyId">
                  ${specs.map(s => `<option value="${s.id}">${t('specialtyNames')[s.id]}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">${t('consultationFee')} (${t('egp')})</label>
                <input class="form-control" type="number" name="fee" value="350" />
              </div>
            </div>
          </div>
          <div class="modal-footer" style="padding:14px 0 0;">
            <button type="button" class="btn btn-secondary" data-close-modal>${t('cancel')}</button>
            <button type="submit" class="btn btn-primary">${t('save')}</button>
          </div>
        </form>
      </div>
    `);

    const roleSel = document.querySelector('#staff-role-select');
    const docExtra = document.querySelector('#doc-extra-fields');
    roleSel.addEventListener('change', () => {
      docExtra.style.display = roleSel.value === 'doctor' ? 'block' : 'none';
    });

    document.querySelector('#add-staff-form').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const role = fd.get('role');
      const staff = {
        id: `u-${role.slice(0, 3)}-${Date.now().toString().slice(-4)}`,
        role,
        name: fd.get('name').trim(),
        nameAr: fd.get('name').trim(),
        email: fd.get('email').trim().toLowerCase(),
        phone: fd.get('phone').trim(),
        password: 'password123'
      };
      if (role === 'doctor') {
        staff.specialtyId = fd.get('specialtyId');
        staff.fee = Number(fd.get('fee')) || 350;
        staff.room = String(100 + Math.floor(Math.random() * 200));
        staff.experience = 6;
        staff.workingDays = [0, 1, 2, 3, 4];
        staff.startHour = 10;
        staff.endHour = 16;
      }
      Store.getState().users.push(staff);
      Store.saveState();
      App.closeModal();
      App.toast(t('staffCreatedToast'), 'success');
      App.render();
    });
  }

  function openManualApptModal() {
    const { Store, I18n, Icons, App } = window.ClinicApp;
    const t = k => I18n.t(k);
    const patients = Store.getState().users.filter(u => u.role === 'patient');
    const doctors = Store.getState().users.filter(u => u.role === 'doctor');

    App.openModal(`
      <div class="modal-header">
        <h3 class="card-title">${t('addManualAppt')}</h3>
        <button class="icon-btn" data-close-modal>${Icons.x(18)}</button>
      </div>
      <div class="modal-body">
        <form id="manual-appt-form">
          <div class="form-group">
            <label class="form-label">${t('role_patient')}</label>
            <select class="form-control" name="patientId">
              ${patients.map(p => `<option value="${p.id}">${Store.displayName(p)} (${p.phone})</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">${t('role_doctor')}</label>
            <select class="form-control" name="doctorId">
              ${doctors.map(d => `<option value="${d.id}">${Store.displayName(d)} — ${d.fee} ${t('egp')}</option>`).join('')}
            </select>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Date</label>
              <input class="form-control" type="date" name="date" value="${Store.isoDateOffset(1)}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Time</label>
              <input class="form-control" type="time" name="time" value="12:00" required />
            </div>
          </div>
          <div class="modal-footer" style="padding:14px 0 0;">
            <button type="button" class="btn btn-secondary" data-close-modal>${t('cancel')}</button>
            <button type="submit" class="btn btn-primary">${t('save')}</button>
          </div>
        </form>
      </div>
    `);

    document.querySelector('#manual-appt-form').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const doc = Store.getUserById(fd.get('doctorId'));
      Store.getState().appointments.unshift({
        id: 'apt-' + Date.now().toString().slice(-5),
        patientId: fd.get('patientId'),
        doctorId: doc.id,
        specialtyId: doc.specialtyId,
        date: fd.get('date'),
        time: fd.get('time'),
        fee: doc.fee,
        status: 'CONFIRMED',
        remindersScheduled: true,
        createdAt: new Date().toISOString()
      });
      Store.saveState();
      App.closeModal();
      App.toast(t('paymentApprovedToast'), 'success');
      App.render();
    });
  }

  function render(tab) {
    if (tab === 'adminStaff') return renderStaffTab();
    if (tab === 'adminHours') return renderHoursTab();
    if (tab === 'adminAppts') return renderApptsTab();
    return renderRefundsTab();
  }

  function bind(root) {
    const { Store, I18n, App } = window.ClinicApp;
    const t = k => I18n.t(k);

    root.querySelectorAll('[data-copy-payout]').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.copyPayout;
        if (navigator.clipboard) navigator.clipboard.writeText(val).catch(() => {});
        App.toast(`${t('copied')} ${val}`, 'success');
      });
    });

    root.querySelectorAll('[data-mark-refunded]').forEach(btn => {
      btn.addEventListener('click', () => {
        const appt = Store.getState().appointments.find(a => a.id === btn.dataset.markRefunded);
        if (!appt) return;
        appt.status = 'REFUNDED';
        const r = appt.refund || { percent: 100, amount: appt.fee, payoutTarget: '' };
        Store.addNotification({
          userId: appt.patientId,
          type: 'refunded',
          titleEn: 'Refund Transferred',
          titleAr: 'تم تحويل مبلغ الاسترداد',
          bodyEn: `Your ${r.percent}% refund (${r.amount} EGP) has been sent to ${r.payoutTarget}.`,
          bodyAr: `تم تحويل مبلغ الاسترداد (${r.percent}% - ${r.amount} ج.م) إلى ${r.payoutTarget}.`
        });
        Store.saveState();
        App.toast(t('refundedToast'), 'success');
        App.render();
      });
    });

    const addStaffBtn = root.querySelector('#open-add-staff-btn');
    if (addStaffBtn) addStaffBtn.addEventListener('click', openAddStaffModal);

    const manualApptBtn = root.querySelector('#open-manual-appt-btn');
    if (manualApptBtn) manualApptBtn.addEventListener('click', openManualApptModal);

    root.querySelectorAll('[data-toggle-day]').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.classList.toggle('on');
      });
    });

    root.querySelectorAll('[data-save-hours]').forEach(btn => {
      btn.addEventListener('click', () => {
        const docId = btn.dataset.saveHours;
        const doc = Store.getUserById(docId);
        if (!doc) return;
        const card = root.querySelector(`[data-doc-hours-card="${docId}"]`);
        const days = Array.from(card.querySelectorAll('.day-pill.on')).map(p => Number(p.dataset.toggleDay));
        const startHour = Number(card.querySelector(`[data-start-hour="${docId}"]`).value) || 10;
        const endHour = Number(card.querySelector(`[data-end-hour="${docId}"]`).value) || 16;
        doc.workingDays = days;
        doc.startHour = startHour;
        doc.endHour = Math.max(startHour + 1, endHour);
        Store.saveState();
        App.toast(t('hoursSavedToast'), 'success');
        App.render();
      });
    });

    root.querySelectorAll('[data-admin-cancel]').forEach(btn => {
      btn.addEventListener('click', () => {
        const appt = Store.getState().appointments.find(a => a.id === btn.dataset.adminCancel);
        if (!appt) return;
        appt.status = 'CANCELLED';
        Store.saveState();
        App.toast(t('apptCancelledToast'), 'info');
        App.render();
      });
    });
  }

  return { render, bind };
})();
