import React, { useRef, useState, useEffect } from 'react';
import { Printer, Download, Loader2, Check } from 'lucide-react';
import './receipt.css';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { numberToWordsIndian } from '../utils/numberToWords';

export interface ReceiptDataProps {
  receipt: {
    payment: {
      id?: string;
      receiptNumber: string;
      paymentDate: string;
      amount: number;
      paymentMethod: string;
      transactionReference?: string;
      notes?: string;
    };
    school: {
      name: string;
      address: string;
      city?: string;
      state?: string;
      phone: string;
      email?: string;
      defaultCurrency?: string;
      schoolCode?: string;
      school_code?: string;
      postalCode?: string;
      logoUrl?: string;
      logo_url?: string;
    };
    student: {
      id?: string;
      fullName: string;
      registrationNumber: string;
      studentCode?: string;
      className: string;
      sectionName: string;
      fatherName?: string;
      fatherPhone?: string;
      motherPhone?: string;
    };
    feeStructure?: Record<string, number | string>;
    feeSummary?: {
      previousYearDue?: number;
      previous_year_due?: number;
      baseFee?: number;
      base_fee?: number;
      concessionAmount?: number;
      concession_amount?: number;
      finalFee?: number;
      final_fee?: number;
      amountPaid?: number;
      amount_paid?: number;
      balance?: number;
    };
    recordedByName?: string;
  };
  onClose?: () => void;
}

const money = (amount?: number) => amount == null ? '—' : '₹' + Number(amount).toLocaleString('en-IN', {
  maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(Number(amount)) ? 0 : 2,
});
const methods: Record<string,string> = { upi: 'UPI', bank_transfer: 'Bank transfer', cash: 'Cash', cheque: 'Cheque', other: 'Other' };

const feeHeads = [
  ['Tuition fee', 'tuition'], ['Admission fee', 'admission'], ['Examination fee', 'examination'],
  ['Transport', 'transport'], ['Books', 'books'], ['Uniform', 'uniform'], ['Other fees', 'other'],
] as const;

function feeItems({ feeStructure, feeSummary }: ReceiptDataProps['receipt']) {
  const base = feeSummary?.baseFee ?? feeSummary?.base_fee;
  const items = feeHeads.map(([label, key]) => ({
    label, value: Number(feeStructure?.[key + 'Fee'] ?? feeStructure?.[key + '_fee'] ?? 0),
  })).filter(item => item.value > 0);
  // A revised class fee schedule may no longer match this student's assessed fee.
  const sum = items.reduce((total, item) => total + item.value, 0);
  return base != null && items.length && Math.abs(sum - base) < 0.005
    ? items : [{ label: 'School fees', value: base }];
}

function ReceiptHalf({ receipt, copy }: Pick<ReceiptDataProps, 'receipt'> & { copy: string }) {
  const { school, payment, student, feeSummary: fees, recordedByName } = receipt;
  const [failed, setFailed] = useState(false);
  const logo = school.logoUrl || school.logo_url;
  const name = school.name || 'School';
  const code = school.schoolCode || school.school_code;
  const initials = name.replace(/ · DEMO$/, '').split(/\s+/).slice(0, 3).map(word => word.charAt(0)).join('');
  const date = new Date(payment.paymentDate);
  const amount = Number(payment.amount);
  const address = [school.address, school.city, school.state, school.postalCode].filter(Boolean).join(', ');
  const contact = [school.phone, school.email].filter(Boolean).join('   ·   ');
  const items = feeItems(receipt);
  const details = [
    ['Student', student.fullName],
    ['Reg. no.', student.registrationNumber],
    ['Class', [student.className, student.sectionName].filter(Boolean).join(' · ')],
    ['Parent / guardian', student.fatherName],
  ];
  const previous = fees?.previousYearDue ?? fees?.previous_year_due;
  const concession = fees?.concessionAmount ?? fees?.concession_amount;
  return (
    <article className="fee-slip" data-dense={items.length > 5 || name.length > 60}>
      <header>
        {logo && !failed ? <img alt="School logo" src={logo} onError={() => setFailed(true)} /> :
          <span className="slip-monogram">{initials.toUpperCase()}</span>}
        <div className="slip-school">
          <strong>{name}</strong>
          {address && <p>{address}</p>}
          {contact && <p>{contact}</p>}
          {code && <p>School code · {code}</p>}
        </div>
        <div className="slip-copy">
          <div>Fee receipt <b>{copy}</b></div>
          <p>Receipt no. <strong>{payment.receiptNumber}</strong></p>
          <time>{Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</time>
        </div>
      </header>
      <dl>{details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || '—'}</dd></div>)}</dl>
      <table>
        <thead><tr><th>Fee particulars</th><th>Amount (₹)</th></tr></thead>
        <tbody>{items.map(({ label, value }) => <tr key={label}><td>{label}</td><td>{money(value)}</td></tr>)}</tbody>
      </table>
      <div className="slip-totals">
        <div className="slip-ledger">
          <span>Previous due <b>{money(previous)}</b></span>
          <span>Concession <b>{money(concession)}</b></span>
          <span>Total payable <b>{money(fees?.finalFee ?? fees?.final_fee)}</b></span>
          <span>Paid to date <b>{money(fees?.amountPaid ?? fees?.amount_paid)}</b></span>
        </div>
        <div className="slip-amounts">
          <span>Amount paid <strong>{money(amount)}</strong></span>
          <span className={Number(fees?.balance) > 0 ? 'slip-due' : ''}>
            {fees?.balance === 0 ? 'Paid in full' : 'Balance due'} <strong>{money(fees?.balance)}</strong>
          </span>
        </div>
        <p>In words <b>{numberToWordsIndian(amount)}</b></p>
      </div>
      <footer>
        <div>
          <p>Mode <b>{methods[payment.paymentMethod?.toLowerCase()] || payment.paymentMethod}</b>
            {payment.transactionReference && <> · Ref. {payment.transactionReference}</>}</p>
          <p>Received by <b>{recordedByName || 'School office'}</b></p>
          {payment.notes && <p className="slip-notes">{payment.notes}</p>}
        </div>
        <span>Authorised signature</span>
      </footer>
    </article>
  );
}

export const PrintableReceipt: React.FC<ReceiptDataProps> = ({ receipt }) => {
  const printRef = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const original = document.title;
    document.title = 'Fee receipt ' + receipt.payment.receiptNumber;
    return () => { document.title = original; };
  }, [receipt.payment.receiptNumber]);

  useEffect(() => {
    const host = preview.current!;
    const observer = new ResizeObserver(() => setScale(Math.min(1, host.clientWidth / 734)));
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  async function ready() {
    await document.fonts.ready;
    await Promise.all(Array.from(printRef.current?.querySelectorAll('img') || [], img => img.decode().catch(() => {})));
  }

  async function download() {
    if (!printRef.current || busy) return;
    setBusy(true);
    try {
      await ready();
      const logo = printRef.current.querySelector('img');
      if (logo && /^https?:/.test(logo.src) && new URL(logo.src).origin !== location.origin) {
        // Native printing preserves remote logos that cannot be read by a canvas.
        const probe = new Image();
        probe.crossOrigin = 'anonymous';
        probe.src = logo.src;
        await probe.decode();
      }
      const canvas = await html2canvas(printRef.current, {
        scale: 2.5, backgroundColor: '#ffffff', useCORS: true, logging: false,
        onclone: doc => { doc.querySelector<HTMLElement>('.printable-receipt-area')!.style.transform = 'none'; }
      });
      const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 8, 9, 194, 194 * canvas.height / canvas.width);
      pdf.save('Fee_Receipt_' + receipt.payment.receiptNumber.replace(/[^a-zA-Z0-9_-]/g, '_') + '.pdf');
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      window.print();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="receipt-preview">
      {/* Keep browser header/footer space at zero only while this receipt is open. */}
      <style media="print">{'@page { size: A4 portrait; margin: 0; }'}</style>
      <div className="receipt-actions no-print">
        <span>A4 · Parent &amp; school copies</span>
        <button onClick={download} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : saved ? <Check /> : <Download />}
          {busy ? 'Preparing…' : saved ? 'Saved' : 'Download PDF'}
        </button>
        <button onClick={async () => { await ready(); window.print(); }}><Printer />Print</button>
      </div>
      <div ref={preview} className="receipt-frame" style={{ height: 1050 * scale }}>
        <div ref={printRef} className="printable-receipt-area" style={{ transform: 'scale(' + scale + ')' }}>
          <ReceiptHalf receipt={receipt} copy="Parent copy" />
          <div className="slip-cut" aria-hidden="true" />
          <ReceiptHalf receipt={receipt} copy="School copy" />
        </div>
      </div>
    </div>
  );
};

export default PrintableReceipt;
