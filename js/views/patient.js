window.ClinicApp = window.ClinicApp || {};
window.ClinicApp.Views = window.ClinicApp.Views || {};

window.ClinicApp.Views.Patient = (() => {
  // 5-Step Booking Wizard State (Step 1 is Account/Login - already done once logged in)
  let wizard = {
    step: 2, // 2: Specialty, 3: Doctor, 4: Day & Time, 5: Payment
    specialtyId: null,
    doctorId: null,
    date: null,
    time: null,
    receiptImage: null
  };

  function resetWizard() {
    wizard = { step: 2, specialtyId: null, doctorId: null, date: null, time: null, receiptImage: null };
  }

  function renderReadyBanner(user) {
    const { Store, I18n, Icons } = window.ClinicApp;
    const t = k => I18n.t(k);
    const calling = Store.getState().appointments.find(
      a => a.patientId === user.id && a.status === 'CALLING'
    );
    if (!calling) return '';
    const doc = Store.getUserById(calling.doctorId);
    return `
      <div class="ready-banner">
        <div style="display:flex;align-items:center;gap:14px;">
          <div style="width:48px;height:48px;border-radius:14px;background:rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            ${Icons.bellRing(26)}
          </div>
          <div>
            <div style="font-size:18px;font-weight:800;">${t('doctorReadyBannerTitle')}</div>
            <div style="font-size:14px;opacity:0.95;">
              ${Store.displayName(doc)} • ${t('roomLabel')} ${doc ? doc.room : '201'} • ${calling.time}
            </div>
            <div style="font-size:12.5px;opacity:0.85;">${t('doctorReadyBannerSub')}</div>
          </div>
        </div>
        <button class="btn" style="background:#fff;color:#0f766e;" data-ack-calling="${calling.id}">
          ${Icons.check(16)} ${t('acknowledgeAlert')}
        </button>
      </div>
    `;
  }

  function renderBookTab(user) {
    const { Store, I18n, Icons } = window.ClinicApp;
    const t = k => I18n.t(k);
    const state = Store.getState();

    const steps = [
      { n: 1, label: t('step1') },
      { n: 2, label: t('step2') },
      { n: 3, label: t('step3') },
      { n: 4, label: t('step4') },
      { n: 5, label: t('step5') }
    ];

    const stepperHtml = `
      <div class="stepper" aria-label="Booking progress">
        ${steps.map((s, idx) => {
          const isDone = s.n < wizard.step;
          const isActive = s.n === wizard.step;
          return `
            <div class="step-item ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}">
              <span class="step-num">${isDone ? Icons.check(14) : s.n}</span>
              <span class="step-label">${s.label}</span>
            </div>
            ${idx < steps.length - 1 ? `<div class="step-line ${isDone ? 'done' : ''}"></div>` : ''}
          `;
        }).join('')}
      </div>
    `;

    let bodyHtml = '';

    if (wizard.step === 2) {
      bodyHtml = `
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${t('chooseSpecialty')}</h2>
              <p class="card-subtitle">${t('chooseSpecialtySub')}</p>
            </div>
          </div>
          <div class="specialty-grid">
            ${state.specialties.map(sp => {
              const count = state.users.filter(u => u.role === 'doctor' && u.specialtyId === sp.id).length;
              return `
                <button class="specialty-card ${wizard.specialtyId === sp.id ? 'selected' : ''}" data-pick-specialty="${sp.id}">
                  <div class="specialty-icon" style="background:${sp.color};">${sp.icon}</div>
                  <div style="font-weight:700;font-size:15px;">${t('specialtyNames')[sp.id]}</div>
                  <div style="font-size:12px;color:var(--text-muted);">${count} ${t('role_doctor')}</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (wizard.step === 3) {
      const doctors = state.users.filter(u => u.role === 'doctor' && u.specialtyId === wizard.specialtyId);
      const specName = t('specialtyNames')[wizard.specialtyId] || '';
      bodyHtml = `
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${t('chooseDoctor')}</h2>
              <p class="card-subtitle">${t('chooseDoctorSub')} <strong>${specName}</strong></p>
            </div>
            <button class="btn btn-secondary btn-sm" data-wizard-step="2">${t('back')}</button>
          </div>
          <div class="doctor-grid">
            ${doctors.map(doc => {
              const initials = doc.name.replace('Dr. ', '').split(' ').map(w => w[0]).join('').slice(0, 2);
              const daysText = (doc.workingDays || []).map(d => t('days')[d]).join(', ');
              return `
                <div class="doctor-card ${wizard.doctorId === doc.id ? 'selected' : ''}">
                  <div class="doctor-head">
                    <div class="avatar">${initials}</div>
                    <div>
                      <div style="font-weight:800;font-size:15.5px;">${Store.displayName(doc)}</div>
                      <div style="font-size:12.5px;color:var(--text-muted);">${specName} • ${doc.experience || 8} ${t('experienceYrs')}</div>
                    </div>
                  </div>
                  <div class="appt-meta">
                    <span>${Icons.clock(14)} ${doc.startHour}:00 - ${doc.endHour}:00</span>
                    <span>${Icons.calendar(14)} ${daysText}</span>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding-top:10px;border-top:1px solid var(--border);">
                    <div style="font-weight:800;font-size:16px;color:var(--primary-hover);">${doc.fee} ${t('egp')}</div>
                    <button class="btn btn-primary btn-sm" data-pick-doctor="${doc.id}">${t('next')}</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (wizard.step === 4) {
      const doc = Store.getUserById(wizard.doctorId);
      const dates = [];
      for (let i = 0; i < 7; i++) {
        const iso = Store.isoDateOffset(i);
        const dObj = new Date(iso + 'T00:00:00');
        const dow = dObj.getDay();
        const available = (doc.workingDays || []).includes(dow);
        dates.push({ iso, dow, dayNum: dObj.getDate(), available });
      }
      if (!wizard.date || !dates.some(d => d.iso === wizard.date && d.available)) {
        const firstAvail = dates.find(d => d.available);
        wizard.date = firstAvail ? firstAvail.iso : dates[0].iso;
      }
      const slots = Store.generateSlotsForDoctor(doc, wizard.date);

      bodyHtml = `
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${t('chooseDateTime')}</h2>
              <p class="card-subtitle">${Store.displayName(doc)} • ${t('chooseDateTimeSub')}</p>
            </div>
            <button class="btn btn-secondary btn-sm" data-wizard-step="3">${t('back')}</button>
          </div>

          <div class="date-strip">
            ${dates.map(d => `
              <button class="date-chip ${wizard.date === d.iso ? 'selected' : ''}"
                      ${d.available ? '' : 'disabled'}
                      data-pick-date="${d.iso}">
                <div style="font-size:12px;font-weight:700;opacity:0.85;">${t('days')[d.dow]}</div>
                <div style="font-size:18px;font-weight:800;">${d.dayNum}</div>
              </button>
            `).join('')}
          </div>

          ${slots.length === 0 ? `<div class="empty-state">${t('noSlotsForDay')}</div>` : `
            <div class="slots-grid">
              ${slots.map(sl => `
                <button class="slot-btn ${sl.taken ? 'booked' : ''} ${wizard.time === sl.time ? 'selected' : ''}"
                        ${sl.taken ? 'disabled' : ''}
                        data-pick-time="${sl.time}">
                  ${sl.time}
                  ${sl.taken ? `<div style="font-size:10px;font-weight:600;">${t('bookedLabel')}</div>` : ''}
                </button>
              `).join('')}
            </div>
          `}

          <div style="margin-top:20px;display:flex;justify-content:flex-end;">
            <button class="btn btn-primary btn-lg" id="to-payment-btn" ${wizard.time ? '' : 'disabled'}>
              ${t('next')} → ${t('step5')}
            </button>
          </div>
        </div>
      `;
    } else if (wizard.step === 5) {
      const doc = Store.getUserById(wizard.doctorId);
      const specName = t('specialtyNames')[wizard.specialtyId] || '';
      bodyHtml = `
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${t('paymentStepTitle')}</h2>
              <p class="card-subtitle">${t('paymentStepSub')}</p>
            </div>
            <button class="btn btn-secondary btn-sm" data-wizard-step="4">${t('back')}</button>
          </div>

          <div class="instapay-box">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <div style="font-size:12px;opacity:0.75;text-transform:uppercase;letter-spacing:0.05em;">${t('clinicInstaPay')}</div>
                <div style="font-size:14px;font-weight:600;margin-top:2px;">${Store.displayName(doc)} (${specName}) • ${wizard.date} ${wizard.time}</div>
              </div>
              <div style="text-align:end;">
                <div style="font-size:11px;opacity:0.75;">${t('consultationFee')}</div>
                <div style="font-size:22px;font-weight:800;color:#5eead4;">${doc.fee} ${t('egp')}</div>
              </div>
            </div>

            <div class="instapay-number-row">
              <span class="instapay-number">${state.clinicInstaPay}</span>
              <button class="btn btn-primary btn-sm" id="copy-instapay-btn" type="button">
                ${Icons.copy(15)} <span>${t('oneTapCopy')}</span>
              </button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">${t('uploadReceiptTitle')}</label>
            <label class="upload-zone" style="display:block;">
              <input type="file" id="receipt-file-input" accept="image/*" style="display:none;" />
              <div style="color:var(--primary);margin-bottom:6px;">${Icons.upload(28)}</div>
              <div style="font-weight:700;font-size:14px;">${t('uploadReceiptTitle')}</div>
              <div style="font-size:12.5px;color:var(--text-muted);">${t('uploadReceiptSub')}</div>
              ${wizard.receiptImage ? `<img class="receipt-preview" src="${wizard.receiptImage}" alt="Receipt preview" />` : ''}
            </label>
            <div style="margin-top:10px;text-align:center;">
              <button type="button" class="btn btn-soft btn-sm" id="attach-sample-receipt-btn">
                ${Icons.receipt(15)} ${t('useSampleReceipt')}
              </button>
            </div>
          </div>

          <button class="btn btn-primary btn-lg btn-block" id="submit-booking-btn" ${wizard.receiptImage ? '' : 'disabled'}>
            ${Icons.checkCircle(18)} ${t('submitBooking')}
          </button>
        </div>
      `;
    }

    return renderReadyBanner(user) + stepperHtml + bodyHtml;
  }

  function renderAppointmentsTab(user) {
    const { Store, I18n, Icons, App } = window.ClinicApp;
    const t = k => I18n.t(k);
    const appts = Store.getState().appointments
      .filter(a => a.patientId === user.id)
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    return `
      ${renderReadyBanner(user)}
      <div class="card-header" style="margin-bottom:14px;">
        <div>
          <h2 class="card-title">${t('myAppointments')}</h2>
          <p class="card-subtitle">${t('upcomingAndPast')}</p>
        </div>
        <button class="btn btn-primary btn-sm" data-go-tab="book">
          ${Icons.plus(16)} ${t('nav_book')}
        </button>
      </div>

      ${appts.length === 0 ? `
        <div class="card empty-state">
          <div class="empty-state-icon">${Icons.calendar(26)}</div>
          <div>${t('noAppointments')}</div>
        </div>
      ` : `
        <div class="list-stack">
          ${appts.map(a => {
            const doc = Store.getUserById(a.doctorId);
            const specName = t('specialtyNames')[a.specialtyId] || '';
            const canCancel = ['CONFIRMED', 'PENDING_VERIFICATION'].includes(a.status);
            return `
              <div class="appt-card ${a.status === 'CALLING' ? 'calling-highlight' : ''}">
                <div class="appt-top">
                  <div>
                    <div style="font-weight:800;font-size:16px;">${Store.displayName(doc)}</div>
                    <div style="font-size:13px;color:var(--text-muted);">${specName} • ${t('roomLabel')} ${doc ? doc.room : '-'}</div>
                  </div>
                  ${App.statusBadge(a.status)}
                </div>

                <div class="appt-meta">
                  <span>${Icons.calendar(15)} ${a.date}</span>
                  <span>${Icons.clock(15)} ${a.time}</span>
                  <span>${Icons.creditCard(15)} ${a.fee} ${t('egp')}</span>
                  ${a.remindersScheduled && a.status === 'CONFIRMED' ? `<span style="color:var(--primary-hover);font-weight:600;">${Icons.bell(14)} ${t('reminderBadges')}</span>` : ''}
                </div>

                ${a.rejectionReason ? `<div class="form-error">${Icons.alertTriangle(14)} ${a.rejectionReason}</div>` : ''}
                ${a.refund ? `<div style="font-size:13px;color:var(--purple);font-weight:600;">${t('calculatedRefund')}: ${a.refund.percent}% (${a.refund.amount} ${t('egp')}) → ${a.refund.payoutTarget}</div>` : ''}

                <div class="appt-actions">
                  ${a.receiptImage ? `<button class="btn btn-secondary btn-sm" data-view-receipt="${a.id}">${Icons.eye(15)} ${t('viewReceipt')}</button>` : ''}
                  ${canCancel ? `<button class="btn btn-danger-soft btn-sm" data-open-refund="${a.id}">${Icons.xCircle(15)} ${t('requestCancelRefund')}</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  function renderPrescriptionsTab(user) {
    const { Store, I18n, Icons } = window.ClinicApp;
    const t = k => I18n.t(k);
    const list = Store.getState().prescriptions.filter(rx => rx.patientId === user.id);

    return `
      ${renderReadyBanner(user)}
      <div class="card-header" style="margin-bottom:14px;">
        <div>
          <h2 class="card-title">${t('myPrescriptions')}</h2>
          <p class="card-subtitle">${t('myPrescriptionsSub')}</p>
        </div>
      </div>

      ${list.length === 0 ? `
        <div class="card empty-state">
          <div class="empty-state-icon">${Icons.fileText(26)}</div>
          <div>${t('noPrescriptions')}</div>
        </div>
      ` : `
        <div class="list-stack">
          ${list.map(rx => {
            const doc = Store.getUserById(rx.doctorId);
            return `
              <div class="appt-card">
                <div class="appt-top">
                  <div>
                    <div style="font-weight:800;font-size:16px;">${rx.diagnosis}</div>
                    <div style="font-size:13px;color:var(--text-muted);">${Store.displayName(doc)} • ${rx.date} • #${rx.id}</div>
                  </div>
                  <span class="badge badge-completed">${Icons.fileText(13)} PDF</span>
                </div>
                <div style="font-size:13.5px;color:var(--text-secondary);">
                  ${(rx.medications || []).map(m => `• <strong>${m.name}</strong> — ${m.dosage} (${m.frequency}, ${m.duration})`).join('<br/>')}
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

  function openRefundModal(apptId) {
    const { Store, I18n, Icons, App } = window.ClinicApp;
    const t = k => I18n.t(k);
    const appt = Store.getState().appointments.find(a => a.id === apptId);
    const user = Store.getCurrentUser();
    if (!appt || !user) return;

    const calc = Store.calculateRefundTier(appt);

    App.openModal(`
      <div class="modal-header">
        <h3 class="card-title">${t('cancelModalTitle')}</h3>
        <button class="icon-btn" data-close-modal>${Icons.x(18)}</button>
      </div>
      <div class="modal-body">
        <div style="font-size:13.5px;font-weight:700;margin-bottom:6px;">${t('refundPolicyTitle')}</div>
        <div class="tier-grid">
          <div class="tier-box ${calc.tier === 'FULL_100' ? 'active-tier' : ''}">
            <div style="font-weight:800;font-size:16px;color:var(--success);">100%</div>
            <div>${t('tier100')}</div>
          </div>
          <div class="tier-box ${calc.tier === 'HALF_50' ? 'active-tier' : ''}">
            <div style="font-weight:800;font-size:16px;color:var(--warning);">50%</div>
            <div>${t('tier50')}</div>
          </div>
          <div class="tier-box ${calc.tier === 'NONE_0' ? 'active-tier' : ''}">
            <div style="font-weight:800;font-size:16px;color:var(--danger);">0%</div>
            <div>${t('tier0')}</div>
          </div>
        </div>

        <div class="card" style="background:var(--primary-soft);border-color:var(--primary-light);padding:12px 14px;margin-bottom:14px;">
          <strong>${t('calculatedRefund')}:</strong> ${calc.percent}% — <strong>${calc.amount} ${t('egp')}</strong>
        </div>

        <form id="refund-request-form">
          <div class="form-group">
            <label class="form-label">${t('payoutLabel')}</label>
            <input class="form-control" name="payoutTarget" value="${user.phone || ''}" required />
            <div class="form-hint">${t('payoutHint')}</div>
          </div>
          <div class="modal-footer" style="padding:14px 0 0;">
            <button type="button" class="btn btn-secondary" data-close-modal>${t('cancel')}</button>
            <button type="submit" class="btn btn-danger">${t('submitRefundReq')}</button>
          </div>
        </form>
      </div>
    `);

    const form = document.querySelector('#refund-request-form');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const payoutTarget = new FormData(form).get('payoutTarget').trim();
        if (!payoutTarget) return;

        appt.status = calc.percent === 0 ? 'NO_SHOW' : 'REFUND_PENDING';
        appt.refund = {
          payoutTarget,
          tier: calc.tier,
          percent: calc.percent,
          amount: calc.amount,
          requestedAt: new Date().toISOString()
        };
        Store.saveState();
        App.closeModal();
        App.toast(t('refundSubmitted'), 'info');
        App.render();
      });
    }
  }

  function render(tab, user) {
    if (tab === 'appointments') return renderAppointmentsTab(user);
    if (tab === 'prescriptions') return renderPrescriptionsTab(user);
    return renderBookTab(user);
  }

  function bind(root, tab, user) {
    const { Store, I18n, App, PDF } = window.ClinicApp;
    const t = k => I18n.t(k);

    root.querySelectorAll('[data-ack-calling]').forEach(btn => {
      btn.addEventListener('click', () => {
        const appt = Store.getState().appointments.find(a => a.id === btn.dataset.ackCalling);
        if (appt) {
          appt.status = 'CONFIRMED';
          Store.saveState();
          App.render();
        }
      });
    });

    root.querySelectorAll('[data-go-tab]').forEach(btn => {
      btn.addEventListener('click', () => App.setTab(btn.dataset.goTab));
    });

    root.querySelectorAll('[data-wizard-step]').forEach(btn => {
      btn.addEventListener('click', () => {
        wizard.step = Number(btn.dataset.wizardStep);
        App.render();
      });
    });

    root.querySelectorAll('[data-pick-specialty]').forEach(btn => {
      btn.addEventListener('click', () => {
        wizard.specialtyId = btn.dataset.pickSpecialty;
        wizard.doctorId = null;
        wizard.time = null;
        wizard.step = 3;
        App.render();
      });
    });

    root.querySelectorAll('[data-pick-doctor]').forEach(btn => {
      btn.addEventListener('click', () => {
        wizard.doctorId = btn.dataset.pickDoctor;
        wizard.date = null;
        wizard.time = null;
        wizard.step = 4;
        App.render();
      });
    });

    root.querySelectorAll('[data-pick-date]').forEach(btn => {
      btn.addEventListener('click', () => {
        wizard.date = btn.dataset.pickDate;
        wizard.time = null;
        App.render();
      });
    });

    root.querySelectorAll('[data-pick-time]').forEach(btn => {
      btn.addEventListener('click', () => {
        wizard.time = btn.dataset.pickTime;
        App.render();
      });
    });

    const toPayBtn = root.querySelector('#to-payment-btn');
    if (toPayBtn) {
      toPayBtn.addEventListener('click', () => {
        if (!wizard.time) return;
        wizard.step = 5;
        App.render();
      });
    }

    const copyBtn = root.querySelector('#copy-instapay-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const num = Store.getState().clinicInstaPay;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(num).catch(() => {});
        }
        copyBtn.querySelector('span').textContent = t('copied');
        App.toast(`${t('copied')} ${num}`, 'success');
        setTimeout(() => {
          if (copyBtn.querySelector('span')) copyBtn.querySelector('span').textContent = t('oneTapCopy');
        }, 2000);
      });
    }

    const fileInput = root.querySelector('#receipt-file-input');
    if (fileInput) {
      fileInput.addEventListener('change', e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
          wizard.receiptImage = ev.target.result;
          App.render();
        };
        reader.readAsDataURL(file);
      });
    }

    const sampleBtn = root.querySelector('#attach-sample-receipt-btn');
    if (sampleBtn) {
      sampleBtn.addEventListener('click', () => {
        const doc = Store.getUserById(wizard.doctorId);
        const ref = 'IP-' + Math.floor(100000 + Math.random() * 900000);
        wizard.receiptImage = Store.makeSampleReceiptSvg(ref, doc ? doc.fee : 350, user.phone || '01012345678');
        App.render();
      });
    }

    const submitBookingBtn = root.querySelector('#submit-booking-btn');
    if (submitBookingBtn) {
      submitBookingBtn.addEventListener('click', () => {
        if (!wizard.receiptImage) {
          App.toast(t('receiptRequired'), 'error');
          return;
        }
        const doc = Store.getUserById(wizard.doctorId);
        const slots = Store.generateSlotsForDoctor(doc, wizard.date);
        const chosen = slots.find(s => s.time === wizard.time);
        if (!chosen || chosen.taken) {
          App.toast(t('slotUnavailable'), 'error');
          wizard.step = 4;
          wizard.time = null;
          App.render();
          return;
        }

        const newAppt = {
          id: 'apt-' + Date.now().toString().slice(-5),
          patientId: user.id,
          doctorId: doc.id,
          specialtyId: wizard.specialtyId,
          date: wizard.date,
          time: wizard.time,
          fee: doc.fee,
          status: 'PENDING_VERIFICATION',
          receiptImage: wizard.receiptImage,
          remindersScheduled: false,
          createdAt: new Date().toISOString()
        };
        Store.getState().appointments.unshift(newAppt);
        Store.saveState();
        resetWizard();
        App.toast(t('bookingSubmitted'), 'success');
        App.setTab('appointments');
      });
    }

    root.querySelectorAll('[data-open-refund]').forEach(btn => {
      btn.addEventListener('click', () => openRefundModal(btn.dataset.openRefund));
    });

    root.querySelectorAll('[data-view-receipt]').forEach(btn => {
      btn.addEventListener('click', () => App.openReceiptModal(btn.dataset.viewReceipt));
    });

    root.querySelectorAll('[data-preview-rx]').forEach(btn => {
      btn.addEventListener('click', () => App.openPrescriptionModal(btn.dataset.previewRx));
    });

    root.querySelectorAll('[data-download-rx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const rx = Store.getState().prescriptions.find(r => r.id === btn.dataset.downloadRx);
        if (!rx) return;
        PDF.downloadPrescriptionPdf(rx, Store.getUserById(rx.patientId), Store.getUserById(rx.doctorId));
      });
    });
  }

  return { render, bind };
})();
