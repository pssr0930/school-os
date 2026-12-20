import { inPreview } from '../../demo/session';
import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { PrintableReceipt } from '../../components/PrintableReceipt';
import api from '../../services/api';
import { ArrowLeft, ChevronRight, GraduationCap, IndianRupee, Receipt, Plus, Printer, Search, AlertCircle, Loader2, ChevronDown, CheckCircle2, RefreshCw, MessageSquare, X } from 'lucide-react';
import { Modal } from '../../components/Modal';
import './school-forms.css';
import './payment-entry.css';

const parentName = (s: any) => s.parentDetails?.fatherName || s.parentDetails?.motherName || s.parentName;
const parentPhone = (s: any) => s.parentDetails?.fatherPhone || s.parentDetails?.motherPhone || s.parentPhone;

export const PaymentsPage: React.FC = () => {
  const pageRoot = React.useRef<HTMLDivElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedStudentId = searchParams.get('studentId');
  const [payments, setPayments] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  
  // Ledger Filter State
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [ledgerClassFilter, setLedgerClassFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const recording = searchParams.get('record') === '1' || Boolean(selectedStudentId);
  const [classFilter, setClassFilter] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [duesOnly, setDuesOnly] = useState(false);
  const [selectedStudentFeeSummary, setSelectedStudentFeeSummary] = useState<any>(null);
  const [isFeeLoading, setIsFeeLoading] = useState(false);
  const [entryError, setEntryError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [enteredAmount, setAmount] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'UPI' | 'bank_transfer' | 'cheque' | 'other'>('UPI');
  const [transactionReference, setTransactionReference] = useState('');
  const [notes, setNotes] = useState('');

  // Receipt Modal State
  const [receiptData, setReceiptData] = useState<any>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [printingPaymentId, setPrintingPaymentId] = useState<string | null>(null);

  // Automatic Payment SMS Notification & Retry State
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`));
  const [retryingPaymentId, setRetryingPaymentId] = useState<string | null>(null);
  const [smsNotification, setSmsNotification] = useState<{
    type: 'success' | 'warning' | 'error';
    title: string;
    message: string;
    paymentId?: string;
    canRetry?: boolean;
  } | null>(null);

  React.useLayoutEffect(() => {
    // The directory and form share a route and a scroll container.
    pageRoot.current?.closest('main')?.scrollTo({ top: 0, behavior: 'instant' });
    setAmount(null);
    setSelectedStudentFeeSummary(null);
    setTransactionReference('');
    setNotes('');
    setEntryError('');
    if (!recording) {
      setStudentSearch('');
      setClassFilter('');
      setDuesOnly(false);
    }
  }, [recording, selectedStudentId]);

  useEffect(() => {
    if (recording) {
      const close = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && !isSubmitting && !event.defaultPrevented && !(event.target instanceof HTMLInputElement && event.target.type === 'search' && event.target.value)) {
          setSearchParams(selectedStudentId ? { record: '1' } : {}, { replace: true });
        }
      };
      window.addEventListener('keydown', close);
      return () => window.removeEventListener('keydown', close);
    }
    return undefined;
  }, [recording, selectedStudentId, isSubmitting, setSearchParams]);

  const fetchData = async (isSilent = false) => {
    if (!isSilent) setIsLoading(true);
    try {
      const [payRes, stuRes, clsRes] = await Promise.all([
        api.get('/payments'),
        api.get('/students'),
        api.get('/classes')
      ]);

      if (payRes.data?.success) setPayments(payRes.data.data);
      if (stuRes.data?.success) {
        setStudents(stuRes.data.data);
      }
      if (clsRes.data?.success) setClasses(clsRes.data.data);
    } catch (err) {
      console.warn('Failed to load payments page data:', err);
    } finally {
      if (!isSilent) setIsLoading(false);
    }
  };

  // Initial Data Load
  useEffect(() => {
    fetchData();
  }, []);

  // Pause background sync during payment entry and receipt preview.
  useEffect(() => {
    const interval = setInterval(() => {
      if (!recording && !isReceiptOpen) {
        fetchData(true);
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [recording, isReceiptOpen]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    const className = classes.find(c => c.id === classFilter)?.name;
    return students.filter(s => {
      if (classFilter && s.classId !== classFilter && s.class_id !== classFilter &&
          s.className !== classFilter && (!className || s.className !== className)) return false;
      return !q || [s.fullName, s.registrationNumber, s.admissionNumber, s.parentName, s.parentPhone,
        s.parentDetails?.fatherName, s.parentDetails?.motherName, s.parentDetails?.fatherPhone,
        s.parentDetails?.motherPhone].some(value => String(value ?? '').toLowerCase().includes(q));
    });
  }, [students, studentSearch, classFilter, classes]);


  // Find Current Selected Student Record
  const currentStudent = useMemo(() => {
    return students.find(s => s.id === selectedStudentId) || null;
  }, [students, selectedStudentId]);

  // Derived Real-Time Balance
  const activeFeeSummary = selectedStudentFeeSummary || currentStudent?.feeSummary;
  const currentBalance = useMemo(() => {
    if (activeFeeSummary && activeFeeSummary.balance !== undefined) {
      return Number(activeFeeSummary.balance);
    }
    return 0;
  }, [activeFeeSummary]);

  // A late balance response must never overwrite a partial payment that was typed in.
  const amount = enteredAmount ?? (currentBalance > 0 ? String(currentBalance) : '');

  // Real-Time Fresh Balance Fetch on Student Selection Change
  useEffect(() => {
    if (!selectedStudentId) {
      setSelectedStudentFeeSummary(null);
      return;
    }

    let isMounted = true;
    setIsFeeLoading(true);

    api.get(`/fees/student-fees/${selectedStudentId}/summary`)
      .then(res => {
        if (isMounted) {
          if (res.data?.success && res.data?.feeSummary) {
            setSelectedStudentFeeSummary(res.data.feeSummary);
          }
        }
      })
      .catch(err => {
        console.warn('Fee summary fetch error:', err);
      })
      .finally(() => {
        if (isMounted) {
          setIsFeeLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedStudentId]);

  const waitingForBalance = isLoading || isFeeLoading || !currentStudent;

  // Filtered Payments for Main Ledger Table
  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
      const q = ledgerSearch.toLowerCase().trim();
      const matchesSearch = !ledgerSearch || 
        (p.receiptNumber && p.receiptNumber.toLowerCase().includes(q)) ||
        (p.studentName && p.studentName.toLowerCase().includes(q)) ||
        (p.registrationNumber && p.registrationNumber.toLowerCase().includes(q));

      const matchesClass = !ledgerClassFilter || 
        p.classId === ledgerClassFilter || 
        p.class_id === ledgerClassFilter || 
        p.className === classes.find(c => c.id === ledgerClassFilter)?.name;

      return matchesSearch && matchesClass;
    });
  }, [payments, ledgerSearch, ledgerClassFilter, classes]);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setEntryError('');

    if (waitingForBalance || isSubmitting) return;
    const targetStudentId = selectedStudentId;

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setEntryError('Please enter a valid payment amount greater than 0.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await api.post('/payments', {
        studentId: targetStudentId,
        amount: numericAmount,
        paymentMethod,
        transactionReference: transactionReference?.trim() || undefined,
        notes: notes?.trim() || undefined,
        idempotencyKey
      });

      if (res.data.success) {
        const savedPayment = res.data.data?.payment;
        const smsResult = res.data.data?.smsResult;

        setSearchParams({}, { replace: true });
        setAmount(null);
        setSelectedStudentFeeSummary(null);
        setTransactionReference('');
        setNotes('');
        setEntryError('');
        setIdempotencyKey(typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

        if (inPreview) {
          setSmsNotification({ type: 'success', title: 'Sample payment recorded',
            message: 'The preview balance is updated. No money moved and no SMS was sent.',
            paymentId: savedPayment?.id, canRetry: false });
        } else if (smsResult?.status === 'sent') {
          setSmsNotification({
            type: 'success',
            title: `Payment Recorded (${savedPayment?.receiptNumber || 'Receipt Generated'})`,
            message: `Confirmation SMS automatically sent to parent mobile ${smsResult.recipientPhone || ''}.`,
            paymentId: savedPayment?.id,
            canRetry: false
          });
        } else {
          setSmsNotification({
            type: 'warning',
            title: `Payment Recorded (${savedPayment?.receiptNumber || 'Receipt Generated'}) — SMS Not Sent`,
            message: smsResult?.error || 'Payment saved, but confirmation SMS could not be delivered.',
            paymentId: savedPayment?.id,
            canRetry: true
          });
        }

        // Fetch generated printable receipt details instantly
        const receiptRes = await api.get(`/payments/${savedPayment.id}/receipt`);
        if (receiptRes.data.success) {
          setReceiptData(receiptRes.data.data);
          setIsReceiptOpen(true);
        }
        await fetchData(true);
      }
    } catch (err: any) {
      console.error('Record Payment Error:', err);
      setEntryError(err.response?.data?.message || 'Failed to record payment. Please check student and amount details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetrySms = async (paymentId: string) => {
    try {
      setRetryingPaymentId(paymentId);
      const res = await api.post(`/payments/${paymentId}/retry-sms`);
      if (res.data?.success) {
        setSmsNotification({
          type: 'success',
          title: inPreview ? 'SMS simulated' : 'SMS Confirmation Sent',
          message: res.data.message || 'Payment confirmation SMS delivered to parent.',
          paymentId,
          canRetry: false
        });
      } else {
        setSmsNotification({
          type: 'error',
          title: 'SMS Retry Failed',
          message: res.data?.message || 'Could not deliver payment confirmation SMS.',
          paymentId,
          canRetry: true
        });
      }
      await fetchData(true);
    } catch (err: any) {
      setSmsNotification({
        type: 'error',
        title: 'SMS Retry Error',
        message: err.response?.data?.message || 'Failed to retry payment confirmation SMS.',
        paymentId,
        canRetry: true
      });
    } finally {
      setRetryingPaymentId(null);
    }
  };

  const handleViewReceipt = async (paymentId: string) => {
    try {
      setPrintingPaymentId(paymentId);
      const res = await api.get(`/payments/${paymentId}/receipt`);
      if (res.data.success && res.data.data) {
        setReceiptData(res.data.data);
        setIsReceiptOpen(true);
      } else {
        alert('Could not find receipt details for this transaction.');
      }
    } catch (err: any) {
      console.error('Failed to load receipt:', err);
      alert(err.response?.data?.message || 'Failed to load receipt details. Please try again.');
    } finally {
      setPrintingPaymentId(null);
    }
  };

  if (recording) {
    const showForm = !!selectedStudentId && !!currentStudent;
    const owing = filteredStudents.filter(student => Number(student.feeSummary?.balance) > 0);
    const list = duesOnly ? owing : filteredStudents;
    const pickStudent = (studentId: string) => setSearchParams({ studentId }, { replace: true });
    const chooseAnother = () => setSearchParams({ record: '1' }, { replace: true });
    const balanceLabel = (balance: number) => '₹' + balance.toLocaleString('en-IN');

    return (
      <div ref={pageRoot} className="records payment-entry">
        <header className="record-head">
          <h1>Record <em>payment</em></h1>
          <button className="record-link" disabled={isSubmitting} onClick={() => setSearchParams({}, { replace: true })}>
            <ArrowLeft size={15} /> Payments
          </button>
        </header>
        {selectedStudentId ? (
          showForm ? (
            <form className="school-form" onSubmit={handleRecordPayment}>
              <div className="school-columns">
                <section className="payment-student">
                  <h2><GraduationCap />Student
                    <button type="button" className="record-link" disabled={isSubmitting} onClick={chooseAnother}>
                      <Search size={14} />Change
                    </button>
                  </h2>
                  <h3>{currentStudent.fullName}</h3>
                  <p>{[currentStudent.registrationNumber, currentStudent.className, currentStudent.sectionName].filter(Boolean).join(' · ')}</p>
                  <dl>
                    <div><dt>Parent</dt><dd>{parentName(currentStudent) || '—'}</dd></div>
                    <div><dt>Phone</dt><dd>{parentPhone(currentStudent) || '—'}</dd></div>
                  </dl>
                  <div className="payment-balance">
                    <span>Outstanding balance</span>
                    <strong>{isFeeLoading ? 'Checking…' : !activeFeeSummary ? 'Unavailable' : currentBalance > 0 ? balanceLabel(currentBalance) : 'Paid in full'}</strong>
                  </div>
                </section>
                <section>
                  <h2><IndianRupee />Payment details</h2>
                  <div className="school-fields">
                    <div>
                      <div className="payment-amount">
                        <label htmlFor="fee-amount">Amount (₹)</label>
                        {currentBalance > 0 && <button type="button" onClick={() => setAmount(String(currentBalance))}>Full due</button>}
                      </div>
                      <input id="fee-amount" required type="number" min="1" step="any" inputMode="decimal"
                        disabled={waitingForBalance || isSubmitting} value={amount} placeholder="Enter amount"
                        onChange={e => setAmount(e.target.value)} />
                    </div>
                    <label>Payment method
                      <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as typeof paymentMethod)}>
                        <option value="UPI">UPI / GPay / PhonePe</option>
                        <option value="cash">Cash</option>
                        <option value="bank_transfer">Bank transfer / NEFT</option>
                        <option value="cheque">Cheque</option>
                        <option value="other">Other</option>
                      </select>
                    </label>
                    <label className="field-wide">Transaction reference or cheque number
                      <input value={transactionReference} onChange={e => setTransactionReference(e.target.value)} placeholder="Optional" />
                    </label>
                    <label className="field-wide">Notes
                      <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional" />
                    </label>
                  </div>
                  {entryError && <p role="alert" className="form-error">{entryError}</p>}
                  <button className="form-submit" type="submit" disabled={isSubmitting || waitingForBalance}>
                    <Receipt size={16} />{isSubmitting ? 'Recording…' : 'Record payment & generate receipt'}
                  </button>
                </section>
              </div>
            </form>
          ) : (
            <div className="payment-empty" role="status">
              {isLoading ? 'Loading student…' : <>Student unavailable. <button className="record-link" onClick={chooseAnother}>Search students</button></>}
            </div>
          )
        ) : (
          <>
            <div className="record-tools student-tools">
              <div className="relative flex-1 w-full">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input autoFocus type="search" className="w-full pl-10 pr-4" aria-label="Search students"
                  placeholder="Name, registration or parent" value={studentSearch}
                  onChange={e => setStudentSearch(e.target.value)} />
              </div>
              <div className="record-selects">
                <select aria-label="Filter by class" value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                  <option value="">All classes</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="record-tabs" role="group" aria-label="Payment status">
              <button aria-pressed={!duesOnly} onClick={() => setDuesOnly(false)}>All students <span>{filteredStudents.length}</span></button>
              <button aria-pressed={duesOnly} onClick={() => setDuesOnly(true)}>Fees due <span>{owing.length}</span></button>
            </div>
            <div className="record-table payment-results">
              <div className="payment-columns" aria-hidden="true">
                <span>Student</span><span>Class</span><span>Parent</span><span>Balance</span><span />
              </div>
              {isLoading ? <p className="payment-empty" role="status">Loading students…</p> :
                list.length === 0 ? <p className="payment-empty" role="status">No students found. Try another name or class.</p> :
                list.map(student => {
                  const balance = Number(student.feeSummary?.balance);
                  return (
                    <button className="payment-columns" key={student.id} onClick={() => pickStudent(student.id)}
                      aria-label={'Select ' + student.fullName + ' ' + student.registrationNumber}>
                      <span><strong>{student.fullName}</strong><small>{student.registrationNumber}</small></span>
                      <span>{[student.className, student.sectionName].filter(Boolean).join(' · ')}</span>
                      <span>{parentName(student)}<small>{parentPhone(student)}</small></span>
                      <span className={balance > 0 ? 'record-due' : 'record-paid'}>
                        {!Number.isFinite(balance) ? 'View fees' : balance > 0 ? balanceLabel(balance) : 'Paid'}
                      </span>
                      <ChevronRight size={16} />
                    </button>
                  );
                })}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div ref={pageRoot} className="records payment-directory">
      <PageHeader
        title="Payments"
        subtitle={isLoading ? undefined : `${filteredPayments.length} ${filteredPayments.length === 1 ? 'receipt' : 'receipts'}`}
        action={
          <button
            onClick={() => setSearchParams({ record: '1' })}
            className="flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-lg transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Record payment</span>
          </button>
        }
      />

      {/* Automatic SMS Delivery Notification Banner */}
      {smsNotification && (
        <div
          className={`p-3.5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
            smsNotification.type === 'success'
              ? 'bg-emerald-950/30 border-emerald-700/50 text-emerald-300'
              : smsNotification.type === 'warning'
              ? 'bg-amber-950/30 border-amber-700/50 text-amber-300'
              : 'bg-red-950/30 border-red-700/50 text-red-300'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {smsNotification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-semibold text-[#F3F4F6]">{smsNotification.title}</p>
              <p className="text-[11px] opacity-90 mt-0.5">{smsNotification.message}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            {smsNotification.canRetry && smsNotification.paymentId && (
              <button
                type="button"
                disabled={retryingPaymentId === smsNotification.paymentId}
                onClick={() => handleRetrySms(smsNotification.paymentId!)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#243244] hover:bg-gray-700 text-[#F3F4F6] border border-[#303B4D] rounded-lg font-medium text-xs transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${retryingPaymentId === smsNotification.paymentId ? 'animate-spin' : ''}`} />
                <span>{retryingPaymentId === smsNotification.paymentId ? 'Retrying...' : 'Retry SMS'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSmsNotification(null)}
              aria-label="Dismiss notification"
              className="p-1 text-[#9CA3AF] hover:text-[#F3F4F6] rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="record-tools">
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] pointer-events-none" />
          <input
            type="text"
            value={ledgerSearch}
            onChange={(e) => setLedgerSearch(e.target.value)}
            aria-label="Search payments" placeholder="Receipt, student or registration"
            className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-lg pl-10 pr-3 text-xs text-[#F3F4F6] placeholder-[#9CA3AF] focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        <select aria-label="Filter by class"
              value={ledgerClassFilter}
              onChange={(e) => setLedgerClassFilter(e.target.value)}
            >
            <option value="">All classes</option>
              {classes.map(c => (
                <option key={c.id} value={c.id} className="bg-[#1F2937] text-[#F3F4F6]">{c.name}</option>
              ))}
            </select>
      </div>

      {/* MOBILE RECEIPTS STACK (< 768px) */}
      <div className="record-cards lg:hidden">
        {isLoading ? (
          <div className="p-6 text-center text-[#9CA3AF] bg-[#1F2937] rounded-lg border border-[#303B4D] text-xs font-medium">
            Loading payments ledger...
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="p-6 text-center text-[#9CA3AF] bg-[#1F2937] rounded-lg border border-[#303B4D] text-xs font-medium">
            No payments recorded yet.
          </div>
        ) : (
          filteredPayments.map((p) => (
            <div key={p.id} className="p-3.5 bg-[#1F2937] hover:bg-[#243244]/60 rounded-lg border border-[#303B4D] space-y-2 transition-colors">
              <div className="flex items-center justify-between border-b border-[#303B4D] pb-2">
                <div>
                  <span className="font-mono font-medium text-blue-400 text-xs">{p.receiptNumber}</span>
                  <p className="text-[10px] text-[#9CA3AF] font-mono mt-0.5">{p.paymentDate || p.createdAt?.split('T')[0]}</p>
                </div>
                <span className="font-mono font-semibold text-[#22C55E] text-sm">
                  ₹ {p.amount?.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-medium text-[#F3F4F6] leading-tight">{p.studentName}</h4>
                  <span className="text-[11px] text-[#9CA3AF]">{p.className} {p.sectionName ? `- ${p.sectionName}` : ''}</span>
                </div>

                <span className="px-2 py-0.5 bg-[#243244] text-[#9CA3AF] uppercase text-[10px] rounded border border-[#303B4D]">
                  {p.paymentMethod?.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="pt-2 border-t border-[#303B4D] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span
                    title={p.smsError || ''}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border ${
                      p.smsStatus === 'sent'
                        ? 'bg-emerald-500/10 text-[#22C55E] border-emerald-500/20'
                        : p.smsStatus === 'failed'
                        ? 'bg-red-500/10 text-[#EF4444] border-red-500/20'
                        : 'bg-amber-500/10 text-[#F59E0B] border-amber-500/20'
                    }`}
                  >
                    <MessageSquare className="w-2.5 h-2.5" />
                    <span>{inPreview ? 'Simulated' : p.smsStatus === 'sent' ? 'SMS Sent' : p.smsStatus === 'failed' ? 'SMS Failed' : 'SMS Pending'}</span>
                  </span>
                  {p.smsStatus !== 'sent' && (
                    <button
                      type="button"
                      disabled={retryingPaymentId === p.id}
                      onClick={() => handleRetrySms(p.id)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#243244] hover:bg-gray-700 text-[#F59E0B] border border-[#303B4D] rounded text-[10px] font-medium transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className={`w-2.5 h-2.5 ${retryingPaymentId === p.id ? 'animate-spin' : ''}`} />
                      <span>{retryingPaymentId === p.id ? 'Sending...' : 'Retry'}</span>
                    </button>
                  )}
                </div>

                <button
                  disabled={printingPaymentId === p.id}
                  onClick={() => handleViewReceipt(p.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#243244] hover:bg-gray-700 text-blue-400 border border-[#303B4D] font-medium text-xs rounded-lg transition-colors disabled:opacity-50"
                >
                  {printingPaymentId === p.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                  ) : (
                    <Printer className="w-3.5 h-3.5" />
                  )}
                  <span>{printingPaymentId === p.id ? 'Loading...' : 'View receipt'}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* DESKTOP PAYMENTS TABLE (>= 768px) */}
      <div className="record-table hidden lg:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#243244] border-b border-[#303B4D] text-[#9CA3AF] font-medium text-xs">
                <th>Receipt</th>
                <th>Student</th>
                <th>Method</th>
                <th className="text-right">Amount</th>
                <th className="text-center">SMS</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303B4D] bg-[#1F2937]">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-xs text-[#9CA3AF]">Loading payments ledger...</td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-[#9CA3AF]">No payment receipts found matching your search.</td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#243244]/60 transition-colors">
                    <td>{p.receiptNumber}<small>{p.paymentDate || p.createdAt?.split('T')[0]}</small></td>
                    <td><strong>{p.studentName}</strong><small>{p.className}{p.sectionName ? ' · ' + p.sectionName : ''}</small></td>
                    <td className="capitalize">{p.paymentMethod?.replace(/_/g, ' ')}</td>
                    <td className="text-right whitespace-nowrap font-semibold">
                      ₹ {p.amount?.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-5 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <span
                          title={p.smsError || (p.smsRecipientPhone ? `${inPreview ? 'Simulated for' : 'Sent to'} ${p.smsRecipientPhone}` : '')}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border ${
                            p.smsStatus === 'sent'
                              ? 'bg-emerald-500/10 text-[#22C55E] border-emerald-500/20'
                              : p.smsStatus === 'failed'
                              ? 'bg-red-500/10 text-[#EF4444] border-red-500/20'
                              : 'bg-amber-500/10 text-[#F59E0B] border-amber-500/20'
                          }`}
                        >
                          <span>{inPreview ? 'Simulated' : p.smsStatus === 'sent' ? 'Sent' : p.smsStatus === 'failed' ? 'Failed' : 'Pending'}</span>
                        </span>
                        {p.smsStatus !== 'sent' && (
                          <button
                            type="button"
                            disabled={retryingPaymentId === p.id}
                            onClick={() => handleRetrySms(p.id)}
                            title={p.smsError ? `Retry SMS (${p.smsError})` : 'Retry SMS confirmation'}
                            className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#243244] hover:bg-gray-700 text-[#F59E0B] border border-[#303B4D] rounded text-[10px] font-medium transition-colors disabled:opacity-50"
                          >
                            <RefreshCw className={`w-2.5 h-2.5 ${retryingPaymentId === p.id ? 'animate-spin' : ''}`} />
                            <span>{retryingPaymentId === p.id ? '...' : 'Retry'}</span>
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="text-right">
                      <button
                        disabled={printingPaymentId === p.id}
                        onClick={() => handleViewReceipt(p.id)}
                        className="record-link" aria-label={'View receipt ' + p.receiptNumber}
                      >
                        {printingPaymentId === p.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                        ) : (
                          <Printer className="w-3.5 h-3.5" />
                        )}
                        <span>{printingPaymentId === p.id ? 'Loading...' : 'View receipt'}</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* PRINTABLE A4 DUAL RECEIPT PREVIEW MODAL */}
      {isReceiptOpen && receiptData && (
        <Modal
          isOpen={isReceiptOpen}
          onClose={() => setIsReceiptOpen(false)}
          title={`Fee receipt · ${receiptData.payment?.receiptNumber}`}
          maxWidth="4xl"
        >
          <PrintableReceipt receipt={receiptData} onClose={() => setIsReceiptOpen(false)} />
        </Modal>
      )}
    </div>
  );
};

export default PaymentsPage;
