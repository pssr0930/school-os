import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { 
  Search, 
  Eye, 
  Edit, 
  Archive, 
  TrendingUp, 
  ArrowRight, 
  UserPlus, IndianRupee,
  Check, Phone,
  X,
  Users
} from 'lucide-react';
import { Modal } from '../../components/Modal';

export const StudentsListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();
  const basePath = user?.role === 'admin' ? '/admin' : '/staff';

  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [feeStatusFilter, setFeeStatusFilter] = useState<'all' | 'paid' | 'due'>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Promote Modal State
  const [isPromoteModalOpen, setIsPromoteModalOpen] = useState(false);
  const [promoteFromClass, setPromoteFromClass] = useState('');
  const [promoteToClass, setPromoteToClass] = useState('');
  const [promoteSuccessMsg, setPromoteSuccessMsg] = useState('');
  const [isPromoting, setIsPromoting] = useState(false);

  const fetchClasses = async () => {
    try {
      const res = await api.get('/classes');
      if (res.data.success) {
        setClasses(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch classes', err);
    }
  };

  const fetchStudents = async (isSilent = false) => {
    if (!isSilent) setIsLoading(true);
    try {
      const query = new URLSearchParams();
      if (selectedClass) query.append('classId', selectedClass);
      if (selectedSection) query.append('sectionId', selectedSection);
      if (searchTerm) query.append('search', searchTerm);

      const res = await api.get(`/students?${query.toString()}`);
      if (res.data.success) {
        setStudents(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch students', err);
    } finally {
      if (!isSilent) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    fetchStudents();
    const interval = setInterval(() => {
      // Background auto-refresh paused if page is not visible
      if (!document.hidden) {
        fetchStudents(true);
      }
    }, 20000);
    return () => clearInterval(interval);
  }, [selectedClass, selectedSection, searchTerm]);

  useEffect(() => {
    if (selectedClass) {
      api.get(`/classes/${selectedClass}/sections`).then(res => {
        if (res.data.success) setSections(res.data.data);
      }).catch(err => console.error('Failed to fetch sections', err));
    } else {
      setSections([]);
    }
  }, [selectedClass]);

  const handleArchiveStudent = async (studentId: string, fullName: string) => {
    if (!window.confirm(`Are you sure you want to archive student "${fullName}"?`)) {
      return;
    }
    try {
      const res = await api.delete(`/students/${studentId}`);
      if (res.data.success) {
        fetchStudents();
      }
    } catch (err) {
      console.error('Failed to archive student', err);
    }
  };

  const handlePromoteSingleStudent = async (studentId: string, fullName: string) => {
    if (!window.confirm(`Promote "${fullName}" to next class?`)) {
      return;
    }
    try {
      const res = await api.post(`/students/${studentId}/promote`, {});
      if (res.data.success) {
        fetchStudents();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Could not promote student.');
    }
  };

  const handlePromoteClassCohort = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoteFromClass || !promoteToClass) return;
    setIsPromoting(true);
    setPromoteSuccessMsg('');
    try {
      const res = await api.post('/students/promote-cohort', {
        fromClassId: promoteFromClass,
        toClassId: promoteToClass
      });
      if (res.data.success) {
        setPromoteSuccessMsg(`Successfully promoted ${res.data.count} students!`);
        fetchStudents();
        setTimeout(() => {
          setIsPromoteModalOpen(false);
          setPromoteSuccessMsg('');
        }, 1500);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to promote class.');
    } finally {
      setIsPromoting(false);
    }
  };

  // Filter students based on Fee Status Filter
  const filteredStudents = students.filter(st => {
    const balance = st.feeSummary?.balance || 0;
    if (feeStatusFilter === 'paid') return balance === 0;
    if (feeStatusFilter === 'due') return balance > 0;
    return true;
  });

  const totalCount = students.length;
  const paidCount = students.filter(s => (s.feeSummary?.balance || 0) === 0).length;
  const dueCount = students.filter(s => (s.feeSummary?.balance || 0) > 0).length;

  const canRecord = user?.role === 'admin' || hasPermission('payments.record');
  const paymentButton = (student: { id: string; fullName: string }, balance: number) =>
    canRecord && balance > 0 ? (
      <button className="student-pay" aria-label={'Record payment for ' + student.fullName}
        onClick={() => navigate(`${basePath}/payments?studentId=${encodeURIComponent(student.id)}`)}>
        <IndianRupee size={13} />Record payment
      </button>
    ) : null;

  const canCreate = hasPermission('students.create') || hasPermission('students.manage') || user?.role === 'admin';

  return (
    <div className="records student-directory">
      <header className="record-head">
        <h1>Students</h1>
        <div className="flex flex-wrap items-center gap-2.5">
          {user?.role === 'admin' && (
            <button
              aria-label="Promote class" title="Promote class"
              onClick={() => setIsPromoteModalOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 bg-[#1F2937] hover:bg-gray-700 text-[#F3F4F6] text-xs font-medium rounded-lg border border-[#303B4D] transition-colors"
            >
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span>Promote class</span>
            </button>
          )}

          {canRecord && (
            <button className="record-secondary" onClick={() => navigate(basePath + '/payments?record=1')}>
              <IndianRupee size={15} />Record payment
            </button>
          )}
          {canCreate && (
            <button
              onClick={() => navigate(selectedClass ? `${basePath}/students/new?classId=${selectedClass}` : `${basePath}/students/new`)}
              className="flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-lg transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add student</span>
            </button>
          )}
        </div>
      </header>

      <div className="record-tools student-tools">
          <div className="relative flex-1 w-full">
            <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search students"
            placeholder="Name, registration or parent"
              className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-lg pl-10 pr-9 text-xs font-normal text-[#F3F4F6] placeholder-[#9CA3AF] focus:outline-none focus:border-blue-500 transition-colors"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#F3F4F6] transition-colors"
                aria-label="Clear search input"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

        <div className="record-selects">
          <select aria-label="Filter by class" value={selectedClass}
            onChange={e => { setSelectedClass(e.target.value); setSelectedSection(''); }}>
            <option value="">All classes</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
            {selectedClass && sections.length > 0 && (
                <select
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  aria-label="Filter by section"
                >
                <option value="">All sections</option>
                  {sections.map(s => (
                    <option key={s.id} value={s.id} className="bg-[#1F2937] text-[#F3F4F6]">Sec {s.name}</option>
                  ))}
                </select>
            )}
          </div>
      </div>
      <div className="record-tabs" role="group" aria-label="Filter by fee status">
        {([
          ['all', 'All students', totalCount], ['paid', 'Paid', paidCount], ['due', 'Fees due', dueCount],
        ] as const).map(([key, label, count]) => (
          <button key={key} aria-pressed={feeStatusFilter === key} onClick={() => setFeeStatusFilter(key)}>
            {label} <span>{count}</span>
          </button>
        ))}
      </div>

      {/* 4. MOBILE CARDS VIEW (< 768px) */}
      <div className="record-cards lg:hidden">
        {isLoading ? (
          <div className="p-6 text-center text-[#9CA3AF] bg-[#1F2937] rounded-lg border border-[#303B4D] text-xs">
            Loading students...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-8 text-center bg-[#1F2937] rounded-lg border border-[#303B4D] space-y-2">
            <Users className="w-6 h-6 mx-auto text-[#9CA3AF] mb-1" />
            <p className="font-medium text-xs text-[#F3F4F6]">No student records found.</p>
            <p className="text-[11px] text-[#9CA3AF]">
              {searchTerm || selectedClass || feeStatusFilter !== 'all'
                ? "No students match your active search and filter criteria."
                : "No students enrolled in this directory yet."}
            </p>
          </div>
        ) : (
          filteredStudents.map((st) => {
            const balance = st.feeSummary?.balance || 0;
            const parentPhone = st.parentDetails?.fatherPhone || st.parentDetails?.motherPhone || st.parentPhone || 'N/A';
            const parentName = st.parentDetails?.fatherName || st.parentDetails?.motherName || st.parentName || 'Parent';

            return (
              <div key={st.id} className="p-3.5 bg-[#1F2937] hover:bg-[#243244]/60 rounded-lg border border-[#303B4D] space-y-2.5 transition-colors">
                <div className="student-name-line">
                  <h3>{st.fullName}</h3>
                  {paymentButton(st, balance)}
                </div>
                <div className="student-meta">
                  <p className="text-[10px] font-mono text-blue-400">{st.registrationNumber}{st.admissionNumber && st.admissionNumber !== st.registrationNumber ? ' · ' + st.admissionNumber : ''}</p>
                  <span>{st.className}{st.sectionName ? ' · ' + st.sectionName : ''}</span>
                  <span>{st.attendancePercentage ?? 100}% attendance</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[#303B4D]">
                  <div>
                    <p className="text-[9px] text-[#9CA3AF] uppercase font-medium">Parent</p>
                    <p className="font-medium text-[#F3F4F6] truncate">{parentName}</p>
                    <p className="font-mono text-[10px] text-[#9CA3AF] flex items-center gap-1 mt-0.5 tabular-nums">
                      <Phone className="w-3 h-3 text-[#9CA3AF]" />
                      {parentPhone}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[9px] text-[#9CA3AF] uppercase font-medium">Fee Status</p>
                    {balance === 0 ? (
                      <span className="text-[10px] font-medium text-[#22C55E] bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40 inline-block mt-0.5">
                        Paid
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono font-medium text-[#F59E0B] bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800/40 inline-block mt-0.5 tabular-nums">
                        ₹{balance.toLocaleString('en-IN')} due
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#303B4D]">
                  <button
                    onClick={() => navigate(`${basePath}/students/${st.id}`)}
                    className="flex-1 py-1.5 bg-[#243244] hover:bg-gray-700 text-[#F3F4F6] font-medium text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors border border-[#303B4D]"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#9CA3AF]" />
                    <span>View Profile</span>
                  </button>

                  <button
                    onClick={() => navigate(`${basePath}/students/${st.id}/edit`)}
                    className="p-1.5 bg-[#243244] hover:bg-gray-700 text-[#9CA3AF] hover:text-blue-400 rounded-lg transition-colors border border-[#303B4D]"
                    title="Edit Student"
                    aria-label="Edit Student"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>

                  {user?.role === 'admin' && (
                    <>
                      <button
                        onClick={() => handlePromoteSingleStudent(st.id, st.fullName)}
                        className="p-1.5 bg-[#243244] hover:bg-gray-700 text-[#9CA3AF] hover:text-emerald-400 rounded-lg transition-colors border border-[#303B4D]"
                        title="Promote Student"
                        aria-label="Promote Student"
                      >
                        <TrendingUp className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleArchiveStudent(st.id, st.fullName)}
                        className="p-1.5 bg-[#243244] hover:bg-gray-700 text-[#9CA3AF] hover:text-red-400 rounded-lg transition-colors border border-[#303B4D]"
                        title="Archive Student"
                        aria-label="Archive Student"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 5. DESKTOP DATA TABLE (>= 768px) */}
      <div className="record-table hidden lg:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#243244] border-b border-[#303B4D] text-[#9CA3AF] font-medium text-xs">
                <th>Student</th>
                <th>Class</th>
                <th>Parent</th>
                <th className="text-right">Attendance</th>
                <th className="text-right">Fees</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303B4D] bg-[#1F2937]">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-xs text-[#9CA3AF]">
                    Loading student list...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <Users className="w-6 h-6 mx-auto text-[#9CA3AF] mb-2" />
                    <p className="text-xs font-medium text-[#F3F4F6]">No student records found.</p>
                    <p className="text-[11px] text-[#9CA3AF] mt-0.5">
                      {searchTerm || selectedClass || feeStatusFilter !== 'all'
                        ? "No students match your active search and filter criteria."
                        : "No students enrolled in this directory yet."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((st) => {
                  const balance = st.feeSummary?.balance || 0;
                  const parentPhone = st.parentDetails?.fatherPhone || st.parentDetails?.motherPhone || st.parentPhone || 'N/A';
                  const parentName = st.parentDetails?.fatherName || st.parentDetails?.motherName || st.parentName || 'Parent';

                  return (
                    <tr key={st.id} className="hover:bg-[#243244]/60 transition-colors">
                    <td>
                      <div className="student-name-line">
                        <div>
                          <button className="record-name" title="View Profile"
                            onClick={() => navigate(`${basePath}/students/${st.id}`)}>{st.fullName}</button>
                          <small>{st.registrationNumber}{st.admissionNumber && st.admissionNumber !== st.registrationNumber ? ' · ' + st.admissionNumber : ''}</small>
                        </div>
                        {paymentButton(st, balance)}
                      </div>
                    </td>
                    <td>{st.className}{st.sectionName ? ' · ' + st.sectionName : ''}</td>
                    <td>{parentName}<small>{parentPhone}</small></td>
                    <td className="text-right">{st.attendancePercentage ?? 100}%</td>
                    <td className="text-right whitespace-nowrap">
                      {balance === 0 ? <span className="record-paid">Paid</span> :
                        <span className="record-due">₹{balance.toLocaleString('en-IN')} due</span>}
                    </td>
                    <td>
                      <div className="record-icons">
                          
                          <button
                            onClick={() => navigate(`${basePath}/students/${st.id}/edit`)}
                            title="Edit Details"
                            aria-label="Edit Details"
                            className="p-1.5 hover:bg-[#243244] rounded-md text-[#9CA3AF] hover:text-blue-400 transition-colors"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          {user?.role === 'admin' && (
                            <>
                              <button
                                onClick={() => handlePromoteSingleStudent(st.id, st.fullName)}
                                title="Promote Student"
                                aria-label="Promote Student"
                                className="p-1.5 hover:bg-[#243244] rounded-md text-[#9CA3AF] hover:text-emerald-400 transition-colors"
                              >
                                <TrendingUp className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => handleArchiveStudent(st.id, st.fullName)}
                                title="Archive Student"
                                aria-label="Archive Student"
                                className="p-1.5 hover:bg-[#243244] rounded-md text-[#9CA3AF] hover:text-red-400 transition-colors"
                              >
                                <Archive className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Promote Class Modal */}
      <Modal
        isOpen={isPromoteModalOpen}
        onClose={() => setIsPromoteModalOpen(false)}
        title="Promote Class"
      >
        <form onSubmit={handlePromoteClassCohort} className="space-y-4 text-xs">
          {promoteSuccessMsg && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800/40 text-[#22C55E] rounded-lg font-medium flex items-center gap-2">
              <Check className="w-4 h-4 text-[#22C55E]" />
              <span>{promoteSuccessMsg}</span>
            </div>
          )}

          <div>
            <label className="block font-medium text-[#9CA3AF] uppercase tracking-wider mb-1 text-[11px]">Current Class *</label>
            <select
              required
              value={promoteFromClass}
              onChange={(e) => setPromoteFromClass(e.target.value)}
              className="w-full bg-[#1F2937] border border-[#303B4D] rounded-lg pl-3.5 pr-8 py-2 text-xs text-[#F3F4F6] font-medium focus:border-blue-500 focus:outline-none cursor-pointer"
            >
              <option value="" className="bg-[#1F2937] text-[#9CA3AF]">Select current class</option>
              {classes.map(c => (
                <option key={c.id} value={c.id} className="bg-[#1F2937] text-[#F3F4F6]">{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-center my-2">
            <div className="w-7 h-7 rounded-full bg-[#243244] border border-[#303B4D] flex items-center justify-center text-[#9CA3AF]">
              <ArrowRight className="w-3.5 h-3.5 rotate-90 sm:rotate-0" />
            </div>
          </div>

          <div>
            <label className="block font-medium text-[#9CA3AF] uppercase tracking-wider mb-1 text-[11px]">Target Class *</label>
            <select
              required
              value={promoteToClass}
              onChange={(e) => setPromoteToClass(e.target.value)}
              className="w-full bg-[#1F2937] border border-[#303B4D] rounded-lg pl-3.5 pr-8 py-2 text-xs text-[#F3F4F6] font-medium focus:border-blue-500 focus:outline-none cursor-pointer"
            >
              <option value="" className="bg-[#1F2937] text-[#9CA3AF]">Select target class</option>
              {classes.map(c => (
                <option key={c.id} value={c.id} className="bg-[#1F2937] text-[#F3F4F6]">{c.name}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={isPromoting}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium text-xs rounded-lg transition-colors flex items-center justify-center gap-2 mt-4"
          >
            <span>{isPromoting ? "Promoting Class..." : "Promote Class"}</span>
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default StudentsListPage;
