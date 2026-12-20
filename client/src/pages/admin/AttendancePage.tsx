import { inPreview } from '../../demo/session';
import React, { useState, useEffect } from 'react';
import { AttendanceSession, type Session } from '../../components/AttendanceSession';
import api from '../../services/api';
import { useSearchParams } from 'react-router-dom';
import { 
  CheckCircle2, 
  XCircle, 
  Send, 
  Save, 
  CheckCheck, 
  XSquare,
  Users
} from 'lucide-react';

export const AttendancePage: React.FC = () => {
  const [params] = useSearchParams();
  const [session, setSession] = useState<Session>(params.get('session') === 'afternoon' ? 'afternoon' : 'morning');
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const changeRegister = (change: () => void) => {
    if (isSaving || (dirty && !window.confirm('Discard unsaved attendance changes?'))) return;
    setDirty(false);
    setSaveSuccess('');
    setSmsResult('');
    change();
  };
  const requestedClass = params.get('classId');
  const requestedDate = params.get('date') || '';
  const [classes, setClasses] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState(() =>
    /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : new Date().toISOString().slice(0, 10));
  
  const [studentsAttendance, setStudentsAttendance] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');
  const [smsResult, setSmsResult] = useState('');

  useEffect(() => {
    api.get('/classes').then(res => {
      if (res.data.success) {
        setClasses(res.data.data);
        if (res.data.data.length > 0) {
          setSelectedClass(res.data.data.find((grade: { id: string }) => grade.id === requestedClass)?.id ?? res.data.data[0].id);
        }
      }
    }).catch(err => console.error('Failed to load classes', err));
  }, [requestedClass]);

  useEffect(() => {
    if (selectedClass) {
      api.get(`/classes/${selectedClass}/sections`).then(res => {
        if (res.data.success) {
          setSections(res.data.data);
        }
      }).catch(err => console.error('Failed to load sections', err));
    } else {
      setSections([]);
    }
  }, [selectedClass]);

  useEffect(() => {
    setStudentsAttendance([]);
    setError('');
    if (!selectedClass || !selectedDate) {
      setIsLoading(false);
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    setIsLoading(true);
    const query = new URLSearchParams({ classId: selectedClass, sectionId: selectedSection, date: selectedDate, session });
    api.get('/attendance/class?' + query, { signal }).then(res => {
      if (!signal.aborted && res.data.success) setStudentsAttendance(res.data.data);
    }).catch(() => {
      if (!signal.aborted) setError('Couldn’t load attendance. Try again.');
    }).finally(() => {
      if (!signal.aborted) setIsLoading(false);
    });
    return () => controller.abort();
  }, [selectedClass, selectedSection, selectedDate, session]);

  const handleStatusToggle = (studentId: string, newStatus: 'present' | 'absent') => {
    if (isSaving) return;
    setDirty(true);
    setSaveSuccess('');
    setStudentsAttendance(prev => 
      prev.map(st => st.studentId === studentId ? { ...st, status: newStatus } : st)
    );
  };

  const handleMarkAll = (targetStatus: 'present' | 'absent') => {
    if (isSaving) return;
    setDirty(true);
    setSaveSuccess('');
    setStudentsAttendance(prev => prev.map(st => ({ ...st, status: targetStatus })));
  };

  const handleSaveAttendance = async () => {
    setError('');
    setIsSaving(true);
    try {
      const records = studentsAttendance.map(st => ({
        studentId: st.studentId,
        status: st.status
      }));

      const res = await api.post('/attendance', {
        classId: selectedClass,
        sectionId: selectedSection || undefined,
        session,
        attendanceDate: selectedDate,
        records
      });

      if (res.data.success) {
        setDirty(false);
        setStudentsAttendance(prev => prev.map(st => ({ ...st, recordId: st.recordId || st.studentId })));
        if (res.data.data?.syncPending) setError('Saved locally. Cloud sync is pending. Check the attendance migration and connection.');
        else setSaveSuccess(session === 'morning' ? 'Morning attendance saved.' : 'Afternoon attendance saved.');
      }
    } catch (err) {
      setError('Couldn’t save attendance. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTriggerAbsenceSms = async () => {
    try {
      const res = await api.post('/attendance/send-absence-notifications', {
        session,
        attendanceDate: selectedDate
      });
      if (res.data.success) {
        setSmsResult(inPreview ? `Simulated ${res.data.data.count} absence alerts. No SMS sent.` : `Notification process complete. Sent ${res.data.data.count} SMS alerts to parents.`);
        setTimeout(() => setSmsResult(''), 4000);
      }
    } catch (err) {
      setError('Couldn’t send absence notifications.');
    }
  };

  const presentCount = studentsAttendance.filter(s => s.status === 'present').length;
  const absentCount = studentsAttendance.filter(s => s.status === 'absent').length;

  return (
    <div className="records register">
      <header className="record-head">
        <h1>Attendance</h1>
        <div className="register-counts" aria-live="polite">
          <span>Present <strong>{presentCount}</strong></span>
          <span>Absent <strong>{absentCount}</strong></span>
        </div>
      </header>

      <div className="register-session">
        <AttendanceSession value={session} disabled={isSaving} onChange={next => changeRegister(() => setSession(next))} />
        <span role="status">{dirty ? 'Unsaved changes' : !isLoading && studentsAttendance.length
          ? studentsAttendance.every(st => st.recordId) ? 'Saved' : 'Not yet saved' : ''}</span>
      </div>
      {error && <p role="alert">{error}</p>}
      {saveSuccess && (
        <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-[#22C55E] text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {smsResult && (
        <div className="p-3 rounded-lg bg-blue-950/40 border border-blue-800/40 text-blue-400 text-xs font-medium flex items-center gap-2">
          <Send className="w-4 h-4 text-blue-400 shrink-0" />
          <span>{smsResult}</span>
        </div>
      )}

      {/* 2. Filter & Bulk Action Toolbar */}
      <div className="record-tools register-tools">
        <div className="register-filters">
          {/* Class Dropdown */}
          <label>Class<select
              value={selectedClass}
              onChange={(e) => { changeRegister(() => { setSelectedClass(e.target.value); setSelectedSection(''); }); }}
            >
              {classes.map(c => (
                <option key={c.id} value={c.id} className="bg-[#1F2937] text-[#F3F4F6]">{c.name}</option>
              ))}
            </select>
          </label>

          {/* Section Dropdown */}
          <label>Section<select
              value={selectedSection}
              onChange={(e) => changeRegister(() => setSelectedSection(e.target.value))}
            >
              <option value="">All sections</option>
              {sections.map(s => (
                <option key={s.id} value={s.id} className="bg-[#1F2937] text-[#F3F4F6]">Sec {s.name}</option>
              ))}
            </select>
          </label>

          {/* Date Picker */}
          <label>Date<input
              type="date"
              value={selectedDate}
              onChange={(e) => changeRegister(() => setSelectedDate(e.target.value))}
            />
          </label>
        </div>

        {/* Right: Quick Batch Actions & SMS Trigger */}
        <div className="register-batch">
          <button
            type="button"
            onClick={() => handleMarkAll('present')}
            disabled={studentsAttendance.length === 0}
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark all present</span>
          </button>

          <button
            type="button"
            onClick={() => handleMarkAll('absent')}
            disabled={studentsAttendance.length === 0}
          >
            <XSquare className="w-3.5 h-3.5" />
            <span>Mark all absent</span>
          </button>

          <button
            type="button"
            onClick={handleTriggerAbsenceSms}
            disabled={absentCount === 0 || dirty || isSaving}
            title={absentCount === 0 ? "No absent students to notify" : "Send parent absence SMS notifications"}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Absence SMS</span>
          </button>
        </div>
      </div>

      {/* 3. MOBILE ATTENDANCE LIST VIEW (< 768px) */}
      <div className="block md:hidden bg-[#1F2937] rounded-lg border border-[#303B4D] overflow-hidden">
        <div className="divide-y divide-[#303B4D] bg-[#1F2937]">
          {isLoading ? (
            <div className="p-6 text-center text-[#9CA3AF] text-xs">Loading student list...</div>
          ) : studentsAttendance.length === 0 ? (
            <div className="p-8 text-center text-[#9CA3AF] text-xs space-y-1">
              <Users className="w-6 h-6 mx-auto mb-2 text-[#9CA3AF]" />
              <p className="font-medium text-[#F3F4F6]">No students found for this class and section.</p>
              <p className="text-[11px] text-[#9CA3AF]">Select another class or section above.</p>
            </div>
          ) : (
            studentsAttendance.map((st) => (
              <div key={st.studentId} className="p-3 flex items-center justify-between gap-3 hover:bg-[#243244]/60 transition-colors">
                <div className="min-w-0 flex-1">
                  <span className="font-medium text-xs text-[#F3F4F6] truncate block">{st.fullName}</span>
                  <div className="flex items-center gap-1.5 text-[10px] text-[#9CA3AF] font-mono mt-0.5 tabular-nums">
                    <span className="text-blue-400">{st.registrationNumber}</span>
                    <span>•</span>
                    <span>Sec {st.sectionName}</span>
                  </div>
                </div>

                {/* Compact Mobile Segmented Control: [P] [A] */}
                <div className="inline-flex items-center p-0.5 rounded-lg bg-[#243244] border border-[#303B4D] shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStatusToggle(st.studentId, 'present')}
                      aria-pressed={st.status === 'present'} aria-label={st.fullName + ' · present'}
                    className={`w-7 h-7 rounded text-xs font-semibold flex items-center justify-center transition-colors ${
                      st.status === 'present'
                        ? 'bg-emerald-950/60 text-[#22C55E] border border-emerald-800/60'
                        : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                    }`}
                  >
                    P
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusToggle(st.studentId, 'absent')}
                      aria-pressed={st.status === 'absent'} aria-label={st.fullName + ' · absent'}
                    className={`w-7 h-7 rounded text-xs font-semibold flex items-center justify-center transition-colors ${
                      st.status === 'absent'
                        ? 'bg-red-950/60 text-[#EF4444] border border-red-800/60'
                        : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                    }`}
                  >
                    A
                  </button>

                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 4. DESKTOP ATTENDANCE TABLE (>= 768px) */}
      <div className="record-table hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#243244] border-b border-[#303B4D] text-[#9CA3AF] font-medium text-xs">
                <th>Student</th>
                <th>Section</th>
                <th className="text-right">Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303B4D] bg-[#1F2937]">
              {isLoading ? (
                <tr>
                  <td colSpan={3} className="py-10 text-center text-xs text-[#9CA3AF]">
                    Loading student attendance list...
                  </td>
                </tr>
              ) : studentsAttendance.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-12 text-center text-xs">
                    <Users className="w-6 h-6 mx-auto mb-2 text-[#9CA3AF]" />
                    <p className="font-medium text-[#F3F4F6]">No students found for this class and section.</p>
                    <p className="text-[11px] text-[#9CA3AF] mt-0.5">Please choose another class or section above.</p>
                  </td>
                </tr>
              ) : (
                studentsAttendance.map((st) => (
                  <tr key={st.studentId} className="hover:bg-[#243244]/60 transition-colors">
                  <td><strong>{st.fullName}</strong><small>{st.registrationNumber}</small></td>
                  <td>{st.sectionName}</td>
                    {/* Status Toggle Segmented Control (Right-Aligned) */}
                    <td className="py-2.5 px-5 text-right">
                      <div className="inline-flex items-center p-0.5 rounded-lg bg-[#243244] border border-[#303B4D]">
                        <button
                          type="button"
                          onClick={() => handleStatusToggle(st.studentId, 'present')}
                      aria-pressed={st.status === 'present'} aria-label={st.fullName + ' · present'}
                          className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                            st.status === 'present'
                              ? 'bg-emerald-950/60 text-[#22C55E] border border-emerald-800/60 shadow-xs'
                              : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Present</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusToggle(st.studentId, 'absent')}
                      aria-pressed={st.status === 'absent'} aria-label={st.fullName + ' · absent'}
                          className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                            st.status === 'absent'
                              ? 'bg-red-950/60 text-[#EF4444] border border-red-800/60 shadow-xs'
                              : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Absent</span>
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
      <div className="register-save">
        <span>{studentsAttendance.length} {studentsAttendance.length === 1 ? 'student' : 'students'}</span>
          <button
            onClick={handleSaveAttendance}
            disabled={studentsAttendance.length === 0 || isSaving}
            className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium text-xs rounded-lg transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving...' : session === 'morning' ? 'Save morning' : 'Save afternoon'}</span>
          </button>
        </div>
    </div>
  );
};

export default AttendancePage;
