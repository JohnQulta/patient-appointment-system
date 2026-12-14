window.ClinicApp = window.ClinicApp || {};
window.ClinicApp.Views = window.ClinicApp.Views || {};

window.ClinicApp.Views.Auth = (() => {
  let mode = 'login'; // 'login' | 'register'
  let errorMsg = '';

  function render() {
    const { I18n, Icons } = window.ClinicApp;
    const t = k => I18n.t(k);

    const roles = [
      { role: 'patient', icon: Icons.user(18), bg: '#ccfbf1', color: '#0f766e' },
      { role: 'doctor', icon: Icons.stethoscope(18), bg: '#e0f2fe', color: '#0369a1' },
      { role: 'receptionist', icon: Icons.receipt(18), bg: '#fef3c7', color: '#b45309' },
      { role: 'nurse', icon: Icons.bellRing(18), bg: '#ede9fe', color: '#6d28d9' },
      { role: 'admin', icon: Icons.shield(18), bg: '#fee2e2', color: '#b91c1c' }
    ];

    return `
      <div class="auth-page">
        <header class="auth-topbar">
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="brand-mark">${Icons.heartPulse(20)}</div>
            <div>
              <div class="brand-title">${t('clinicName')}</div>
              <div class="brand-sub">${t('clinicTag')}</div>
            </div>
          </div>
          <button class="lang-btn" data-action="toggle-lang">
            ${Icons.globe(16)}
            <span>${t('switchLang')}</span>
          </button>
        </header>

        <main class="auth-container">
          <section class="auth-hero">
            <span class="badge badge-confirmed">${Icons.checkCircle(14)} ${t('heroBadge')}</span>
            <h1>${t('heroTitle')}</h1>
            <p>${t('heroDesc')}</p>

            <div class="hero-pills">
              <span class="hero-pill">${Icons.calendarPlus(14)} ${t('pill1')}</span>
              <span class="hero-pill">${Icons.copy(14)} ${t('pill2')}</span>
              <span class="hero-pill">${Icons.bellRing(14)} ${t('pill3')}</span>
              <span class="hero-pill">${Icons.fileText(14)} ${t('pill4')}</span>
              <span class="hero-pill">${Icons.globe(14)} ${t('pill5')}</span>
            </div>

            <div class="demo-roles-box">
              <div class="demo-roles-title">${Icons.shield(15)} ${t('quickDemoTitle')}</div>
              <div class="demo-roles-grid">
                ${roles.map(r => `
                  <button class="demo-role-btn" data-demo-role="${r.role}">
                    <span class="demo-role-icon" style="background:${r.bg};color:${r.color};">${r.icon}</span>
                    <span>
                      <div class="demo-role-name">${t('role_' + r.role)}</div>
                      <div class="demo-role-desc">${t('roleDesc_' + r.role)}</div>
                    </span>
                  </button>
                `).join('')}
              </div>
            </div>
          </section>

          <section class="auth-card">
            <div class="tabs">
              <button class="tab-btn ${mode === 'login' ? 'active' : ''}" data-auth-tab="login">${t('loginTab')}</button>
              <button class="tab-btn ${mode === 'register' ? 'active' : ''}" data-auth-tab="register">${t('registerTab')}</button>
            </div>

            ${errorMsg ? `<div class="badge badge-rejected" style="width:100%;padding:10px 12px;border-radius:8px;margin-bottom:14px;justify-content:flex-start;">${Icons.alertTriangle(15)} ${errorMsg}</div>` : ''}

            ${mode === 'login' ? `
              <form id="login-form">
                <div class="form-group">
                  <label class="form-label">${t('email')}</label>
                  <input class="form-control" type="email" name="email" value="patient@shifa.clinic" required />
                </div>
                <div class="form-group">
                  <label class="form-label">${t('password')}</label>
                  <input class="form-control" type="password" name="password" value="password123" required />
                </div>
                <button type="submit" class="btn btn-primary btn-lg btn-block">${t('signInBtn')}</button>
              </form>
            ` : `
              <form id="register-form">
                <div class="form-group">
                  <label class="form-label">${t('fullName')}</label>
                  <input class="form-control" type="text" name="name" placeholder="e.g. Mariam Tarek" required />
                </div>
                <div class="form-group">
                  <label class="form-label">${t('email')}</label>
                  <input class="form-control" type="email" name="email" placeholder="name@example.com" required />
                </div>
                <div class="form-group">
                  <label class="form-label">${t('phone')}</label>
                  <input class="form-control" type="tel" name="phone" placeholder="010XXXXXXXX" required />
                </div>
                <div class="form-group">
                  <label class="form-label">${t('password')}</label>
                  <input class="form-control" type="password" name="password" minlength="6" placeholder="••••••" required />
                </div>
                <button type="submit" class="btn btn-primary btn-lg btn-block">${t('registerBtn')}</button>
              </form>
            `}
          </section>
        </main>
      </div>
    `;
  }

  function bind(root) {
    const { Store, I18n, App } = window.ClinicApp;

    root.querySelectorAll('[data-auth-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.authTab;
        errorMsg = '';
        App.render();
      });
    });

    root.querySelectorAll('[data-demo-role]').forEach(btn => {
      btn.addEventListener('click', () => {
        const user = Store.loginAsRole(btn.dataset.demoRole);
        if (user) {
          errorMsg = '';
          App.onLogin(user);
        }
      });
    });

    const loginForm = root.querySelector('#login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', e => {
        e.preventDefault();
        const fd = new FormData(loginForm);
        const user = Store.login(fd.get('email'), fd.get('password'));
        if (!user) {
          errorMsg = I18n.t('invalidCreds');
          App.render();
        } else {
          errorMsg = '';
          App.onLogin(user);
        }
      });
    }

    const regForm = root.querySelector('#register-form');
    if (regForm) {
      regForm.addEventListener('submit', e => {
        e.preventDefault();
        const fd = new FormData(regForm);
        const name = fd.get('name').trim();
        const email = fd.get('email').trim();
        const phone = fd.get('phone').trim();
        const password = fd.get('password');
        if (!name || !email || !phone || !password) {
          errorMsg = I18n.t('fillAllFields');
          App.render();
          return;
        }
        const res = Store.registerPatient({ name, email, phone, password });
        if (res.error) {
          errorMsg = I18n.t(res.error);
          App.render();
        } else {
          errorMsg = '';
          App.onLogin(res.user);
        }
      });
    }
  }

  return { render, bind };
})();
