import { inPreview } from '../../demo/session';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AnimatedNumber } from '../../components/AnimatedNumber';
import api from '../../services/api';
import { 
  CreditCard, Receipt, CheckCircle2, Search, ArrowUpRight, Send, MessageSquare, ChevronDown,
} from 'lucide-react';

export const FeeDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const basePath = isAdmin ? '/admin' : '/staff';

  const [metrics, setMetrics] = useState<any>(null);
  const [todaysAnalysis, setTodaysAnalysis] = useState<any>(null);
  const [paymentMethodBreakdown, setPaymentMethodBreakdown] = useState<any>({});
  const [classBreakdown, setClassBreakdown] = useState<any[]>([]);
  const [defaulters, setDefaulters] = useState<any[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [searchDefaulter, setSearchDefaulter] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState('');
  const [sendingSmsId, setSendingSmsId] = useState<string | null>(null);
  const [bulkSmsLoading, setBulkSmsLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const fetchDashboard = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/fees/dashboard');
      if (res.data.success) {
        setMetrics(res.data.metrics);
        setTodaysAnalysis(res.data.todaysAnalysis || null);
        setPaymentMethodBreakdown(res.data.paymentMethodBreakdown || {});
        setClassBreakdown(res.data.classBreakdown || []);
        setDefaulters(res.data.defaulters || []);
      }
    } catch (err) {
      console.error('Failed to fetch fee dashboard data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleSendSingleReminder = async (student: any) => {
    setSendingSmsId(student.id);
    setStatusMsg('');
    try {
      const message = `Dear ${student.fatherName || 'Parent'}, this is a reminder from School Administration regarding pending fee balance of Rs. ${student.balance.toLocaleString('en-IN')} for ${student.fullName} (${student.className}-${student.sectionName}). Please clear the dues at your earliest convenience. Thank you.`;
      const res = await api.post('/sms/send', {
        recipient: student.fatherPhone,
        message,
        studentName: student.fullName,
        studentId: student.id,
        category: 'fee_reminder'
      });
      if (res.data.success) {
        setStatusMsg(inPreview ? 'Fee reminder simulated. No SMS sent.' : `SMS fee reminder sent to ${student.fatherName} (${student.fatherPhone})`);
        setTimeout(() => setStatusMsg(''), 4000);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to dispatch fee reminder SMS');
    } finally {
      setSendingSmsId(null);
    }
  };

  const handleSendBulkReminder = async () => {
    if (!window.confirm(`Are you sure you want to send automated Fee Reminder SMS to all ${defaulters.length} pending balance parents?`)) {
      return;
    }
    setBulkSmsLoading(true);
    setStatusMsg('');
    try {
      let sentCount = 0;
      for (const st of defaulters) {
        if (st.fatherPhone && st.fatherPhone !== 'N/A') {
          const message = `Dear ${st.fatherName || 'Parent'}, fee reminder: Pending balance for ${st.fullName} (${st.className}) is Rs. ${st.balance.toLocaleString('en-IN')}. Please remit payment at school office. Thank you.`;
          await api.post('/sms/send', {
            recipient: st.fatherPhone,
            message,
            studentName: st.fullName,
            studentId: st.id,
            category: 'fee_reminder'
          }).catch(e => console.warn(e));
          sentCount++;
        }
      }
      setStatusMsg(inPreview ? `Simulated ${sentCount} reminders. No SMS sent.` : `Successfully dispatched ${sentCount} fee reminder SMS notifications to parents.`);
      setTimeout(() => setStatusMsg(''), 5000);
    } catch (err) {
      console.error(err);
    } finally {
      setBulkSmsLoading(false);
    }
  };

  const filteredDefaulters = defaulters.filter(st => {
    const matchesSearch = st.fullName.toLowerCase().includes(searchDefaulter.toLowerCase()) || 
                          st.registrationNumber.toLowerCase().includes(searchDefaulter.toLowerCase()) ||
                          st.fatherName.toLowerCase().includes(searchDefaulter.toLowerCase());
    const matchesClass = selectedClassFilter ? st.className === selectedClassFilter : true;
    return matchesSearch && matchesClass;
  });

  const formatMethodName = (key: string) => {
    switch (key.toLowerCase()) {
      case 'cash': return 'Cash';
      case 'upi': return 'UPI / Digital';
      case 'bank_transfer':
      case 'bank': return 'Bank Transfer';
      case 'cheque': return 'Cheque';
      case 'other': return 'Other';
      default: return key.charAt(0).toUpperCase() + key.slice(1);
    }
  };

  const todayFormattedDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const methodEntries = Object.entries(paymentMethodBreakdown || {});
  const totalMethodAmount = methodEntries.reduce((sum, [_, data]: any) => sum + (data?.amount || 0), 0);

  return (
    <div className="records fee-overview">
      <header className="record-head">
        <h1>Fee <em>overview</em></h1>
        <div className="flex flex-wrap items-center gap-2.5 v-text-rise v-delay-2">
          <button
            onClick={() => navigate(`${basePath}/fees/structure`)}
            className="flex items-center gap-2 px-3.5 py-2 bg-[#1F2937] hover:bg-gray-700 text-[#F3F4F6] text-xs font-medium rounded-lg border border-[#303B4D] v-press"
          >
            <CreditCard className="w-3.5 h-3.5 text-[#9CA3AF]" />
            <span>Fee structure</span>
          </button>

          <button
            onClick={() => navigate(`${basePath}/payments`)}
            className="flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-lg v-press"
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Record payment</span>
          </button>
        </div>
      </header>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-[#1F2937] border border-[#303B4D] text-xs text-[#F3F4F6] flex items-center gap-2.5 v-alert-in">
          <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      <section className="fee-totals">
        <dl>
          {[
            ['Collected', metrics?.totalCollected, `${metrics?.overallCollectionPercentage || 0}% of target`],
            ['Outstanding', metrics?.totalOutstanding, `${metrics?.defaultersCount || 0} students`],
            ['Fee target', metrics?.totalPackageDue, 'Net annual fees'],
            ['Concessions', metrics?.totalConcessions, 'Discounts granted'],
          ].map(([label, value, detail]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{isLoading ? '…' : <AnimatedNumber value={value || 0} prefix="₹" />}</dd>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
        <details>
          <summary>
            <strong>Fee calculation</strong>
            <span>Base fees, dues and concessions</span>
            <ChevronDown size={16} />
          </summary>
          <dl className="fee-breakdown">
            <div><dt>Base fees</dt><dd>₹{(metrics?.totalBaseFee || 0).toLocaleString('en-IN')}</dd></div>
            <div><dt>Previous dues</dt><dd>₹{(metrics?.totalPreviousYearDue || 0).toLocaleString('en-IN')}</dd></div>
            <div><dt>Concessions</dt><dd>−₹{(metrics?.totalConcessions || 0).toLocaleString('en-IN')}</dd></div>
          </dl>
        </details>
        <details>
          <summary>
            <strong>Today’s receipts</strong>
            <span>{todaysAnalysis?.todaysCount || 0} receipts · ₹{(todaysAnalysis?.todaysTotal || 0).toLocaleString('en-IN')}</span>
            <ChevronDown size={16} />
          </summary>
          <p>{todayFormattedDate} · Average receipt ₹{(todaysAnalysis?.todaysAvg || 0).toLocaleString('en-IN')}</p>
          {!todaysAnalysis?.todaysTransactionsList || todaysAnalysis.todaysTransactionsList.length === 0 ? (
            <div className="p-4 bg-[#111827] border border-[#303B4D] rounded-lg text-center text-xs text-[#9CA3AF]">
              No payments recorded today.
            </div>
          ) : (
            <div className="record-table overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#243244] border-b border-[#303B4D] text-[#9CA3AF] text-xs font-medium">
                  <tr>
                    <th className="py-2.5 px-3">Receipt No</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">Class</th>
                    <th className="py-2.5 px-3">Payment Mode</th>
                    <th className="py-2.5 px-3 text-right">Amount Paid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#303B4D] bg-[#111827]">
                  {todaysAnalysis.todaysTransactionsList.map((tx: any) => (
                    <tr key={tx.id} className="hover:bg-gray-800/40 transition-colors">
                      <td data-label="Receipt" className="py-2.5 px-3 font-mono font-medium text-blue-400">{tx.receiptNumber}</td>
                      <td data-label="Student" className="py-2.5 px-3 font-medium text-[#F3F4F6]">{tx.studentName}</td>
                      <td data-label="Class" className="py-2.5 px-3 text-[#9CA3AF]">{tx.className}</td>
                      <td data-label="Method" className="py-2.5 px-3">
                        <span className="inline-block px-2 py-0.5 bg-[#1F2937] text-[#9CA3AF] border border-[#303B4D] rounded text-[11px] font-medium capitalize">
                          {formatMethodName(tx.paymentMethod || 'cash')}
                        </span>
                      </td>
                      <td data-label="Amount" className="py-2.5 px-3 text-right font-mono font-semibold text-[#22C55E]">
                        ₹ {tx.amount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </details>
        <details>
          <summary>
            <strong>Payment methods</strong><span>{metrics?.totalPaymentsCount || 0} transactions</span>
            <ChevronDown size={16} />
          </summary>
          {totalMethodAmount ? (
            <dl className="fee-methods">
              {methodEntries.map(([method, data]: any) => (
                <div key={method}>
                  <dt>{formatMethodName(method)} · {data.count} payments</dt>
                  <dd>₹{data.amount.toLocaleString('en-IN')}</dd>
                  <dd>{Math.round(data.amount / totalMethodAmount * 100)}%</dd>
                </div>
              ))}
            </dl>
          ) : <p>No payments recorded yet.</p>}
        </details>
      </section>

      <section className="record-table fee-classes">
        <h2>Collections by class</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#243244] border-b border-[#303B4D] text-[#9CA3AF] font-medium text-xs">
              <tr>
                <th className="py-2.5 px-3.5">Class</th>
                <th className="py-2.5 px-3.5 text-center">Students</th>
                <th className="w-48">Progress</th>
                <th className="py-2.5 px-3.5 text-right">Collected</th>
                <th className="py-2.5 px-3.5 text-right">Outstanding</th>
                <th className="text-right">Students with dues</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303B4D] bg-[#111827]">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-[#9CA3AF]">Loading class-wise breakdown...</td>
                </tr>
              ) : classBreakdown.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-[#9CA3AF]">No class fee data available.</td>
                </tr>
              ) : (
                classBreakdown.map((cb) => (
                  <tr key={cb.classId} className="hover:bg-gray-800/40 transition-colors">
                    <td data-label="Class" className="py-2.5 px-3.5 font-medium text-[#F3F4F6]">
                      {cb.className}
                    </td>

                    <td data-label="Students" className="py-2.5 px-3.5 text-center text-[#9CA3AF] tabular-nums">
                      {cb.studentCount}
                    </td>

                    <td data-label="Progress" className="py-2.5 px-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-1.5 bg-[#1F2937] rounded-full overflow-hidden border border-[#303B4D]">
                          <div
                            className="h-full bg-blue-600 rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, cb.collectionPercentage)}%` }}
                          />
                        </div>
                        <span className="text-xs">
                          {cb.collectionPercentage}%
                        </span>
                      </div>
                    </td>

                    <td data-label="Collected" className="text-right">
                      ₹ {cb.totalPaid.toLocaleString('en-IN')}
                    </td>

                    <td data-label="Outstanding" className="text-right">
                      ₹ {cb.totalOutstanding.toLocaleString('en-IN')}
                    </td>

                    <td data-label="Pending" className="py-2.5 px-3.5 text-right">
                      <button
                        onClick={() => {
                          setSelectedClassFilter(cb.className);
                          const el = document.getElementById('defaulters-section');
                          el?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="text-xs font-medium text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 transition-colors"
                      >
                        <span>{cb.defaultersCount} pending</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section id="defaulters-section" className="record-table fee-dues">
        <div className="record-head">
          <h2>Pending fees <small>{filteredDefaulters.length}</small></h2>
          <button
            onClick={handleSendBulkReminder}
            disabled={bulkSmsLoading || defaulters.length === 0}
            className="flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium text-xs rounded-lg transition-colors shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{bulkSmsLoading ? "Sending…" : `SMS all ${defaulters.length} parents`}</span>
          </button>
        </div>

        {/* Filter Controls */}
        <div className="record-tools">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchDefaulter}
              onChange={(e) => setSearchDefaulter(e.target.value)}
              aria-label="Search pending fees" placeholder="Name, registration or parent"
              className="w-full bg-[#1F2937] border border-[#303B4D] rounded-md pl-8 pr-3 py-1.5 text-xs text-[#F3F4F6] placeholder-[#9CA3AF] focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              aria-label="Filter balances by class" value={selectedClassFilter}
              onChange={(e) => setSelectedClassFilter(e.target.value)}
              className="bg-[#1F2937] border border-[#303B4D] text-xs text-[#F3F4F6] rounded-md px-3 py-1.5 focus:border-blue-500 focus:outline-none cursor-pointer"
            >
              <option value="">All classes</option>
              {classBreakdown.map(c => (
                <option key={c.classId} value={c.className}>{c.className}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Defaulters Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#243244] border-b border-[#303B4D] text-[#9CA3AF] font-medium text-xs">
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Parent</th>
                <th className="text-right">Total</th>
                <th className="text-right">Paid</th>
                <th className="text-right">Due</th>
                <th className="text-center">SMS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303B4D] bg-[#111827]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-[#9CA3AF]">Loading fee records...</td>
                </tr>
              ) : filteredDefaulters.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center">
                    <CheckCircle2 className="w-6 h-6 mx-auto text-[#22C55E] mb-2" />
                    <p className="text-xs font-medium text-[#F3F4F6]">No pending fee records found.</p>
                    <p className="text-[11px] text-[#9CA3AF] mt-0.5">
                      {searchDefaulter || selectedClassFilter 
                        ? "No records match the active search and filter criteria." 
                        : "All students are up to date with their fee payments."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredDefaulters.map((st) => (
                  <tr key={st.id} className="hover:bg-gray-800/40 transition-colors">
                    <td data-label="Student"><strong>{st.fullName}</strong><small>{st.registrationNumber}</small></td>
                    <td data-label="Class">{st.className} {st.sectionName}</td>
                    <td data-label="Parent">{st.fatherName}<small>{st.fatherPhone}</small></td>
                    <td data-label="Total" className="text-right">₹{st.totalDue.toLocaleString('en-IN')}</td>
                    <td data-label="Paid" className="text-right">₹{st.amountPaid.toLocaleString('en-IN')}</td>
                    <td data-label="Due" className="text-right record-due">₹{st.balance.toLocaleString('en-IN')}</td>
                    <td data-label="Reminder" className="py-2.5 px-3 text-center">
                      <button
                        onClick={() => handleSendSingleReminder(st)}
                        disabled={sendingSmsId === st.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#1F2937] hover:bg-gray-700 text-blue-400 font-medium text-xs rounded-md border border-[#303B4D] transition-colors"
                      >
                        <MessageSquare className="w-3 h-3 text-blue-400" />
                        <span>{sendingSmsId === st.id ? 'Sending…' : 'Remind'}</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default FeeDashboardPage;
