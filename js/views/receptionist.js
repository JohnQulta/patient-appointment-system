window.ClinicApp = window.ClinicApp || {};
window.ClinicApp.Views = window.ClinicApp.Views || {};

window.ClinicApp.Views.Receptionist = (() => {
  function render(tab) {
    const { Store, I18n, Icons, App } = window.ClinicApp;
    const t = k => I18n.t(k);
    const appts = Store.getState().appointments;

    if (tab === 'recAll') {
      const sorted = [...appts].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      return `
        <div class="card-header" style="margin-bottom:14px;">
          <div>
            <h2 class="card-title">${t('nav_recAll')}</h2>
            <p class="card-subtitle">${t('recQueueSub')}</p>
          </div>
        </div>
        <div class="list-stack">
          ${sorted.map(a => {
            const pat = Store.getUserById(a.patientId);
            const doc = Store.getUserById(a.doctorId);
            const canMarkAttendance = ['CONFIRMED', 'CALLING'].includes(a.status);
            return `
              <div class="appt-card">
                <div class="appt-top">
                  <div>
                    <div style="font-weight:800;font-size:15.5px;">${Store.displayName(pat)} → ${Store.displayName(doc)}</div>
                    <div style="font-size:12.5px;color:var(--text-muted);">${pat ? pat.phone : ''} • #${a.id}</div>
                  </div>
                  ${App.statusBadge(a.status)}
                </div>
                <div class="appt-meta">
                  <span>${Icons.calendar(14)} ${a.date}</span>
                  <span>${Icons.clock(14)} ${a.time}</span>
                  <span>${Icons.creditCard(14)} ${a.fee} ${t('egp')}</span>
                </div>
                <div class="appt-actions">
                  ${a.receiptImage ? `<button class="btn btn-secondary btn-sm" data-view-receipt="${a.id}">${Icons.eye(15)} ${t('viewReceipt')}</button>` : ''}
                  ${canMarkAttendance ? `
                    <button class="btn btn-soft btn-sm" data-mark-served="${a.id}">${Icons.check(15)} ${t('markCompleted')}</button>
                    <button class="btn btn-danger-soft btn-sm" data-mark-noshow="${a.id}">${Icons.xCircle(15)} ${t('markNoShow')}</button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    const pending = appts.filter(a => a.status === 'PENDING_VERIFICATION');
    return `
      <div class="card-header" style="margin-bottom:14px;">
        <div>
          <h2 class="card-title">${t('recQueueTitle')}</h2>
          <p class="card-subtitle">${t('recQueueSub')}</p>
        </div>
      </div>

      ${pending.length === 0 ? `
        <div class="card empty-state">
          <div class="empty-state-icon" style="color:var(--success);background:var(--success-bg);">${Icons.checkCircle(28)}</div>
          <div style="font-weight:700;">${t('noPendingPayments')}</div>
        </div>
      ` : `
        <div class="list-stack">
          ${pending.map(a => {
            const pat = Store.getUserById(a.patientId);
            const doc = Store.getUserById(a.doctorId);
            return `
              <div class="appt-card">
                <div class="appt-top">
                  <div>
                    <div style="font-weight:800;font-size:16px;">${Store.displayName(pat)}</div>
                    <div style="font-size:13px;color:var(--text-muted);">${Store.displayName(doc)} • ${pat ? pat.phone : ''}</div>
                  </div>
                  ${App.statusBadge(a.status)}
                </div>

                <div class="appt-meta">
                  <span>${Icons.calendar(15)} ${a.date}</span>
                  <span>${Icons.clock(15)} ${a.time}</span>
                  <span style="font-weight:800;color:var(--primary-hover);">${Icons.creditCard(15)} ${a.fee} ${t('egp')}</span>
                </div>

                ${a.receiptImage ? `
                  <div style="background:var(--surface-alt);border:1px solid var(--border);border-radius:12px;padding:10px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
                    <img src="${a.receiptImage}" alt="Uploaded receipt" style="width:140px;height:90px;object-fit:cover;border-radius:8px;border:1px solid var(--border);cursor:pointer;" data-view-receipt="${a.id}" />
                    <div>
                      <div style="font-weight:700;font-size:13.5px;">InstaPay / E-Wallet Receipt</div>
                      <button class="btn btn-secondary btn-sm" style="margin-top:6px;" data-view-receipt="${a.id}">${Icons.eye(14)} ${t('viewReceipt')}</button>
                    </div>
                  </div>
                ` : ''}

                <div class="appt-actions">
                  <button class="btn btn-success btn-sm" data-approve-appt="${a.id}">${Icons.checkCircle(15)} ${t('approveBooking')}</button>
                  <button class="btn btn-danger-soft btn-sm" data-reject-appt="${a.id}">${Icons.xCircle(15)} ${t('rejectBooking')}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  function openRejectModal(apptId) {
    const { Store, I18n, Icons, App } = window.ClinicApp;
    const t = k => I18n.t(k);
    const appt = Store.getState().appointments.find(a => a.id === apptId);
    if (!appt) return;

    App.openModal(`
      <div class="modal-header">
        <h3 class="card-title">${t('rejectReasonTitle')}</h3>
        <button class="icon-btn" data-close-modal>${Icons.x(18)}</button>
      </div>
      <div class="modal-body">
        <form id="reject-form">
          <div class="form-group">
            <label class="form-label">${t('rejectReasonLabel')} *</label>
            <textarea class="form-control" name="reason" rows="3" placeholder="${t('rejectReasonPlaceholder')}" required></textarea>
          </div>
          <div class="modal-footer" style="padding:14px 0 0;">
            <button type="button" class="btn btn-secondary" data-close-modal>${t('cancel')}</button>
            <button type="submit" class="btn btn-danger">${t('rejectBooking')}</button>
          </div>
        </form>
      </div>
    `);

    document.querySelector('#reject-form').addEventListener('submit', e => {
      e.preventDefault();
      const reason = new FormData(e.target).get('reason').trim();
      if (!reason) return;
      appt.status = 'REJECTED';
      appt.rejectionReason = reason;
      Store.addNotification({
        userId: appt.patientId,
        type: 'rejected',
        titleEn: 'Payment Receipt Rejected',
        titleAr: 'تم رفض إيصال الدفع',
        bodyEn: `Your booking on ${appt.date} at ${appt.time} was rejected: ${reason}`,
        bodyAr: `تم رفض حجزك بتاريخ ${appt.date} الساعة ${appt.time}: ${reason}`
      });
      Store.saveState();
      App.closeModal();
      App.toast(t('paymentRejectedToast'), 'info');
      App.render();
    });
  }

  function bind(root) {
    const { Store, I18n, App } = window.ClinicApp;
    const t = k => I18n.t(k);

    root.querySelectorAll('[data-view-receipt]').forEach(el => {
      el.addEventListener('click', () => App.openReceiptModal(el.dataset.viewReceipt));
    });

    root.querySelectorAll('[data-approve-appt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const appt = Store.getState().appointments.find(a => a.id === btn.dataset.approveAppt);
        if (!appt) return;
        const doc = Store.getUserById(appt.doctorId);
        appt.status = 'CONFIRMED';
        appt.remindersScheduled = true;
        Store.addNotification({
          userId: appt.patientId,
          type: 'confirmed',
          titleEn: 'Appointment Confirmed!',
          titleAr: 'تم تأكيد موعدك!',
          bodyEn: `Payment verified for ${doc ? doc.name : 'Doctor'} on ${appt.date} at ${appt.time}. 24h & 1h reminders scheduled.`,
          bodyAr: `تم التحقق من الدفع لموعدك مع ${doc ? (doc.nameAr || doc.name) : 'الطبيب'} يوم ${appt.date} الساعة ${appt.time}. تم جدولة تذكيرات 24 ساعة وساعة.`
        });
        Store.saveState();
        App.toast(t('paymentApprovedToast'), 'success');
        App.render();
      });
    });

    root.querySelectorAll('[data-reject-appt]').forEach(btn => {
      btn.addEventListener('click', () => openRejectModal(btn.dataset.rejectAppt));
    });

    root.querySelectorAll('[data-mark-noshow]').forEach(btn => {
      btn.addEventListener('click', () => {
        const appt = Store.getState().appointments.find(a => a.id === btn.dataset.markNoshow);
        if (!appt) return;
        appt.status = 'NO_SHOW';
        Store.saveState();
        App.toast(t('noShowToast'), 'info');
        App.render();
      });
    });

    root.querySelectorAll('[data-mark-served]').forEach(btn => {
      btn.addEventListener('click', () => {
        const appt = Store.getState().appointments.find(a => a.id === btn.dataset.markServed);
        if (!appt) return;
        appt.status = 'COMPLETED';
        Store.saveState();
        App.render();
      });
    });
  }

  return { render, bind };
})();
