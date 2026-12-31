import { useRef, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { inPreview } from '../demo/session';
import { Modal } from './Modal';
import { PrintableReceipt, type ReceiptDataProps, WhatsAppIcon } from './PrintableReceipt';

type Receipt = ReceiptDataProps['receipt'];
type Mode = 'view' | 'share' | 'success' | 'verified';

export function useReceiptDialog() {
  const { hasPermission } = useAuth();
  const canShare = hasPermission('payments.record') || hasPermission('fees.manage');
  const [dialog, setDialog] = useState<{ mode: Mode; receipt: Receipt }>();
  const [printingPaymentId, setPending] = useState<string | null>(null);
  const [error, setError] = useState('');
  const request = useRef(0);

  function close() {
    request.current++;
    setPending(null);
    setDialog(undefined);
    setError('');
  }

  async function openReceipt(id: string, mode: Mode = 'view', saved?: Receipt) {
    const current = ++request.current;
    setError('');
    setPending(id);
    // A successful payment stays successful even if the receipt lookup fails.
    if (saved?.student && saved.school) setDialog({ mode, receipt: saved });
    try {
      const query = mode === 'verified' ? '?verified=1' : '';
      const { data } = await api.get('/payments/' + encodeURIComponent(id) + '/receipt' + query);
      if (current !== request.current) return;
      if (!data.success || data.data?.payment?.id !== id ||
          (mode === 'verified' && data.data.settlement !== 'verified')) throw new Error();
      setDialog({ mode, receipt: data.data });
    } catch (err: any) {
      if (current !== request.current) return;
      setError(mode === 'success' ? 'Payment saved. If the receipt is unavailable, reopen it from payment history.'
        : err.response?.data?.message || 'Could not open this receipt. Please try again.');
    } finally {
      if (current === request.current) setPending(null);
    }
  }

  function shareButton(payment: { id: string; receiptNumber?: string; receipt_number?: string }) {
    if (!canShare) return null;
    return <button type="button" className="receipt-share-icon" disabled={printingPaymentId === payment.id}
      onClick={() => openReceipt(payment.id, 'share')} title="Share via WhatsApp"
      aria-label={'Share via WhatsApp ' + (payment.receiptNumber || payment.receipt_number || payment.id)}>
      <WhatsAppIcon />
    </button>;
  }

  const compact = dialog?.mode !== 'view';
  const title = dialog?.mode === 'view' ? 'Fee receipt · ' + dialog.receipt.payment.receiptNumber
    : dialog?.mode === 'share' ? 'Share fee receipt' : inPreview ? 'Sample payment recorded' : 'Payment successful';
  const receiptDialog = dialog ? (
    <Modal isOpen onClose={close} title={title} maxWidth={compact ? 'md' : '4xl'}>
      {error && <p className="receipt-feedback" role="alert">{error}</p>}
      <PrintableReceipt key={dialog.receipt.payment.id} receipt={dialog.receipt} compact={compact}
        canShare={canShare} loading={!!printingPaymentId} onClose={close} />
    </Modal>
  ) : error ? <p className="receipt-feedback" role="alert">{error}</p> : null;
  return { openReceipt, printingPaymentId, shareButton, receiptDialog, isReceiptOpen: !!dialog };
}
