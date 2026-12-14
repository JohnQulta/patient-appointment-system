window.ClinicApp = window.ClinicApp || {};
window.ClinicApp.Views = window.ClinicApp.Views || {};

window.ClinicApp.Views.Doctor = (() => {
  function render(tab, user) {
    const { Store, I18n, Icons, App } = window.ClinicApp;
    const t = k => I18n.t(k);
    const state = Store.getState();

    if (tab === 'docRx') {
      const rxList = state.prescriptions.filter(r => r.doctorId === user.id);
      return `
        <div class="card-header" style="margin-bottom:14px;">
          <div>
            <h2 class="card-title">${t('nav_docRx')}</h2>
            <p class="card-subtitle">${Store.displayName(user)}</p>
          </div>
        </div>
        ${rxList.length === 0 ? `
          <div class="card empty-state">
            <div class="empty-state-icon">${Icons.fileText(26)}</div>
            <div>${t('noPrescriptions')}</div>
          </div>
        ` : `
          <div class="list-stack">
            ${rxList.map(rx => {
              const pat = Store.getUserById(rx.patientId);
              return `
                <div class="appt-card">
                  <div class="appt-top">
                    <div>
                      <div style="font-weight:800;font-size:16px;">${Store.displayName(pat)}</div>
                      <div style="font-size:13px;color:var(--text-muted);">${rx.diagnosis} • ${rx.date}</div>
                    </div>
                    <span class="badge badge-completed">#${rx.id}</span>
                  </div>
                  <div class="appt-actions">
                    <button class="btn btn-secondary btn-sm" data-preview-rx="${rx.id}">${Icons.printer(15)} ${t('viewPrintRx')}</button>
                    <button class="btn btn-primary btn-sm" data-download-rx="${rx.id}">${Icons.download(15)} ${t('downloadPdf')}</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      `;
    }

    const myAppts = state.appointments
      .filter(a => a.doctorId === user.id && ['CONFIRMED', 'CALLING', 'COMPLETED'].includes(a.status))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

    return `
      <div class="card-header" style="margin-bottom:14px;">
        <div>
          <h2 class="card-title">${t('doctorScheduleTitle')}</h2>
          <p class="card-subtitle">${t('doctorScheduleSub')}</p>
        </div>
      </div>

      ${myAppts.length === 0 ? `
        <div class="card empty-state">
          <div class="empty-state-icon">${Icons.calendar(26)}</div>
          <div>${t('noAppointments')}</div>
        </div>
      ` : `
        <div class="list-stack">
          ${myAppts.map(a => {
            const pat = Store.getUserById(a.patientId);
            const existingRx = state.prescriptions.find(r => r.appointmentId === a.id);
            return `
              <div class="appt-card ${a.status === 'CALLING' ? 'calling-highlight' : ''}">
                <div class="appt-top">
                  <div>
                    <div style="font-weight:800;font-size:16px;">${Store.displayName(pat)}</div>
                    <div style="font-size:13px;color:var(--text-muted);">${pat ? pat.phone : ''}</div>
                  </div>
                  ${App.statusBadge(a.status)}
                </div>
                <div class="appt-meta">
                  <span>${Icons.calendar(15)} ${a.date}</span>
                  <span>${Icons.clock(15)} ${a.time}</span>
                  <span>${Icons.stethoscope(15)} ${t('roomLabel')} ${user.room || '201'}</span>
                </div>
                <div class="appt-actions">
                  ${existingRx ? `
                    <button class="btn btn-soft btn-sm" data-preview-rx="${existingRx.id}">
                      ${Icons.fileText(15)} ${t('viewPrescription')}
                    </button>
                  ` : `
                    <button class="btn btn-primary btn-sm" data-write-rx="${a.id}">
                      ${Icons.edit(15)} ${t('writePrescription')}
                    </button>
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  function openWriteRxModal(apptId) {
    const { Store, I18n, Icons, App } = window.ClinicApp;
    const t = k => I18n.t(k);
    const appt = Store.getState().appointments.find(a => a.id === apptId);
    if (!appt) return;
    const pat = Store.getUserById(appt.patientId);
    const doc = Store.getCurrentUser();

    let medRows = [{ name: '', dosage: '', frequency: '', duration: '' }];

    function renderModal() {
      App.openModal(`
        <div class="modal-header">
          <div>
            <h3 class="card-title">${t('rxModalTitle')}</h3>
            <div style="font-size:12.5px;color:var(--text-muted);">${Store.displayName(pat)} • ${appt.date} ${appt.time}</div>
          </div>
          <button class="icon-btn" data-close-modal>${Icons.x(18)}</button>
        </div>
        <div class="modal-body">
          <div id="rx-err-box" class="form-error" style="display:none;margin-bottom:12px;"></div>
          <form id="rx-form">
            <div class="form-group">
              <label class="form-label">${t('diagnosis')} *</label>
              <input class="form-control" name="diagnosis" id="rx-diagnosis" placeholder="e.g. Acute Pharyngitis" />
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;margin:14px 0 8px;">
              <label class="form-label" style="margin:0;">${t('medications')} *</label>
              <button type="button" class="btn btn-soft btn-sm" id="add-med-row-btn">${Icons.plus(14)} ${t('addMedication')}</button>
            </div>

            <div id="med-rows-container">
              ${medRows.map((m, idx) => `
                <div class="rx-med-row" data-med-idx="${idx}">
                  <div class="form-row" style="margin-bottom:8px;">
                    <input class="form-control" data-field="name" placeholder="${t('medName')}" value="${m.name}" />
                    <input class="form-control" data-field="dosage" placeholder="${t('dosage')}" value="${m.dosage}" />
                  </div>
                  <div class="form-row">
                    <input class="form-control" data-field="frequency" placeholder="${t('frequency')}" value="${m.frequency}" />
                    <div style="display:flex;gap:6px;">
                      <input class="form-control" data-field="duration" placeholder="${t('duration')}" value="${m.duration}" />
                      ${medRows.length > 1 ? `<button type="button" class="icon-btn" data-remove-med="${idx}" style="color:var(--danger);flex-shrink:0;">${Icons.trash(16)}</button>` : ''}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="form-group" style="margin-top:12px;">
              <label class="form-label">${t('instructions')}</label>
              <textarea class="form-control" name="instructions" id="rx-instructions" rows="2" placeholder="Take after meals. Follow up in 7 days."></textarea>
            </div>

            <div class="modal-footer" style="padding:14px 0 0;">
              <button type="button" class="btn btn-secondary" data-close-modal>${t('cancel')}</button>
              <button type="submit" class="btn btn-primary">${Icons.checkCircle(16)} ${t('issueRxBtn')}</button>
            </div>
          </form>
        </div>
      `, true);

      const syncRows = () => {
        document.querySelectorAll('#med-rows-container [data-med-idx]').forEach(row => {
          const i = Number(row.dataset.medIdx);
          medRows[i] = {
            name: row.querySelector('[data-field="name"]').value,
            dosage: row.querySelector('[data-field="dosage"]').value,
            frequency: row.querySelector('[data-field="frequency"]').value,
            duration: row.querySelector('[data-field="duration"]').value
          };
        });
      };

      document.querySelector('#add-med-row-btn').addEventListener('click', () => {
        const diagVal = document.querySelector('#rx-diagnosis').value;
        const instVal = document.querySelector('#rx-instructions').value;
        syncRows();
        medRows.push({ name: '', dosage: '', frequency: '', duration: '' });
        renderModal();
        document.querySelector('#rx-diagnosis').value = diagVal;
        document.querySelector('#rx-instructions').value = instVal;
      });

      document.querySelectorAll('[data-remove-med]').forEach(btn => {
        btn.addEventListener('click', () => {
          const diagVal = document.querySelector('#rx-diagnosis').value;
          const instVal = document.querySelector('#rx-instructions').value;
          syncRows();
          medRows.splice(Number(btn.dataset.removeMed), 1);
          renderModal();
          document.querySelector('#rx-diagnosis').value = diagVal;
          document.querySelector('#rx-instructions').value = instVal;
        });
      });

      document.querySelector('#rx-form').addEventListener('submit', e => {
        e.preventDefault();
        syncRows();
        const diagnosis = document.querySelector('#rx-diagnosis').value.trim();
        const instructions = document.querySelector('#rx-instructions').value.trim();
        const errBox = document.querySelector('#rx-err-box');

        const invalid = !diagnosis || medRows.some(m => !m.name.trim() || !m.dosage.trim() || !m.frequency.trim());
        if (invalid) {
          errBox.textContent = t('rxValidationErr');
          errBox.style.display = 'block';
          return;
        }

        const newRx = {
          id: 'rx-' + Date.now().toString().slice(-5),
          appointmentId: appt.id,
          patientId: appt.patientId,
          doctorId: doc.id,
          date: Store.isoDateOffset(0),
          diagnosis,
          medications: medRows.map(m => ({
            name: m.name.trim(),
            dosage: m.dosage.trim(),
            frequency: m.frequency.trim(),
            duration: m.duration.trim() || 'As directed'
          })),
          instructions
        };

        Store.getState().prescriptions.unshift(newRx);
        appt.status = 'COMPLETED';
        Store.addNotification({
          userId: appt.patientId,
          type: 'prescription',
          titleEn: 'Digital Prescription Ready (PDF)',
          titleAr: 'الروشتة الرقمية جاهزة للتحميل (PDF)',
          bodyEn: `${doc.name} issued your digital prescription. You can view and download it as PDF.`,
          bodyAr: `أصدر ${doc.nameAr || doc.name} روشتتك الرقمية. يمكنك عرضها وتحميلها بصيغة PDF.`
        });
        Store.saveState();
        App.closeModal();
        App.toast(t('rxIssuedToast'), 'success');
        App.render();
      });
    }

    renderModal();
  }

  function bind(root) {
    const { Store, App, PDF } = window.ClinicApp;
    root.querySelectorAll('[data-write-rx]').forEach(btn => {
      btn.addEventListener('click', () => openWriteRxModal(btn.dataset.writeRx));
    });
    root.querySelectorAll('[data-preview-rx]').forEach(btn => {
      btn.addEventListener('click', () => App.openPrescriptionModal(btn.dataset.previewRx));
    });
    root.querySelectorAll('[data-download-rx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const rx = Store.getState().prescriptions.find(r => r.id === btn.dataset.downloadRx);
        if (rx) PDF.downloadPrescriptionPdf(rx, Store.getUserById(rx.patientId), Store.getUserById(rx.doctorId));
      });
    });
  }

  return { render, bind };
})();
