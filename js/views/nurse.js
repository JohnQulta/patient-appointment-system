window.ClinicApp = window.ClinicApp || {};
window.ClinicApp.Views = window.ClinicApp.Views || {};

window.ClinicApp.Views.Nurse = (() => {
  function render() {
    const { Store, I18n, Icons, App } = window.ClinicApp;
    const t = k => I18n.t(k);
    const liveList = Store.getState().appointments
      .filter(a => ['CONFIRMED', 'CALLING'].includes(a.status))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

    return `
      <div class="card" style="background:var(--accent-soft);border-color:#bfdbfe;padding:12px 16px;margin-bottom:16px;display:flex;align-items:center;gap:10px;font-size:13px;font-weight:600;color:#1d4ed8;">
        ${Icons.shield(18)}
        <span>${t('readOnlyNotice')}</span>
      </div>

      <div class="card-header" style="margin-bottom:14px;">
        <div>
          <h2 class="card-title">${t('nurseLiveTitle')}</h2>
          <p class="card-subtitle">${t('nurseLiveSub')}</p>
        </div>
      </div>

      ${liveList.length === 0 ? `
        <div class="card empty-state">
          <div class="empty-state-icon">${Icons.bell(26)}</div>
          <div>${t('noAppointments')}</div>
        </div>
      ` : `
        <div class="list-stack">
          ${liveList.map(a => {
            const pat = Store.getUserById(a.patientId);
            const doc = Store.getUserById(a.doctorId);
            const isCalling = a.status === 'CALLING';
            return `
              <div class="appt-card ${isCalling ? 'calling-highlight' : ''}">
                <div class="appt-top">
                  <div>
                    <div style="font-weight:800;font-size:16px;">${Store.displayName(pat)}</div>
                    <div style="font-size:13px;color:var(--text-muted);">
                      ${Store.displayName(doc)} • ${t('roomLabel')} ${doc ? doc.room : '201'}
                    </div>
                  </div>
                  ${App.statusBadge(a.status)}
                </div>

                <div class="appt-meta">
                  <span>${Icons.calendar(15)} ${a.date}</span>
                  <span>${Icons.clock(15)} ${a.time}</span>
                  <span>${Icons.phone(15)} ${pat ? pat.phone : ''}</span>
                </div>

                <div class="appt-actions">
                  <button class="btn ${isCalling ? 'btn-soft' : 'btn-primary'} btn-sm" data-trigger-ready="${a.id}">
                    ${Icons.bellRing(16)} ${isCalling ? t('alertSentAgain') : t('triggerReadyBtn')}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  function bind(root) {
    const { Store, I18n, App } = window.ClinicApp;
    const t = k => I18n.t(k);

    root.querySelectorAll('[data-trigger-ready]').forEach(btn => {
      btn.addEventListener('click', () => {
        const appt = Store.getState().appointments.find(a => a.id === btn.dataset.triggerReady);
        if (!appt) return;
        const doc = Store.getUserById(appt.doctorId);
        appt.status = 'CALLING';
        Store.addNotification({
          userId: appt.patientId,
          type: 'calling',
          appointmentId: appt.id,
          titleEn: '🔔 Doctor is Ready!',
          titleAr: '🔔 الطبيب جاهز لاستقبالك الآن!',
          bodyEn: `${doc ? doc.name : 'Your doctor'} is ready in Room ${doc ? doc.room : '201'}. Please enter now.`,
          bodyAr: `${doc ? (doc.nameAr || doc.name) : 'الطبيب'} جاهز في عيادة ${doc ? doc.room : '201'}. يرجى التوجه للدخول الآن.`
        });
        Store.saveState();
        Store.playAlertSoundAndVibrate();
        App.toast(t('readyAlertDispatched'), 'success');
        App.render();
      });
    });
  }

  return { render, bind };
})();
