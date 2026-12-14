window.ClinicApp = window.ClinicApp || {};

window.ClinicApp.Store = (() => {
  const STORAGE_KEY = 'shifa_clinic_state_v1';
  const CLINIC_INSTAPAY = '0100-555-0199';

  function isoDateOffset(daysFromToday) {
    const d = new Date();
    d.setDate(d.getDate() + daysFromToday);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function makeSampleReceiptSvg(refNo, amount, senderPhone) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="240" viewBox="0 0 380 240">
      <rect width="380" height="240" rx="14" fill="#0f172a"/>
      <rect x="16" y="16" width="348" height="208" rx="10" fill="#ffffff"/>
      <rect x="16" y="16" width="348" height="52" rx="10" fill="#0d9488"/>
      <text x="34" y="48" fill="#ffffff" font-family="Arial,sans-serif" font-size="18" font-weight="bold">InstaPay Transfer Receipt</text>
      <text x="34" y="96" fill="#059669" font-family="Arial,sans-serif" font-size="14" font-weight="bold">✓ Transfer Successful</text>
      <text x="34" y="124" fill="#334155" font-family="Arial,sans-serif" font-size="13">Amount: ${amount} EGP</text>
      <text x="34" y="148" fill="#334155" font-family="Arial,sans-serif" font-size="13">To: Shifa Clinic (${CLINIC_INSTAPAY})</text>
      <text x="34" y="172" fill="#334155" font-family="Arial,sans-serif" font-size="13">From: ${senderPhone}</text>
      <text x="34" y="198" fill="#64748b" font-family="Arial,sans-serif" font-size="12">Ref #: ${refNo}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function createSeedState() {
    const today = isoDateOffset(0);
    const tomorrow = isoDateOffset(1);
    const inTwoDays = isoDateOffset(2);

    return {
      clinicInstaPay: CLINIC_INSTAPAY,
      currentUserId: null,
      specialties: [
        { id: 'ophthalmology', icon: '👁️', color: '#e0f2fe' },
        { id: 'dentistry', icon: '🦷', color: '#ccfbf1' },
        { id: 'cardiology', icon: '❤️', color: '#fee2e2' },
        { id: 'dermatology', icon: '✨', color: '#fef3c7' },
        { id: 'pediatrics', icon: '🧸', color: '#ede9fe' },
        { id: 'orthopedics', icon: '🦴', color: '#dcfce7' }
      ],
      users: [
        {
          id: 'u-pat-1',
          role: 'patient',
          name: 'Omar Hassan',
          nameAr: 'عمر حسن',
          email: 'patient@shifa.clinic',
          phone: '01012345678',
          password: 'password123'
        },
        {
          id: 'u-pat-2',
          role: 'patient',
          name: 'Salma Adel',
          nameAr: 'سلمى عادل',
          email: 'salma@shifa.clinic',
          phone: '01122334455',
          password: 'password123'
        },
        {
          id: 'u-doc-1',
          role: 'doctor',
          name: 'Dr. Layla Mansour',
          nameAr: 'د. ليلى منصور',
          email: 'doctor@shifa.clinic',
          phone: '01001112233',
          password: 'password123',
          specialtyId: 'ophthalmology',
          fee: 350,
          room: '201',
          experience: 12,
          workingDays: [0, 1, 2, 3, 4, 6],
          startHour: 10,
          endHour: 16
        },
        {
          id: 'u-doc-2',
          role: 'doctor',
          name: 'Dr. Karim Nabil',
          nameAr: 'د. كريم نبيل',
          email: 'karim@shifa.clinic',
          phone: '01002223344',
          password: 'password123',
          specialtyId: 'dentistry',
          fee: 400,
          room: '104',
          experience: 9,
          workingDays: [0, 1, 2, 3, 4],
          startHour: 11,
          endHour: 17
        },
        {
          id: 'u-doc-3',
          role: 'doctor',
          name: 'Dr. Tarek El-Sayed',
          nameAr: 'د. طارق السيد',
          email: 'tarek@shifa.clinic',
          phone: '01003334455',
          password: 'password123',
          specialtyId: 'cardiology',
          fee: 500,
          room: '305',
          experience: 16,
          workingDays: [0, 2, 4, 6],
          startHour: 12,
          endHour: 18
        },
        {
          id: 'u-doc-4',
          role: 'doctor',
          name: 'Dr. Nourhan Fathy',
          nameAr: 'د. نورهان فتحي',
          email: 'nourhan@shifa.clinic',
          phone: '01004445566',
          password: 'password123',
          specialtyId: 'dermatology',
          fee: 300,
          room: '208',
          experience: 7,
          workingDays: [0, 1, 3, 4, 6],
          startHour: 10,
          endHour: 15
        },
        {
          id: 'u-doc-5',
          role: 'doctor',
          name: 'Dr. Hany Girgis',
          nameAr: 'د. هاني جرجس',
          email: 'hany@shifa.clinic',
          phone: '01005556677',
          password: 'password123',
          specialtyId: 'pediatrics',
          fee: 320,
          room: '102',
          experience: 14,
          workingDays: [0, 1, 2, 3, 4, 6],
          startHour: 10,
          endHour: 16
        },
        {
          id: 'u-doc-6',
          role: 'doctor',
          name: 'Dr. Mostafa Zaki',
          nameAr: 'د. مصطفى زكي',
          email: 'mostafa@shifa.clinic',
          phone: '01006667788',
          password: 'password123',
          specialtyId: 'orthopedics',
          fee: 450,
          room: '302',
          experience: 11,
          workingDays: [1, 2, 3, 4, 6],
          startHour: 13,
          endHour: 19
        },
        {
          id: 'u-rec-1',
          role: 'receptionist',
          name: 'Mona Samir',
          nameAr: 'منى سمير',
          email: 'reception@shifa.clinic',
          phone: '01007778899',
          password: 'password123'
        },
        {
          id: 'u-nur-1',
          role: 'nurse',
          name: 'Heba Youssef',
          nameAr: 'هبة يوسف',
          email: 'nurse@shifa.clinic',
          phone: '01008889900',
          password: 'password123'
        },
        {
          id: 'u-adm-1',
          role: 'admin',
          name: 'Youssef Admin',
          nameAr: 'يوسف (الإدارة)',
          email: 'admin@shifa.clinic',
          phone: '01009990011',
          password: 'password123'
        }
      ],
      appointments: [
        {
          id: 'apt-1001',
          patientId: 'u-pat-1',
          doctorId: 'u-doc-1',
          specialtyId: 'ophthalmology',
          date: today,
          time: '14:00',
          fee: 350,
          status: 'CONFIRMED',
          receiptImage: makeSampleReceiptSvg('IP-884120', 350, '01012345678'),
          remindersScheduled: true,
          createdAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: 'apt-1002',
          patientId: 'u-pat-1',
          doctorId: 'u-doc-2',
          specialtyId: 'dentistry',
          date: inTwoDays,
          time: '12:00',
          fee: 400,
          status: 'CONFIRMED',
          receiptImage: makeSampleReceiptSvg('IP-884215', 400, '01012345678'),
          remindersScheduled: true,
          createdAt: new Date(Date.now() - 36000000).toISOString()
        },
        {
          id: 'apt-1003',
          patientId: 'u-pat-2',
          doctorId: 'u-doc-1',
          specialtyId: 'ophthalmology',
          date: tomorrow,
          time: '11:00',
          fee: 350,
          status: 'PENDING_VERIFICATION',
          receiptImage: makeSampleReceiptSvg('IP-884990', 350, '01122334455'),
          remindersScheduled: false,
          createdAt: new Date(Date.now() - 1800000).toISOString()
        },
        {
          id: 'apt-1004',
          patientId: 'u-pat-2',
          doctorId: 'u-doc-3',
          specialtyId: 'cardiology',
          date: inTwoDays,
          time: '15:00',
          fee: 500,
          status: 'REFUND_PENDING',
          receiptImage: makeSampleReceiptSvg('IP-883001', 500, '01122334455'),
          refund: {
            payoutTarget: '01122334455',
            tier: 'FULL_100',
            percent: 100,
            amount: 500,
            requestedAt: new Date(Date.now() - 3600000).toISOString()
          },
          createdAt: new Date(Date.now() - 96000000).toISOString()
        }
      ],
      prescriptions: [
        {
          id: 'rx-5001',
          appointmentId: 'apt-1001',
          patientId: 'u-pat-1',
          doctorId: 'u-doc-1',
          date: today,
          diagnosis: 'Mild Dry Eye Syndrome & Seasonal Allergic Conjunctivitis',
          medications: [
            {
              name: 'Systane Ultra Lubricant Eye Drops',
              dosage: '1-2 drops each eye',
              frequency: '4 times daily',
              duration: '14 days'
            },
            {
              name: 'Olopatadine 0.1% Ophthalmic Solution',
              dosage: '1 drop each eye',
              frequency: 'Twice daily',
              duration: '10 days'
            }
          ],
          instructions: 'Wait 10 minutes between different eye drops. Avoid rubbing eyes and reduce screen glare.'
        }
      ],
      notifications: [
        {
          id: 'n-1',
          userId: 'u-pat-1',
          type: 'reminder',
          titleEn: '24-Hour Appointment Reminder',
          titleAr: 'تذكير بالموعد قبل 24 ساعة',
          bodyEn: 'Reminder: Your visit with Dr. Layla Mansour is scheduled today at 14:00 (Room 201).',
          bodyAr: 'تذكير: موعدك مع د. ليلى منصور اليوم الساعة 14:00 (عيادة 201).',
          read: false,
          createdAt: new Date(Date.now() - 7200000).toISOString()
        },
        {
          id: 'n-2',
          userId: 'u-pat-1',
          type: 'reminder',
          titleEn: '1-Hour Appointment Reminder',
          titleAr: 'تذكير بالموعد قبل ساعة',
          bodyEn: 'Your appointment with Dr. Layla Mansour starts in 1 hour. Wait comfortably for your Doctor is Ready alert.',
          bodyAr: 'موعدك مع د. ليلى منصور يبدأ خلال ساعة. انتظر تنبيه "الطبيب جاهز" للدخول.',
          read: false,
          createdAt: new Date(Date.now() - 1800000).toISOString()
        }
      ]
    };
  }

  let state = null;
state = loadState();
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Could not load saved state:', e);
    }
    const seed = createSeedState();
    saveState(seed);
    return seed;
  }

  function saveState(next = state) {
    state = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not persist state:', e);
    }
  }

  function resetDemo() {
    state = createSeedState();
    saveState(state);
  }

  function getState() {
    return state;
  }

  function getCurrentUser() {
    return state.users.find(u => u.id === state.currentUserId) || null;
  }

  function getUserById(id) {
    return state.users.find(u => u.id === id) || null;
  }

  function displayName(user) {
    if (!user) return '';
    return window.ClinicApp.I18n.lang === 'ar' && user.nameAr ? user.nameAr : user.name;
  }

  function login(email, password) {
    const user = state.users.find(
      u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!user) return null;
    state.currentUserId = user.id;
    saveState();
    return user;
  }

  function loginAsRole(role) {
    const user = state.users.find(u => u.role === role);
    if (!user) return null;
    state.currentUserId = user.id;
    saveState();
    return user;
  }

  function registerPatient({ name, email, phone, password }) {
    const exists = state.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) return { error: 'emailExists' };
    const newUser = {
      id: 'u-pat-' + Date.now(),
      role: 'patient',
      name: name.trim(),
      nameAr: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password
    };
    state.users.push(newUser);
    state.currentUserId = newUser.id;
    saveState();
    return { user: newUser };
  }

  function logout() {
    state.currentUserId = null;
    saveState();
  }

  function generateSlotsForDoctor(doctor, dateStr) {
    if (!doctor || !dateStr) return [];
    const dayOfWeek = new Date(dateStr + 'T00:00:00').getDay();
    if (!(doctor.workingDays || []).includes(dayOfWeek)) return [];

    const start = doctor.startHour || 10;
    const end = doctor.endHour || 16;
    const slots = [];
    for (let h = start; h < end; h++) {
      for (const m of ['00', '30']) {
        const time = `${String(h).padStart(2, '0')}:${m}`;
        const taken = state.appointments.some(
          a =>
            a.doctorId === doctor.id &&
            a.date === dateStr &&
            a.time === time &&
            ['PENDING_VERIFICATION', 'CONFIRMED', 'CALLING', 'COMPLETED'].includes(a.status)
        );
        slots.push({ time, taken });
      }
    }
    return slots;
  }

  function addNotification({ userId, type, titleEn, titleAr, bodyEn, bodyAr, appointmentId }) {
    state.notifications.unshift({
      id: 'n-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      userId,
      type,
      titleEn,
      titleAr,
      bodyEn,
      bodyAr,
      appointmentId: appointmentId || null,
      read: false,
      createdAt: new Date().toISOString()
    });
    saveState();
  }

  function calculateRefundTier(appointment) {
    const dt = new Date(`${appointment.date}T${appointment.time}:00`);
    const hoursRemaining = (dt.getTime() - Date.now()) / 3600000;
    if (hoursRemaining >= 12) {
      return { tier: 'FULL_100', percent: 100, amount: appointment.fee, hoursRemaining };
    }
    if (hoursRemaining > 0) {
      return { tier: 'HALF_50', percent: 50, amount: Math.round(appointment.fee * 0.5), hoursRemaining };
    }
    return { tier: 'NONE_0', percent: 0, amount: 0, hoursRemaining };
  }

  function playAlertSoundAndVibrate() {
    try {
      if (navigator.vibrate) {
        navigator.vibrate([220, 100, 220, 100, 420]);
      }
    } catch (_) {}

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [587.33, 783.99, 1046.5]; // D5 -> G5 -> C6 pleasant clinic chime
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.16);
        gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + i * 0.16 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.16 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.16);
        osc.stop(ctx.currentTime + i * 0.16 + 0.48);
      });
    } catch (_) {}
  }

  return {
    getState,
    saveState,
    resetDemo,
    getCurrentUser,
    getUserById,
    displayName,
    login,
    loginAsRole,
    registerPatient,
    logout,
    generateSlotsForDoctor,
    addNotification,
    calculateRefundTier,
    playAlertSoundAndVibrate,
    makeSampleReceiptSvg,
    isoDateOffset
  };
})();
