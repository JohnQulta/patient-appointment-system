window.ClinicApp = window.ClinicApp || {};

window.ClinicApp.App = (() => {
  let currentTab = 'book';

  function defaultTabForRole(role) {
    const map = {
      patient: 'book',
      doctor: 'docSchedule',
      receptionist: 'recQueue',
      nurse: 'nurseLive',
      admin: 'adminRefunds'
    };
    return map[role] || 'book';
  }

  function getNavItems(user) {
    const { Store, I18n, Icons } = window.ClinicApp;
    const t = k => I18n.t(k);
    const appts = Store.getState().appointments;

    if (user.role === 'patient') {
      const callingCount = appts.filter(a => a.patientId === user.id && a.status === 'CALLING').length;
      const rxCount = Store.getState().prescriptions.filter(r => r.patientId === user.id).length;
      return [
        { id: 'book', label: t('nav_book'), icon: Icons.calendarPlus(18) },
        { id: 'appointments', label: t('nav_appointments'), icon: Icons.calendar(18), badge: callingCount },
        { id: 'prescriptions', label: t('nav_prescriptions'), icon: Icons.fileText(18), badge: rxCount ? 0 : 0 }
      ];
    }
    if (user.role === 'doctor') {
      return [
        { id: 'docSchedule', label: t('nav_docSchedule'), icon: Icons.calendar(18) },
        { id: 'docRx', label: t('nav_docRx'), icon: Icons.fileText(18) }
      ];
    }
    if (user.role === 'receptionist') {
      const pending = appts.filter(a => a.status === 'PENDING_VERIFICATION').length;
      return [
        { id: 'recQueue', label: t('nav_recQueue'), icon: Icons.receipt(18), badge: pending },
        { id: 'recAll', label: t('nav_recAll'), icon: Icons.calendar(18) }
      ];
    }
    if (user.role === 'nurse') {
      const live = appts.filter(a => ['CONFIRMED', 'CALLING'].includes(a.status)).length;
      return [
        { id: 'nurseLive', label: t('nav_nurseLive'), icon: Icons.bellRing(18), badge: live }
      ];
    }
    if (user.role === 'admin') {
      const pendingRefunds = appts.filter(a => a.status === 'REFUND_PENDING').length;
      return [
        { id: 'adminRefunds', label: t('nav_adminRefunds'), icon: Icons.creditCard(18), badge: pendingRefunds },
        { id: 'adminStaff', label: t('nav_adminStaff'), icon: Icons.users(18) },
        { id: 'adminHours', label: t('nav_adminHours'), icon: Icons.clock(18) },
        { id: 'adminAppts', label: t('nav_adminAppts'), icon: Icons.calendar(18) }
      ];
    }
    return [];
  }

  function statusBadge(status) {
    const t = k => window.ClinicApp.I18n.t(k);
    const clsMap = {
      CONFIRMED: 'badge-confirmed',
      PENDING_VERIFICATION: 'badge-pending',
      CALLING: 'badge-calling',
      COMPLETED: 'badge-completed',
      REFUND_PENDING: 'badge-refund-pending',
      REFUNDED: 'badge-refunded',
      REJECTED: 'badge-rejected',
      NO_SHOW: 'badge-noshow',
      CANCELLED: 'badge-cancelled'
    };
    return `<span class="badge ${clsMap[status] || 'badge-pending'}">${t('status_' + status)}</span>`;
  }

  function toast(msg, type = 'info') {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function openModal(html, large = false) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop" data-backdrop-close>
        <div class="modal-box ${large ? 'modal-lg' : ''}" role="dialog" aria-modal="true">
          ${html}
        </div>
      </div>
    `;
    root.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', closeModal));
    root.querySelector('[data-backdrop-close]').addEventListener('click', e => {
      if (e.target.hasAttribute('data-backdrop-close')) closeModal();
    });
  }

  function closeModal() {
    document.getElementById('modal-root').innerHTML = '';
  }

  function openReceiptModal(apptId) {
    const { Store, I18n, Icons } = window.ClinicApp;
    const appt = Store.getState().appointments.find(a => a.id === apptId);
    if (!appt || !appt.receiptImage) return;
    openModal(`
      <div class="modal-header">
        <h3 class="card-title">${I18n.t('viewReceipt')} — #${appt.id}</h3>
        <button class="icon-btn" data-close-modal>${Icons.x(18)}</button>
      </div>
      <div class="modal-body" style="text-align:center;">
        <img src="${appt.receiptImage}" alt="Payment Receipt" style="max-height:65vh;margin:0 auto;border-radius:12px;border:1px solid var(--border);" />
      </div>
    `);
  }

  function openPrescriptionModal(rxId) {
    const { Store, I18n, Icons, PDF } = window.ClinicApp;
    const t = k => I18n.t(k);
    const rx = Store.getState().prescriptions.find(r => r.id === rxId);
    if (!rx) return;
    const pat = Store.getUserById(rx.patientId);
    const doc = Store.getUserById(rx.doctorId);

    openModal(`
      <div class="modal-header">
        <h3 class="card-title">${t('myPrescriptions')} #${rx.id}</h3>
        <button class="icon-btn" data-close-modal>${Icons.x(18)}</button>
      </div>
      <div class="modal-body">
        <div class="rx-sheet" id="rx-print-area">
          <div class="rx-header">
            <div>
              <div style="font-size:20px;font-weight:800;color:var(--primary);">${t('clinicName')}</div>
              <div style="font-size:12.5px;color:var(--text-muted);">${t('clinicTag')}</div>
            </div>
            <div class="rx-symbol">℞</div>
          </div>

          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:13.5px;margin-bottom:16px;">
            <div><strong>${t('role_patient')}:</strong> ${Store.displayName(pat)} (${pat ? pat.phone : ''})</div>
            <div><strong>${t('role_doctor')}:</strong> ${Store.displayName(doc)} • ${rx.date}</div>
          </div>

          <div style="margin-bottom:14px;">
            <div style="font-size:12px;font-weight:700;color:var(--primary-hover);text-transform:uppercase;">${t('diagnosis')}</div>
            <div style="font-weight:700;font-size:15px;">${rx.diagnosis}</div>
          </div>

          <div style="margin-bottom:14px;">
            <div style="font-size:12px;font-weight:700;color:var(--primary-hover);text-transform:uppercase;margin-bottom:6px;">${t('medications')}</div>
            ${(rx.medications || []).map((m, i) => `
              <div class="rx-med-row">
                <div style="font-weight:800;">${i + 1}. ${m.name}</div>
                <div style="font-size:13px;color:var(--text-secondary);">${m.dosage} • ${m.frequency} • ${m.duration}</div>
              </div>
            `).join('')}
          </div>

          ${rx.instructions ? `
            <div>
              <div style="font-size:12px;font-weight:700;color:var(--primary-hover);text-transform:uppercase;">${t('instructions')}</div>
              <div style="font-size:13.5px;color:var(--text-secondary);">${rx.instructions}</div>
            </div>
          ` : ''}
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" id="rx-print-btn">${Icons.printer(15)} Print / Save PDF</button>
        <button class="btn btn-primary" id="rx-pdf-btn">${Icons.download(15)} ${t('downloadPdf')}</button>
      </div>
    `, true);

    document.querySelector('#rx-print-btn').addEventListener('click', () => window.print());
    document.querySelector('#rx-pdf-btn').addEventListener('click', () => PDF.downloadPrescriptionPdf(rx, pat, doc));
  }

  function openNotificationsModal(user) {
    const { Store, I18n, Icons } = window.ClinicApp;
    const t = k => I18n.t(k);
    const list = Store.getState().notifications.filter(n => n.userId === user.id);

    openModal(`
      <div class="modal-header">
        <h3 class="card-title">${t('notifications')}</h3>
        <div style="display:flex;gap:8px;align-items:center;">
          ${list.length ? `<button class="btn btn-ghost btn-sm" id="mark-notifs-read">${t('markAllRead')}</button>` : ''}
          <button class="icon-btn" data-close-modal>${Icons.x(18)}</button>
        </div>
      </div>
      <div class="modal-body">
        ${list.length === 0 ? `<div class="empty-state">${t('noNotifications')}</div>` : `
          <div class="list-stack">
            ${list.map(n => `
              <div class="card" style="padding:12px 14px;background:${n.read ? 'var(--surface)' : 'var(--primary-soft)'};border-color:${n.read ? 'var(--border)' : 'var(--primary-light)'};">
                <div style="font-weight:800;font-size:14px;">${I18n.lang === 'ar' ? n.titleAr : n.titleEn}</div>
                <div style="font-size:13px;color:var(--text-secondary);margin-top:4px;">${I18n.lang === 'ar' ? n.bodyAr : n.bodyEn}</div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `);

    const markBtn = document.querySelector('#mark-notifs-read');
    if (markBtn) {
      markBtn.addEventListener('click', () => {
        Store.getState().notifications.forEach(n => {
          if (n.userId === user.id) n.read = true;
        });
        Store.saveState();
        closeModal();
        render();
      });
    }
  }

  function onLogin(user) {
    currentTab = defaultTabForRole(user.role);
    render();
    if (user.role === 'patient') {
      const calling = window.ClinicApp.Store.getState().appointments.some(
        a => a.patientId === user.id && a.status === 'CALLING'
      );
      if (calling) window.ClinicApp.Store.playAlertSoundAndVibrate();
    }
  }

  function setTab(tab) {
    currentTab = tab;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function render() {
    const { Store, I18n, Icons, Views } = window.ClinicApp;
    const t = k => I18n.t(k);
    const root = document.getElementById('app');
    const user = Store.getCurrentUser();

    if (!user) {
      root.innerHTML = Views.Auth.render();
      Views.Auth.bind(root);
      bindGlobalActions(root);
      return;
    }

    const navItems = getNavItems(user);
    if (!navItems.some(n => n.id === currentTab)) {
      currentTab = defaultTabForRole(user.role);
    }

    const unreadNotifs = Store.getState().notifications.filter(n => n.userId === user.id && !n.read).length;
    const activeNav = navItems.find(n => n.id === currentTab);

    let viewHtml = '';
    if (user.role === 'patient') viewHtml = Views.Patient.render(currentTab, user);
    else if (user.role === 'doctor') viewHtml = Views.Doctor.render(currentTab, user);
    else if (user.role === 'receptionist') viewHtml = Views.Receptionist.render(currentTab, user);
    else if (user.role === 'nurse') viewHtml = Views.Nurse.render(currentTab, user);
    else if (user.role === 'admin') viewHtml = Views.Admin.render(currentTab, user);

    const rolesList = ['patient', 'doctor', 'receptionist', 'nurse', 'admin'];

    root.innerHTML = `
      <div class="shell">
        <aside class="sidebar">
          <div class="sidebar-brand">
            <div class="brand-mark">${Icons.heartPulse(20)}</div>
            <div>
              <div class="brand-title">${t('clinicName')}</div>
              <div class="brand-sub">${t('role_' + user.role)}</div>
            </div>
          </div>

          <nav class="sidebar-nav">
            ${navItems.map(item => `
              <button class="nav-item ${item.id === currentTab ? 'active' : ''}" data-nav-tab="${item.id}">
                ${item.icon}
                <span>${item.label}</span>
                ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
              </button>
            `).join('')}
          </nav>

          <div class="sidebar-footer">
            <div class="role-switcher-box">
              <label class="role-switcher-label">${t('demoRoleSwitch')}</label>
              <select class="form-control" style="min-height:36px;padding:6px 10px;font-size:13px;" data-role-switch>
                ${rolesList.map(r => `<option value="${r}" ${user.role === r ? 'selected' : ''}>${t('role_' + r)}</option>`).join('')}
              </select>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="btn btn-secondary btn-sm" style="flex:1;" data-action="logout">${Icons.logout(14)} ${t('signOut')}</button>
              <button class="icon-btn" style="width:36px;height:36px;" title="${t('resetDemo')}" data-action="reset-demo">${Icons.refresh(15)}</button>
            </div>
          </div>
        </aside>

        <div class="main-area">
          <header class="topbar">
            <div class="topbar-left">
              <div class="topbar-brand-mobile">
                <div class="brand-mark" style="width:34px;height:34px;">${Icons.heartPulse(18)}</div>
                <select class="form-control" style="min-height:34px;padding:4px 8px;font-size:12.5px;font-weight:700;width:auto;" data-role-switch aria-label="${t('demoRoleSwitch')}">
                  ${rolesList.map(r => `<option value="${r}" ${user.role === r ? 'selected' : ''}>${t('role_' + r)}</option>`).join('')}
                </select>
              </div>
              <h1 class="topbar-title topbar-title-desktop">${activeNav ? activeNav.label : t('clinicName')}</h1>
            </div>

            <div class="topbar-actions">
              <button class="icon-btn" id="open-notifs-btn" aria-label="${t('notifications')}">
                ${Icons.bell(18)}
                ${unreadNotifs ? `<span class="notif-dot"></span>` : ''}
              </button>
              <button class="lang-btn" data-action="toggle-lang">
                ${Icons.globe(16)}
                <span>${t('switchLang')}</span>
              </button>
              <button class="icon-btn" data-action="logout" title="${t('signOut')}">
                ${Icons.logout(17)}
              </button>
            </div>
          </header>

          <main class="content">
            ${viewHtml}
          </main>
        </div>

        <nav class="bottom-nav" aria-label="Mobile Navigation">
          <div class="bottom-nav-inner">
            ${navItems.map(item => `
              <button class="bottom-nav-btn ${item.id === currentTab ? 'active' : ''}" data-nav-tab="${item.id}">
                ${item.icon}
                <span>${item.label}</span>
                ${item.badge ? `<span class="dot-badge">${item.badge}</span>` : ''}
              </button>
            `).join('')}
          </div>
        </nav>
      </div>
    `;

    bindGlobalActions(root, user);
    if (user.role === 'patient') Views.Patient.bind(root, currentTab, user);
    else if (user.role === 'doctor') Views.Doctor.bind(root, currentTab, user);
    else if (user.role === 'receptionist') Views.Receptionist.bind(root, currentTab, user);
    else if (user.role === 'nurse') Views.Nurse.bind(root, currentTab, user);
    else if (user.role === 'admin') Views.Admin.bind(root, currentTab, user);
  }

  function bindGlobalActions(root, user) {
    const { Store, I18n } = window.ClinicApp;

    root.querySelectorAll('[data-action="toggle-lang"]').forEach(btn => {
      btn.addEventListener('click', () => {
        I18n.toggleLang();
        render();
      });
    });

    root.querySelectorAll('[data-action="logout"]').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.logout();
        render();
      });
    });

    root.querySelectorAll('[data-action="reset-demo"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const currentRole = user ? user.role : null;
        Store.resetDemo();
        if (currentRole) Store.loginAsRole(currentRole);
        toast('Demo data reset!', 'info');
        render();
      });
    });

    root.querySelectorAll('[data-nav-tab]').forEach(btn => {
      btn.addEventListener('click', () => setTab(btn.dataset.navTab));
    });

    root.querySelectorAll('[data-role-switch]').forEach(sel => {
      sel.addEventListener('change', () => {
        const nextUser = Store.loginAsRole(sel.value);
        if (nextUser) onLogin(nextUser);
      });
    });

    const notifBtn = root.querySelector('#open-notifs-btn');
    if (notifBtn && user) {
      notifBtn.addEventListener('click', () => openNotificationsModal(user));
    }
  }

  function init() {
    window.ClinicApp.I18n.init();
    render();
  }

  return {
    init,
    render,
    onLogin,
    setTab,
    statusBadge,
    toast,
    openModal,
    closeModal,
    openReceiptModal,
    openPrescriptionModal
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  window.ClinicApp.App.init();
});
