import type { ReceiptDataProps } from '../components/PrintableReceipt';

export const money = (amount?: number) => amount == null ? '—' : '₹' + Number(amount).toLocaleString('en-IN', {
  maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(Number(amount)) ? 0 : 2,
});

const methods: Record<string, string> = {
  upi: 'UPI', bank_transfer: 'Bank transfer', cash: 'Cash', cheque: 'Cheque', other: 'Other', online: 'Online'
};
export const paymentMode = (value: string) => methods[value?.toLowerCase()] || value;
export const paymentDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric'
  });
};

const line = (value: string) => String(value || '').replace(/[\r\n]+/g, ' ').trim();

export function whatsappLink(receipt: ReceiptDataProps['receipt'], phone: string, url: string) {
  const { payment, student, school, feeSummary } = receipt;
  if (!/^\+[1-9]\d{9,14}$/.test(phone) || phone !== student.parentMobile ||
      !url.startsWith('https://') || feeSummary?.balance == null) {
    throw new Error('Check the parent contact and receipt before sharing.');
  }
  const message = `🏫 *${line(school.name)}*

*✅ Fee Payment Confirmation*

Dear Parent, your ward's fee payment has been successfully received.

👤 Student: ${line(student.fullName)}
📚 Class: ${line(student.className) || '—'} – ${line(student.sectionName) || '—'}
🧾 Receipt No: ${line(payment.receiptNumber)}
📅 Date: ${paymentDate(payment.paymentDate)}

━━━━━━━━━━━━━━━

💰 *Amount Paid: ${money(payment.amount)}*
📌 Pending Balance: ${money(feeSummary.balance)}
💳 Payment Mode: ${line(paymentMode(payment.paymentMethod))}

━━━━━━━━━━━━━━━

📄 *Download Fee Receipt:*
${url}

Thank you for your cooperation! 🙏

Regards,
*School Administration*

*Powered by VIDYUT*
*Schools, Made Simpler.*`;
  return 'https://wa.me/' + phone.slice(1) + '?text=' + encodeURIComponent(message);
}
