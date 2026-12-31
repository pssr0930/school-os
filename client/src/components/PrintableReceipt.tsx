import React, { useRef, useState, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { inPreview } from '../demo/session';
import api from '../services/api';
import { money, paymentMode, paymentDate, receiptMessage, whatsappDraft } from '../services/receiptMessage';
import { Printer, Download, Loader2, Check, CheckCircle2, Share2, Copy } from 'lucide-react';
import './receipt.css';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { numberToWordsIndian } from '../utils/numberToWords';

export interface ReceiptDataProps {
  receipt: {
    version?: string;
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
      id?: string;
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
      parentMobile?: string;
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
  compact?: boolean;
  canShare?: boolean;
  loading?: boolean;
  onClose?: () => void;
}

export function WhatsAppIcon() {
  return <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M12 1a10.9 10.9 0 0 0-9.5 16.3L1 23l5.8-1.5A10.95 10.95 0 1 0 12 1Zm0 2a9 9 0 1 1-4.9 16.6l-3.3.9.9-3.4A8.96 8.96 0 0 1 12 3Z" />
    <path d="M8.4 6.9c-.5 0-.8.2-1.1.6-.6.6-1 1.3-1 2.3 0 1.8 1.6 3.8 3.1 5.2 1.6 1.5 4.3 2.8 6 2.4 1-.2 2.1-1 2.2-2.1.1-.6 0-.8-.4-1l-2.5-1.2c-.4-.2-.6-.1-.9.3l-.9 1.1c-.2.2-.4.2-.7.1a8 8 0 0 1-3.4-3c-.2-.3-.2-.5 0-.7l.8-1c.2-.3.2-.5.1-.8l-.9-2c-.1-.2-.2-.2-.4-.2Z" />
  </svg>;
}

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
        {logo && !failed ? <img alt="School logo" crossOrigin="anonymous" src={logo} onError={() => setFailed(true)} /> :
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
          <time>{paymentDate(payment.paymentDate)}</time>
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
          <p>Mode <b>{paymentMode(payment.paymentMethod)}</b>
            {payment.transactionReference && <> · Ref. {payment.transactionReference}</>}</p>
          <p>Received by <b>{recordedByName || 'School office'}</b></p>
          {payment.notes && <p className="slip-notes">{payment.notes}</p>}
        </div>
        <span>Authorised signature</span>
      </footer>
    </article>
  );
}

type Draft = { message: string; link?: string; file?: File };

function supportsPdfSharing() {
  try {
    return typeof navigator.share === 'function' &&
      !!navigator.canShare?.({ files: [new File(['%PDF-'], 'receipt.pdf', { type: 'application/pdf' })] });
  } catch { return false; }
}

function closePendingTab(popup: Window | null) {
  try { popup?.close(); } catch { /* Browser no longer grants access to the tab. */ }
}

// A browser or extension may reject window.open, return null or restrict the
// new window. The private draft must still be reachable with a normal link.
function reserveTab() {
  let popup: Window | null = null;
  try {
    popup = window.open('about:blank', '_blank');
    if (popup) {
      popup.opener = null;
      popup.document.title = 'Preparing fee receipt';
      if (popup.document.body) popup.document.body.textContent = 'Preparing your private receipt link…';
    }
    return popup;
  } catch {
    closePendingTab(popup);
    return null;
  }
}

export const PrintableReceipt: React.FC<ReceiptDataProps> = ({ receipt: initial, onClose, compact, canShare, loading }) => {
  const [updated, setUpdated] = useState<ReceiptDataProps['receipt']>();
  const receipt = updated || initial;
  const { payment, student } = receipt;
  const mobile = student.parentMobile;
  const [feedback, setFeedback] = useState('');
  const [draft, setDraft] = useState<Draft>();
  const [canSharePdf] = useState(supportsPdfSharing);
  const [sharing, setSharing] = useState<'file' | 'link'>();
  const filename = 'Fee_Receipt_' + payment.receiptNumber.replace(/[^a-zA-Z0-9_-]/g, '_') + '.pdf';
  const tab = useRef<Window | null>(null);
  useEffect(() => () => closePendingTab(tab.current), []);
  useEffect(() => {
    if (!draft) return;
    const timer = window.setTimeout(() => {
      setDraft(undefined);
      setFeedback('');
    }, 5 * 60 * 1000);
    return () => window.clearTimeout(timer);
  }, [draft]);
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

  async function buildPdf(source: ReceiptDataProps['receipt']) {
    await ready();
    const area = printRef.current;
    if (!area) throw new Error();
    const canvas = await html2canvas(area, {
      scale: 2.5, backgroundColor: '#ffffff', useCORS: true, logging: false,
      onclone: (_doc, target) => { target.style.transform = 'none'; }
    });
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 8, 9, 194, 194 * canvas.height / canvas.width);
    if (source.version) {
      pdf.setProperties({ subject: 'VIDYUT-' + source.version });
      // Repeated shares of the same render can reuse the private PDF.
      pdf.setFileId(source.version.slice(0, 32));
      const issued = new Date(source.payment.paymentDate);
      if (Number.isFinite(issued.getTime())) pdf.setCreationDate(issued);
    }
    return pdf;
  }

  async function download() {
    if (busy || sharing) return;
    setBusy(true);
    setFeedback('');
    try {
      const pdf = await buildPdf(receipt);
      pdf.save(filename);
      if (canShare && !canSharePdf && !inPreview) setFeedback('Attach the downloaded PDF in the parent’s WhatsApp chat to send it without a link.');
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setFeedback('PDF generation failed. Use Save as PDF in the print dialog.');
      if (printRef.current) window.print();
    } finally {
      setBusy(false);
    }
  }

  async function sendFile(file: File, message: string) {
    try {
      const files = [file];
      if (!navigator.canShare({ files })) {
        setFeedback('This browser cannot share this PDF. Download it and attach it in WhatsApp.');
        return;
      }
      await navigator.share(navigator.canShare({ files, text: message }) ? { files, text: message } : { files });
      setFeedback('If WhatsApp omitted the caption, use Copy message to paste it into the chat.');
    } catch (error: any) {
      if (error.name === 'AbortError') setFeedback('Sharing cancelled. Your PDF is ready.');
      else setFeedback('Tap Share PDF again or download the PDF and attach it in WhatsApp.');
    }
  }

  async function copyMessage() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.message);
      setFeedback('Message copied. Paste it in the parent’s WhatsApp chat.');
    } catch {
      setFeedback('Allow clipboard access in your browser to copy the message.');
    }
  }

  async function share(kind: 'link' | 'file') {
    if (busy || sharing || inPreview || !mobile || !payment.id || !canShare) return;
    setFeedback('');
    setSharing(kind);
    if (kind === 'link') tab.current = reserveTab();
    let failure = 'Could not verify the saved receipt. Reopen it from payment history and try again.';
    try {
      if (kind === 'file' && draft?.file) {
        await sendFile(draft.file, draft.message);
        return;
      }
      setDraft(undefined);
      const path = '/payments/' + encodeURIComponent(payment.id) + '/receipt';
      const { data } = await api.get(path + '?share=1', { timeout: 30000 });
      const fresh: ReceiptDataProps['receipt'] = data.data;
      if (!fresh?.version || fresh.payment.id !== payment.id || fresh.school.id !== receipt.school.id ||
          fresh.student.id !== student.id || !printRef.current) throw new Error();
      flushSync(() => setUpdated(fresh));
      if (fresh.student.parentMobile !== mobile || Number(fresh.payment.amount) !== Number(payment.amount) ||
          fresh.payment.receiptNumber !== payment.receiptNumber || fresh.student.fullName !== student.fullName) {
        setFeedback('Receipt details changed. Review them before sharing again.');
        return;
      }
      if (fresh.feeSummary?.balance == null) {
        setFeedback('The fee balance is unavailable. Check the student ledger before sharing.');
        return;
      }
      failure = 'The browser could not generate the receipt PDF. Refresh the page and try again.';
      const pdf = (await buildPdf(fresh)).output('blob');
      if (!printRef.current) return;
      if (kind === 'file') {
        const file = new File([pdf], filename, { type: 'application/pdf' });
        const message = receiptMessage(fresh);
        setDraft({ file, message });
        // A slow render can outlast user activation. A second tap shares the
        // prepared file immediately, without any upload or another payment.
        if (navigator.userActivation?.isActive === false) {
          setFeedback('PDF ready. Tap Share PDF again, then choose WhatsApp and the parent.');
        } else {
          await sendFile(file, message);
        }
        return;
      }
      failure = 'Could not upload the PDF or get its private link. Check your connection and retry sharing.';
      const result = await api.post(path + '/share', pdf, {
        headers: { 'Content-Type': 'application/pdf' }, timeout: 45000
      });
      if (!printRef.current) return;
      const { url, phone } = result.data.data;
      failure = 'Could not verify the WhatsApp number or link. Reopen the receipt and check the parent mobile.';
      const prepared = whatsappDraft(fresh, phone, url);
      setDraft(prepared);
      try {
        if (tab.current && !tab.current.closed) {
          tab.current.location.replace(prepared.link);
          tab.current = null;
          setFeedback('Review the message in WhatsApp and press Send. The receipt link expires in 24 hours.');
          return;
        }
      } catch { /* The direct link below also works if navigation is restricted. */ }
      setFeedback('Your receipt is ready. Use the link below to review and send. The receipt link expires in 24 hours.');
    } catch (err: any) {
      const detail = err.response?.data?.message;
      setFeedback((detail || failure) + ' The payment is still recorded.');
    } finally {
      closePendingTab(tab.current);
      tab.current = null;
      setSharing(undefined);
    }
  }

  const disabled = loading || busy || !!sharing;
  const whatsApp = canShare && <button type="button" className="receipt-whatsapp" onClick={() => share('link')}
    disabled={disabled || !mobile || inPreview}>
    {sharing === 'link' ? <Loader2 className="animate-spin" /> : <WhatsAppIcon />}
    {sharing === 'link' ? 'Preparing link…' : compact ? 'Send via WhatsApp' : 'WhatsApp'}
  </button>;
  const fileButton = canSharePdf && canShare && !inPreview && mobile && <button type="button"
    disabled={disabled} onClick={() => share('file')} title="Choose WhatsApp and the parent in the share menu">
    {sharing === 'file' ? <Loader2 className="animate-spin" /> : <Share2 />}
    {sharing === 'file' ? 'Preparing PDF…' : 'Share PDF'}
  </button>;
  const downloadButton = <button type="button" onClick={download} disabled={disabled}>
    {busy ? <Loader2 className="animate-spin" /> : saved ? <Check /> : <Download />}
    {busy ? 'Preparing…' : saved ? 'Saved' : compact ? 'Download PDF Receipt' : 'Download PDF'}
  </button>;
  const hint = inPreview ? 'Sample receipt. WhatsApp sharing is disabled in preview.'
    : !mobile ? 'Add a valid parent or guardian mobile number in the student profile to use WhatsApp.' : '';

  return (
    <div className={compact ? 'receipt-preview receipt-compact' : 'receipt-preview'}>
      {/* Keep browser header/footer space at zero only while this receipt is open. */}
      <style media="print">{'@page { size: A4 portrait; margin: 0; }'}</style>
      {compact ? <div className="receipt-confirmation no-print">
        <CheckCircle2 className="receipt-check" aria-hidden="true" />
        <p>Amount paid</p>
        <strong>{money(payment.amount)}</strong>
        <dl>
          <div><dt>Student</dt><dd>{student.fullName}</dd></div>
          <div><dt>Receipt no.</dt><dd>{payment.receiptNumber}</dd></div>
          <div><dt>Parent mobile</dt><dd>{mobile || (inPreview ? student.fatherPhone || student.motherPhone || 'Sample' : 'Unavailable')}</dd></div>
        </dl>
        <div className="receipt-actions">
          {whatsApp}
          {fileButton}
          {downloadButton}
          <button type="button" onClick={onClose}>Close</button>
        </div>
      </div> : (
        <div className="receipt-actions no-print">
          <span>A4 · Parent &amp; school copies</span>
          {whatsApp}
          {fileButton}
          {downloadButton}
          <button disabled={disabled} onClick={async () => { await ready(); window.print(); }}><Printer />Print</button>
        </div>
      )}
      {(feedback || (canShare && hint)) && <p className="receipt-feedback no-print" role="status">{feedback || hint}</p>}
      {draft && <div className="receipt-links no-print">
        {draft.link && <a href={draft.link} className="receipt-draft" target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon /> Open WhatsApp
        </a>}
        <button type="button" className="receipt-draft" onClick={copyMessage}><Copy size={16} /> Copy message</button>
      </div>}
      <div ref={preview} className="receipt-frame" aria-hidden={compact} style={{ height: 1050 * scale }}>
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
