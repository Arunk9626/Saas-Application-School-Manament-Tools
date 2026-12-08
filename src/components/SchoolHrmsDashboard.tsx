import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  CreditCard,
  Download,
  GraduationCap,
  Plus,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { DEMO_ACADEMICS } from '../data/seedData';
import { DashboardShell, type SidebarNavItem } from './DashboardShell';
import { HorizontalBarChart, TrendLineChart } from './AnalyticsCharts';
import { downloadCsv, downloadTextReport, formatINR } from '../utils/exportUtils';
import type { FeePayment, Student } from '../types/hrms';

export function SchoolHrmsDashboard() {
  const {
    activeOrg,
    students,
    fees,
    employees,
    addStudent,
    updateStudentAttendance,
    recordFeePayment,
  } = usePlatform();

  const [tab, setTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [showAddStudent, setShowAddStudent] = useState(false);

  const [stuForm, setStuForm] = useState({
    admissionNo: `SCH-2026-${Math.floor(100 + Math.random() * 899)}`,
    fullName: '',
    className: 'Class 10',
    section: 'A',
    parentName: '',
    parentPhone: '+91 98200 00000',
    attendanceToday: 'Present' as Student['attendanceToday'],
    feeDue: 15000,
    status: 'Active' as Student['status'],
  });

  const [feeForm, setFeeForm] = useState({
    studentId: students[0]?.id || '',
    feeType: 'Tuition' as FeePayment['feeType'],
    amount: 12500,
    paymentMode: 'Razorpay' as FeePayment['paymentMode'],
  });

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'School Analytics', icon: GraduationCap },
    { id: 'students', label: 'Student Directory', icon: Users },
    { id: 'attendance', label: 'Student Attendance', icon: CalendarCheck },
    { id: 'fees', label: 'Fee Management', icon: CreditCard },
    { id: 'academics', label: 'Exams & Homework', icon: BookOpen },
    { id: 'parent', label: 'Parent Portal View', icon: UserCheck },
  ];

  const stats = useMemo(() => {
    const present = students.filter((s) => s.attendanceToday === 'Present').length;
    const absent = students.filter((s) => s.attendanceToday === 'Absent').length;
    const collected = fees
      .filter((f) => f.status === 'Paid')
      .reduce((sum, f) => sum + f.amount, 0);
    const pendingDues = students.reduce((sum, s) => sum + s.feeDue, 0);
    const attendanceRate = students.length
      ? Math.round((present / students.length) * 100)
      : 0;

    return {
      totalStudents: students.length,
      present,
      absent,
      collected,
      pendingDues,
      attendanceRate,
    };
  }, [students, fees]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (classFilter !== 'All' && s.className !== classFilter) return false;
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q)
      );
    });
  }, [students, classFilter, searchTerm]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuForm.fullName.trim() || !stuForm.parentName.trim()) return;
    await addStudent(stuForm);
    setShowAddStudent(false);
    setStuForm({
      ...stuForm,
      admissionNo: `SCH-2026-${Math.floor(100 + Math.random() * 899)}`,
      fullName: '',
      parentName: '',
    });
  };

  const handleRecordFee = async (e: React.FormEvent) => {
    e.preventDefault();
    const stu = students.find((x) => x.id === feeForm.studentId) || students[0];
    if (!stu) return;
    await recordFeePayment({
      studentId: stu.id,
      studentName: stu.fullName,
      feeType: feeForm.feeType,
      amount: feeForm.amount,
      paymentMode: feeForm.paymentMode,
      receiptNo: `RCPT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`,
      status: 'Paid',
      paidDate: new Date().toISOString().slice(0, 10),
    });
  };

  const downloadReceipt = (f: FeePayment) => {
    downloadTextReport(
      `fee-receipt-${f.receiptNo}.txt`,
      `OFFICIAL FEE PAYMENT RECEIPT — ${activeOrg?.name || 'School Campus'}`,
      [
        `Receipt Number: ${f.receiptNo}`,
        `Student Name: ${f.studentName}`,
        `Fee Category: ${f.feeType}`,
        `Amount Paid: ${formatINR(f.amount)}`,
        `Payment Gateway / Mode: ${f.paymentMode}`,
        `Payment Date: ${f.paidDate}`,
        `Status: ${f.status}`,
      ]
    );
  };

  const parentStudent = students[0];

  return (
    <DashboardShell
      portalTitle="School Management ERP"
      breadcrumb={`School HRMS / ${activeOrg?.name || 'School Campus'}`}
      navItems={navItems}
      activeTab={tab}
      onSelectTab={setTab}
      headerAction={
        <button
          type="button"
          onClick={() => setShowAddStudent(true)}
          className="px-3.5 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Admit Student</span>
        </button>
      }
    >
      {/* Overview */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {activeOrg?.name || 'Vidya Bharati International School'}
              </h1>
              <p className="text-xs font-mono text-slate-500 mt-0.5">
                Academic Session 2026–27 · {activeOrg?.subdomain || 'school.softwaresolutiontechnology.com'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  'school-students-report.csv',
                  ['Admission No', 'Name', 'Class', 'Section', 'Parent', 'Attendance', 'Fee Due'],
                  students.map((s) => [
                    s.admissionNo,
                    s.fullName,
                    s.className,
                    s.section,
                    s.parentName,
                    s.attendanceToday,
                    s.feeDue,
                  ])
                )
              }
              className="px-3.5 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Student Register CSV</span>
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Enrolled Students', value: stats.totalStudents, sub: `${employees.length} active teachers & staff` },
              { label: 'Today Attendance Rate', value: `${stats.attendanceRate}%`, sub: `${stats.present} present · ${stats.absent} absent` },
              { label: 'Fees Collected', value: formatINR(stats.collected), sub: `${fees.filter((f) => f.status === 'Paid').length} paid receipts` },
              { label: 'Pending Fee Dues', value: formatINR(stats.pendingDues), sub: 'Automated parent reminders ready' },
            ].map((k) => (
              <div key={k.label} className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">{k.label}</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                  {k.value}
                </p>
                <p className="text-xs text-slate-500 mt-1">{k.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <HorizontalBarChart
              title="Class-Wise Attendance Overview"
              subtitle="Present vs Enrolled students by class"
              primaryLabel="Present"
              secondaryLabel="Enrolled"
              items={['Class 8', 'Class 10', 'Class 12'].map((cls) => {
                const list = students.filter((s) => s.className === cls);
                const pres = list.filter((s) => s.attendanceToday === 'Present').length;
                return {
                  label: cls,
                  value: pres || 1,
                  secondaryValue: list.length || 1,
                };
              })}
            />
            <TrendLineChart
              title="Monthly Fee Collection Trend"
              subtitle="Tuition, Transport & Exam receipts (INR)"
              valuePrefix="₹"
              points={[
                { label: 'Jul', value: 24500 },
                { label: 'Aug', value: 28000 },
                { label: 'Sep', value: 26400 },
                { label: 'Oct', value: 31200 },
                { label: 'Nov', value: 27900 },
                { label: 'Dec', value: Math.max(stats.collected, 28700) },
              ]}
            />
          </div>
        </div>
      )}

      {/* Students Directory */}
      {tab === 'students' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-xl font-bold text-slate-900">Student Admissions & Profiles</h1>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search student or admission #..."
                  className="pl-8 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              >
                <option value="All">All Classes</option>
                <option value="Class 8">Class 8</option>
                <option value="Class 10">Class 10</option>
                <option value="Class 12">Class 12</option>
              </select>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-3 px-4 font-semibold">Student</th>
                  <th className="py-3 px-4 font-semibold">Class & Section</th>
                  <th className="py-3 px-4 font-semibold">Parent / Guardian</th>
                  <th className="py-3 px-4 font-semibold text-right">Fee Due</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((stu) => (
                  <tr key={stu.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{stu.fullName}</p>
                      <p className="font-mono text-[11px] text-slate-500">{stu.admissionNo}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {stu.className} · Section {stu.section}
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-slate-800">{stu.parentName}</p>
                      <p className="font-mono text-[11px] text-slate-500">{stu.parentPhone}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {formatINR(stu.feeDue)}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{stu.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Student Attendance + Parent WhatsApp Alerts */}
      {tab === 'attendance' && (
        <div className="space-y-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Daily Class Attendance & Parent WhatsApp Alerts
            </h1>
            <p className="text-xs text-slate-600">
              Marking a student Absent triggers an automated SMS/WhatsApp notification to the registered parent.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-3 px-4 font-semibold">Student</th>
                  <th className="py-3 px-4 font-semibold">Class</th>
                  <th className="py-3 px-4 font-semibold">Parent Phone</th>
                  <th className="py-3 px-4 font-semibold">Current Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Mark Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((stu) => (
                  <tr key={stu.id}>
                    <td className="py-3 px-4 font-semibold text-slate-900">{stu.fullName}</td>
                    <td className="py-3 px-4 text-slate-700">
                      {stu.className} - {stu.section}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">{stu.parentPhone}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{stu.attendanceToday}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        {(['Present', 'Absent', 'Late', 'Half-Day'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updateStudentAttendance(stu.id, st)}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                              stu.attendanceToday === st
                                ? st === 'Absent'
                                  ? 'bg-red-600 text-white'
                                  : 'bg-blue-700 text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Fee Management */}
      {tab === 'fees' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              Collect School Fee & Generate Receipt
            </h2>
            <form onSubmit={handleRecordFee} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Student</label>
                <select
                  value={feeForm.studentId}
                  onChange={(e) => setFeeForm({ ...feeForm, studentId: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} (Due: {formatINR(s.feeDue)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Fee Type</label>
                <select
                  value={feeForm.feeType}
                  onChange={(e) =>
                    setFeeForm({ ...feeForm, feeType: e.target.value as FeePayment['feeType'] })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  <option value="Tuition">Tuition</option>
                  <option value="Admission">Admission</option>
                  <option value="Transport">Transport</option>
                  <option value="Examination">Examination</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Gateway / Mode</label>
                <select
                  value={feeForm.paymentMode}
                  onChange={(e) =>
                    setFeeForm({
                      ...feeForm,
                      paymentMode: e.target.value as FeePayment['paymentMode'],
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  <option value="Razorpay">Razorpay</option>
                  <option value="Cashfree">Cashfree</option>
                  <option value="Stripe">Stripe</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Record Payment
              </button>
            </form>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-3 px-4 font-semibold">Receipt #</th>
                  <th className="py-3 px-4 font-semibold">Student</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Mode</th>
                  <th className="py-3 px-4 font-semibold text-right">Amount</th>
                  <th className="py-3 px-4 font-semibold text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fees.map((f) => (
                  <tr key={f.id}>
                    <td className="py-3 px-4 font-mono text-slate-700">{f.receiptNo}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{f.studentName}</td>
                    <td className="py-3 px-4 text-slate-700">{f.feeType}</td>
                    <td className="py-3 px-4 text-slate-700">{f.paymentMode}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                      {formatINR(f.amount)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => downloadReceipt(f)}
                        className="px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded cursor-pointer"
                      >
                        Download Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Academics & Examinations */}
      {tab === 'academics' && (
        <div className="space-y-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Examinations, Report Cards & Homework Assignments
            </h1>
            <p className="text-xs text-slate-600">
              Track class schedules, average exam performance, and daily homework distributions.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {DEMO_ACADEMICS.map((ex) => (
              <div key={ex.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                <p className="text-xs text-slate-500">
                  {ex.className} · {ex.subject}
                </p>
                <h2 className="text-base font-bold text-slate-900">{ex.examName}</h2>
                <p className="text-xs font-mono text-slate-600">
                  Date: {ex.examDate} · Class Avg: {ex.avgScore}/{ex.maxMarks}
                </p>
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-[11px] font-semibold text-blue-700">Assigned Homework</p>
                  <p className="text-xs text-slate-700 mt-0.5">{ex.homeworkTitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Parent Portal View */}
      {tab === 'parent' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-1">Parent Portal Preview</p>
              <h2 className="text-xl font-bold text-slate-900">
                Guardian: {parentStudent?.parentName || 'Parent Account'}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Student: {parentStudent?.fullName || 'Aarav Kulkarni'} ({parentStudent?.className} -{' '}
                {parentStudent?.section}) · Admission #{parentStudent?.admissionNo}
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-slate-800">
              Today Attendance: {parentStudent?.attendanceToday || 'Present'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Outstanding Fee Balance</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                {formatINR(parentStudent?.feeDue ?? 0)}
              </p>
              <p className="text-xs text-slate-500 mt-1">Payable via Razorpay / UPI</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Latest Fee Receipt</p>
              <p className="text-lg font-bold font-mono text-slate-900 mt-1">
                {fees[0]?.receiptNo || 'RCPT-2026-8812'}
              </p>
              {fees[0] && (
                <button
                  type="button"
                  onClick={() => downloadReceipt(fees[0])}
                  className="text-xs font-semibold text-blue-700 hover:underline mt-1 cursor-pointer"
                >
                  Download Paid Receipt
                </button>
              )}
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Upcoming Exam</p>
              <p className="text-lg font-bold text-slate-900 mt-1">Pre-Board Assessment II</p>
              <p className="text-xs text-slate-500 mt-1 font-mono">2026-12-18 · Mathematics</p>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Admit Student */}
      {showAddStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">New Student Admission</h2>
            <form onSubmit={handleAddStudent} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Admission No</label>
                  <input
                    type="text"
                    required
                    value={stuForm.admissionNo}
                    onChange={(e) => setStuForm({ ...stuForm, admissionNo: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Student Name</label>
                  <input
                    type="text"
                    required
                    value={stuForm.fullName}
                    onChange={(e) => setStuForm({ ...stuForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Class</label>
                  <input
                    type="text"
                    value={stuForm.className}
                    onChange={(e) => setStuForm({ ...stuForm, className: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Section</label>
                  <input
                    type="text"
                    value={stuForm.section}
                    onChange={(e) => setStuForm({ ...stuForm, section: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Parent Name</label>
                  <input
                    type="text"
                    required
                    value={stuForm.parentName}
                    onChange={(e) => setStuForm({ ...stuForm, parentName: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Parent Phone</label>
                  <input
                    type="tel"
                    value={stuForm.parentPhone}
                    onChange={(e) => setStuForm({ ...stuForm, parentPhone: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddStudent(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
                >
                  Admit Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
