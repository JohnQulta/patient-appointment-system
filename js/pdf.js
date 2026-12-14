window.ClinicApp = window.ClinicApp || {};

window.ClinicApp.PDF = (() => {
  // Pure client-side PDF 1.4 generator (works 100% offline with zero dependencies)
  function escapePdfText(str) {
    return String(str || '')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function wrapLines(text, maxChars) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let current = '';
    for (const w of words) {
      if ((current + ' ' + w).trim().length > maxChars) {
        if (current) lines.push(current.trim());
        current = w;
      } else {
        current = (current + ' ' + w).trim();
      }
    }
    if (current) lines.push(current.trim());
    return lines.length ? lines : [''];
  }

  function downloadPrescriptionPdf(rx, patient, doctor) {
    const cmds = [];
    let y = 780;

    // Header teal bar
    cmds.push('0.05 0.58 0.53 rg');
    cmds.push('0 740 595 102 re f');

    // Clinic Title
    cmds.push('1 1 1 rg');
    cmds.push(`BT /F2 20 Tf 40 795 Td (${escapePdfText('SHIFA CLINIC — DIGITAL PRESCRIPTION')}) Tj ET`);
    cmds.push(`BT /F1 11 Tf 40 770 Td (${escapePdfText('Standardized Medical Prescription | Verified Electronic Copy')}) Tj ET`);
    cmds.push(`BT /F1 10 Tf 40 752 Td (${escapePdfText('Rx ID: ' + rx.id + '   |   Date: ' + rx.date)}) Tj ET`);

    // Patient & Doctor info
    y = 708;
    cmds.push('0.06 0.09 0.16 rg');
    cmds.push(`BT /F2 12 Tf 40 ${y} Td (${escapePdfText('Patient: ' + (patient ? patient.name : 'Patient'))}) Tj ET`);
    cmds.push(`BT /F1 11 Tf 320 ${y} Td (${escapePdfText('Doctor: ' + (doctor ? doctor.name : 'Doctor'))}) Tj ET`);
    y -= 18;
    cmds.push('0.28 0.33 0.41 rg');
    cmds.push(`BT /F1 10 Tf 40 ${y} Td (${escapePdfText('Phone: ' + (patient ? patient.phone : '-'))}) Tj ET`);
    cmds.push(`BT /F1 10 Tf 320 ${y} Td (${escapePdfText('Room: ' + (doctor && doctor.room ? doctor.room : 'Main'))}) Tj ET`);

    // Divider
    y -= 16;
    cmds.push('0.88 0.91 0.94 RG 1 w 40 ' + y + ' m 555 ' + y + ' l S');

    // Diagnosis
    y -= 26;
    cmds.push('0.05 0.58 0.53 rg');
    cmds.push(`BT /F2 12 Tf 40 ${y} Td (DIAGNOSIS) Tj ET`);
    y -= 18;
    cmds.push('0.06 0.09 0.16 rg');
    for (const line of wrapLines(rx.diagnosis, 82)) {
      cmds.push(`BT /F1 11 Tf 40 ${y} Td (${escapePdfText(line)}) Tj ET`);
      y -= 16;
    }

    // Rx Medications
    y -= 14;
    cmds.push('0.05 0.58 0.53 rg');
    cmds.push(`BT /F2 14 Tf 40 ${y} Td (Rx  MEDICATIONS) Tj ET`);
    y -= 22;

    (rx.medications || []).forEach((med, idx) => {
      cmds.push('0.97 0.98 0.99 rg');
      cmds.push(`40 ${y - 34} 515 48 re f`);
      cmds.push('0.06 0.09 0.16 rg');
      cmds.push(`BT /F2 11 Tf 52 ${y} Td (${escapePdfText(`${idx + 1}. ${med.name}`)}) Tj ET`);
      cmds.push('0.28 0.33 0.41 rg');
      const details = `Dosage: ${med.dosage}   |   Frequency: ${med.frequency}   |   Duration: ${med.duration}`;
      cmds.push(`BT /F1 10 Tf 52 ${y - 18} Td (${escapePdfText(details)}) Tj ET`);
      y -= 62;
    });

    // Usage Instructions
    if (rx.instructions) {
      y -= 8;
      cmds.push('0.05 0.58 0.53 rg');
      cmds.push(`BT /F2 12 Tf 40 ${y} Td (INSTRUCTIONS & NOTES) Tj ET`);
      y -= 18;
      cmds.push('0.06 0.09 0.16 rg');
      for (const line of wrapLines(rx.instructions, 84)) {
        cmds.push(`BT /F1 10.5 Tf 40 ${y} Td (${escapePdfText(line)}) Tj ET`);
        y -= 15;
      }
    }

    // Footer
    cmds.push('0.88 0.91 0.94 RG 1 w 40 72 m 555 72 l S');
    cmds.push('0.39 0.45 0.55 rg');
    cmds.push(`BT /F1 9 Tf 40 52 Td (${escapePdfText('Generated digitally by Shifa Clinic Patient Appointment Booking System.')}) Tj ET`);
    cmds.push(`BT /F1 9 Tf 40 38 Td (${escapePdfText('For Arabic/Unicode rendering, use the Print / Save as PDF button in the preview window.')}) Tj ET`);

    const stream = cmds.join('\n');
    const objects = [
      '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
      '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
      '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >> endobj',
      '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
      '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj',
      `6 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(pdf.length);
      pdf += obj + '\n';
    }
    const xrefPos = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

    const blob = new Blob([pdf], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Shifa-Prescription-${rx.id}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return { downloadPrescriptionPdf };
})();
