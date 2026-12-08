import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  Clock,
  Download,
  FileSpreadsheet,
  IndianRupee,
  Plus,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { DashboardShell, type SidebarNavItem } from './DashboardShell';
import { HorizontalBarChart, TrendLineChart } from './AnalyticsCharts';
import { downloadCsv, downloadTextReport, formatINR } from '../utils/exportUtils';
import type { AttendanceRecord, Employee, PayrollRun } from '../types/hrms';

export function OfficeHrmsDashboard() {
  const {
    activeOrg,
    employees,
    attendance,
    leaves,
    payrolls,
    addEmployee,
    markAttendance,
    applyLeave,
    reviewLeave,
    runMonthlyPayroll,
    updateOrganization,
  } = usePlatform();

  const [tab, setTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [shiftFilter, setShiftFilter] = useState('All');
  const [showAddEmp, setShowAddEmp] = useState(false);
  const [payrollMonth, setPayrollMonth] = useState('2026-12');

  const [pfRate, setPfRate] = useState<number>(activeOrg?.pfRate ?? 12);
  const [esiRate, setEsiRate] = useState<number>(activeOrg?.esiRate ?? 0.75);
  const [ptAmount, setPtAmount] = useState<number>(activeOrg?.ptAmount ?? 200);
  const [tdsRate, setTdsRate] = useState<number>(activeOrg?.tdsRate ?? 5);

  const [empForm, setEmpForm] = useState({
    empCode: `EMP-${Math.floor(1000 + Math.random() * 8999)}`,
    fullName: '',
    email: '',
    phone: '',
    department: 'Engineering',
    designation: 'Software Engineer',
    shift: 'General' as Employee['shift'],
    employmentType: 'Full-Time' as Employee['employmentType'],
    basicSalary: 45000,
    hra: 18000,
    allowances: 9000,
    status: 'Active' as Employee['status'],
    joiningDate: '2026-12-08',
  });

  const [attForm, setAttForm] = useState({
    personId: employees[0]?.id || '',
    method: 'Biometric' as AttendanceRecord['method'],
    status: 'Present' as AttendanceRecord['status'],
    checkIn: '09:05',
    checkOut: '18:10',
    hoursWorked: 9.0,
  });

  const [leaveForm, setLeaveForm] = useState({
    employeeId: employees[0]?.id || '',
    leaveType: 'Casual Leave' as const,
    fromDate: '2026-12-16',
    toDate: '2026-12-17',
    days: 2,
    reason: '',
  });

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'HR Analytics', icon: Users },
    { id: 'employees', label: 'Employee Directory', icon: UserCheck },
    { id: 'attendance', label: 'Attendance & Shifts', icon: Clock },
    { id: 'leaves', label: 'Leave Management', icon: CalendarCheck },
    { id: 'payroll', label: 'Payroll & Compliance', icon: IndianRupee },
    { id: 'ess', label: 'Employee Self-Service', icon: FileSpreadsheet },
  ];

  const stats = useMemo(() => {
    const present = attendance.filter((a) => a.status === 'Present').length;
    const late = attendance.filter((a) => a.status === 'Late').length;
    const absent = attendance.filter((a) => a.status === 'Absent').length;
    const pendingLeaves = leaves.filter((l) => l.status === 'Pending').length;
    const totalPayroll = payrolls.reduce((s, p) => s + p.netPay, 0);
    return {
      totalEmployees: employees.length,
      present,
      late,
      absent,
      pendingLeaves,
      totalPayroll,
    };
  }, [employees.length, attendance, leaves, payrolls]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((e) => {
      if (shiftFilter !== 'All' && e.shift !== shiftFilter) return false;
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        e.fullName.toLowerCase().includes(q) ||
        e.empCode.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q)
      );
    });
  }, [employees, shiftFilter, searchTerm]);

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empForm.fullName.trim() || !empForm.email.trim()) return;
    await addEmployee(empForm);
    setShowAddEmp(false);
    setEmpForm({
      ...empForm,
      empCode: `EMP-${Math.floor(1000 + Math.random() * 8999)}`,
      fullName: '',
      email: '',
      phone: '',
    });
  };

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((x) => x.id === attForm.personId) || employees[0];
    if (!emp) return;
    await markAttendance({
      personId: emp.id,
      personName: emp.fullName,
      date: new Date().toISOString().slice(0, 10),
      checkIn: attForm.checkIn,
      checkOut: attForm.checkOut,
      method: attForm.method,
      status: attForm.status,
      hoursWorked: attForm.hoursWorked,
    });
  };

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((x) => x.id === leaveForm.employeeId) || employees[0];
    if (!emp || !leaveForm.reason.trim()) return;
    await applyLeave({
      employeeId: emp.id,
      employeeName: emp.fullName,
      leaveType: leaveForm.leaveType,
      fromDate: leaveForm.fromDate,
      toDate: leaveForm.toDate,
      days: leaveForm.days,
      reason: leaveForm.reason.trim(),
    });
    setLeaveForm({ ...leaveForm, reason: '' });
  };

  const downloadSalarySlip = (run: PayrollRun) => {
    downloadTextReport(
      `payslip-${run.employeeName.replace(/\s+/g, '-')}-${run.month}.txt`,
      `SALARY SLIP (${run.month}) — ${activeOrg?.name || 'Corporate Organization'}`,
      [
        `Employee Name: ${run.employeeName}`,
        `Payroll Month: ${run.month}`,
        `Gross Earnings: ${formatINR(run.grossPay)}`,
        `Provident Fund (PF): -${formatINR(run.pfDeduction)}`,
        `ESI Deduction: -${formatINR(run.esiDeduction)}`,
        `Professional Tax: -${formatINR(run.ptDeduction)}`,
        `TDS Deduction: -${formatINR(run.tdsDeduction)}`,
        `---------------------------------------------`,
        `NET PAYABLE: ${formatINR(run.netPay)}`,
        `Disbursement Status: ${run.status}`,
      ]
    );
  };

  const essEmployee = employees[0];

  return (
    <DashboardShell
      portalTitle="Office HRMS Modules"
      breadcrumb={`Office HRMS / ${activeOrg?.name || 'Corporate Workspace'}`}
      navItems={navItems}
      activeTab={tab}
      onSelectTab={setTab}
      headerAction={
        <button
          type="button"
          onClick={() => setShowAddEmp(true)}
          className="px-3.5 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Employee</span>
        </button>
      }
    >
      {/* Overview */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {activeOrg?.name || 'Office Workforce'} — HR Operations
              </h1>
              <p className="text-xs font-mono text-slate-500 mt-0.5">
                {activeOrg?.subdomain || 'office.softwaresolutiontechnology.com'} · Plan:{' '}
                {activeOrg?.plan || 'Enterprise'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  'office-attendance-report.csv',
                  ['Employee', 'Date', 'Check In', 'Check Out', 'Method', 'Status', 'Hours'],
                  attendance.map((a) => [
                    a.personName,
                    a.date,
                    a.checkIn,
                    a.checkOut,
                    a.method,
                    a.status,
                    a.hoursWorked,
                  ])
                )
              }
              className="px-3.5 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Attendance CSV</span>
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Employees', value: stats.totalEmployees, sub: `${stats.present} present · ${stats.late} late` },
              { label: 'Absent Today', value: stats.absent, sub: `${stats.pendingLeaves} leave requests pending` },
              { label: 'Processed Net Payroll', value: formatINR(stats.totalPayroll), sub: `${payrolls.length} payslips generated` },
              { label: 'Statutory PF / TDS', value: `${pfRate}% / ${tdsRate}%`, sub: `PT: ${formatINR(ptAmount)}` },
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
              title="Department Headcount Breakdown"
              subtitle="Active employees grouped by corporate department"
              primaryLabel="Employees"
              items={['Engineering', 'Human Resources', 'Product & QA', 'Finance', 'Operations'].map(
                (dept) => ({
                  label: dept,
                  value: Math.max(1, employees.filter((e) => e.department === dept).length),
                })
              )}
            />
            <TrendLineChart
              title="Monthly Salary Expenditure"
              subtitle="Total net payroll outflow (INR)"
              valuePrefix="₹"
              points={[
                { label: 'Jul', value: 215000 },
                { label: 'Aug', value: 218000 },
                { label: 'Sep', value: 224000 },
                { label: 'Oct', value: 229500 },
                { label: 'Nov', value: 232775 },
                { label: 'Dec', value: Math.max(stats.totalPayroll, 232775) },
              ]}
            />
          </div>
        </div>
      )}

      {/* Employees Directory */}
      {tab === 'employees' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-xl font-bold text-slate-900">Employee Directory & Shifts</h1>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search name, code, dept..."
                  className="pl-8 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <select
                value={shiftFilter}
                onChange={(e) => setShiftFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              >
                <option value="All">All Shifts</option>
                <option value="Morning">Morning</option>
                <option value="General">General</option>
                <option value="Evening">Evening</option>
                <option value="Night">Night</option>
                <option value="Rotational">Rotational</option>
              </select>
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    'employees-master.csv',
                    ['Code', 'Name', 'Department', 'Designation', 'Shift', 'Basic', 'HRA', 'Status'],
                    employees.map((e) => [
                      e.empCode,
                      e.fullName,
                      e.department,
                      e.designation,
                      e.shift,
                      e.basicSalary,
                      e.hra,
                      e.status,
                    ])
                  )
                }
                className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Export CSV
              </button>
            </div>
          </div>

          {filteredEmployees.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-sm font-semibold text-slate-900 mb-1">No employees found</p>
              <p className="text-xs text-slate-500 mb-4">Add your first employee to begin tracking attendance and payroll.</p>
              <button
                type="button"
                onClick={() => setShowAddEmp(true)}
                className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg cursor-pointer"
              >
                Add Employee
              </button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="py-3 px-4 font-semibold">Employee</th>
                    <th className="py-3 px-4 font-semibold">Department & Role</th>
                    <th className="py-3 px-4 font-semibold">Shift</th>
                    <th className="py-3 px-4 font-semibold text-right">Monthly Gross</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{emp.fullName}</p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {emp.empCode} · {emp.email}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-800">{emp.department}</p>
                        <p className="text-slate-500">{emp.designation}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-700">{emp.shift}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {formatINR(emp.basicSalary + emp.hra + emp.allowances)}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-700">{emp.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Attendance & Shifts */}
      {tab === 'attendance' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              Record Check-In / Biometric Sync Event
            </h2>
            <form onSubmit={handleMarkAttendance} className="grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Employee</label>
                <select
                  value={attForm.personId}
                  onChange={(e) => setAttForm({ ...attForm, personId: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.fullName} ({e.empCode})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Method</label>
                <select
                  value={attForm.method}
                  onChange={(e) =>
                    setAttForm({ ...attForm, method: e.target.value as AttendanceRecord['method'] })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  <option value="Biometric">Biometric</option>
                  <option value="Geo-Location">Geo-Location</option>
                  <option value="QR Code">QR Code</option>
                  <option value="Web Portal">Web Portal</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                <select
                  value={attForm.status}
                  onChange={(e) =>
                    setAttForm({ ...attForm, status: e.target.value as AttendanceRecord['status'] })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Half-Day">Half-Day</option>
                  <option value="Absent">Absent</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Hours</label>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={24}
                  value={attForm.hoursWorked}
                  onChange={(e) => setAttForm({ ...attForm, hoursWorked: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Log Attendance
              </button>
            </form>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-3 px-4 font-semibold">Employee</th>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Check In / Out</th>
                  <th className="py-3 px-4 font-semibold">Capture Mode</th>
                  <th className="py-3 px-4 font-semibold text-right">Hours</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendance.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 px-4 font-semibold text-slate-900">{a.personName}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-600">{a.date}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                      {a.checkIn} – {a.checkOut}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{a.method}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                      {a.hoursWorked.toFixed(1)}h
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{a.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Leave Management */}
      {tab === 'leaves' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 h-fit">
            <h2 className="text-base font-bold text-slate-900 mb-4">Submit Leave Request</h2>
            <form onSubmit={handleApplyLeave} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Employee</label>
                <select
                  value={leaveForm.employeeId}
                  onChange={(e) => setLeaveForm({ ...leaveForm, employeeId: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Leave Type</label>
                <select
                  value={leaveForm.leaveType}
                  onChange={(e) =>
                    setLeaveForm({
                      ...leaveForm,
                      leaveType: e.target.value as typeof leaveForm.leaveType,
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  <option value="Casual Leave">Casual Leave</option>
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Earned Leave">Earned Leave</option>
                  <option value="Annual Leave">Annual Leave</option>
                  <option value="Comp-Off">Comp-Off</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">From</label>
                  <input
                    type="date"
                    value={leaveForm.fromDate}
                    onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })}
                    className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">To</label>
                  <input
                    type="date"
                    value={leaveForm.toDate}
                    onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })}
                    className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Reason</label>
                <textarea
                  rows={2}
                  required
                  value={leaveForm.reason}
                  onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Apply for Leave
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 space-y-3">
            {leaves.map((lv) => (
              <div
                key={lv.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-slate-500">
                    {lv.leaveType} · <span className="font-mono">{lv.fromDate}</span> to{' '}
                    <span className="font-mono">{lv.toDate}</span> ({lv.days}d)
                  </p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{lv.employeeName}</p>
                  <p className="text-xs text-slate-600 mt-1">{lv.reason}</p>
                  {lv.reviewerNote && (
                    <p className="text-xs text-slate-500 mt-1">Note: {lv.reviewerNote}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {lv.status === 'Pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => reviewLeave(lv.id, 'Approved', 'Approved by HR Manager')}
                        className="px-3 py-1.5 text-xs font-semibold bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewLeave(lv.id, 'Rejected', 'Team capacity conflict')}
                        className="px-3 py-1.5 text-xs font-semibold border border-red-300 text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <span className="text-xs font-semibold text-slate-800">{lv.status}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payroll & Configurable Statutory Rules */}
      {tab === 'payroll' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Configurable Statutory Rules (Organization Specific)
                </h2>
                <p className="text-xs text-slate-600">
                  Adjust PF %, ESI %, Professional Tax, and TDS slabs per organization before running monthly salary.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (activeOrg) {
                    updateOrganization(activeOrg.id, { pfRate, esiRate, ptAmount, tdsRate });
                  }
                }}
                className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                Save Statutory Rules
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">PF Rate (%)</label>
                <input
                  type="number"
                  step="0.5"
                  value={pfRate}
                  onChange={(e) => setPfRate(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">ESI Rate (%)</label>
                <input
                  type="number"
                  step="0.05"
                  value={esiRate}
                  onChange={(e) => setEsiRate(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Professional Tax (INR)</label>
                <input
                  type="number"
                  value={ptAmount}
                  onChange={(e) => setPtAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">TDS Rate (%)</label>
                <input
                  type="number"
                  step="0.5"
                  value={tdsRate}
                  onChange={(e) => setTdsRate(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <input
                type="month"
                value={payrollMonth}
                onChange={(e) => setPayrollMonth(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono"
              />
              <button
                type="button"
                onClick={() => runMonthlyPayroll(payrollMonth)}
                className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Process Monthly Payroll
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  `bank-transfer-${payrollMonth}.csv`,
                  ['Employee', 'Month', 'Gross', 'PF', 'ESI', 'PT', 'TDS', 'Net Payable', 'Status'],
                  payrolls.map((p) => [
                    p.employeeName,
                    p.month,
                    p.grossPay,
                    p.pfDeduction,
                    p.esiDeduction,
                    p.ptDeduction,
                    p.tdsDeduction,
                    p.netPay,
                    p.status,
                  ])
                )
              }
              className="px-3.5 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Export Bank Statement CSV
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-3 px-4 font-semibold">Employee</th>
                  <th className="py-3 px-4 font-semibold">Month</th>
                  <th className="py-3 px-4 font-semibold text-right">Gross Pay</th>
                  <th className="py-3 px-4 font-semibold text-right">Statutory Deductions</th>
                  <th className="py-3 px-4 font-semibold text-right">Net Pay</th>
                  <th className="py-3 px-4 font-semibold text-right">Salary Slip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payrolls.map((run) => (
                  <tr key={run.id}>
                    <td className="py-3 px-4 font-semibold text-slate-900">{run.employeeName}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{run.month}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                      {formatINR(run.grossPay)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                      -{formatINR(run.pfDeduction + run.esiDeduction + run.ptDeduction + run.tdsDeduction)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                      {formatINR(run.netPay)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => downloadSalarySlip(run)}
                        className="px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded cursor-pointer"
                      >
                        Download Slip
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Employee Self-Service Portal */}
      {tab === 'ess' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-1">Employee Self-Service Portal</p>
              <h2 className="text-xl font-bold text-slate-900">
                Welcome, {essEmployee?.fullName || 'Team Member'}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {essEmployee?.designation || 'Employee'} · {essEmployee?.department || 'Operations'} ·
                Shift: {essEmployee?.shift || 'General'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (essEmployee) {
                  markAttendance({
                    personId: essEmployee.id,
                    personName: essEmployee.fullName,
                    date: new Date().toISOString().slice(0, 10),
                    checkIn: new Date().toTimeString().slice(0, 5),
                    checkOut: '--',
                    method: 'Geo-Location',
                    status: 'Present',
                    hoursWorked: 8.0,
                  });
                }
              }}
              className="px-4 py-2.5 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
            >
              Mark Today Check-In
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Available Leave Balance</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">14 Days</p>
              <p className="text-xs text-slate-500 mt-1">6 Casual · 4 Sick · 4 Earned</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Latest Salary Slip</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                {payrolls[0] ? formatINR(payrolls[0].netPay) : '—'}
              </p>
              {payrolls[0] && (
                <button
                  type="button"
                  onClick={() => downloadSalarySlip(payrolls[0])}
                  className="text-xs font-semibold text-blue-700 hover:underline mt-1 cursor-pointer"
                >
                  Download Latest Payslip
                </button>
              )}
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Upcoming Holiday</p>
              <p className="text-lg font-bold text-slate-900 mt-1">Christmas Day</p>
              <p className="text-xs text-slate-500 mt-1 font-mono">2026-12-25 · National Holiday</p>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Employee */}
      {showAddEmp && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Register New Employee</h2>
            <form onSubmit={handleAddEmployee} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Employee Code</label>
                  <input
                    type="text"
                    required
                    value={empForm.empCode}
                    onChange={(e) => setEmpForm({ ...empForm, empCode: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={empForm.fullName}
                    onChange={(e) => setEmpForm({ ...empForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={empForm.email}
                    onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={empForm.phone}
                    onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={empForm.department}
                    onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Designation</label>
                  <input
                    type="text"
                    value={empForm.designation}
                    onChange={(e) => setEmpForm({ ...empForm, designation: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Shift</label>
                  <select
                    value={empForm.shift}
                    onChange={(e) =>
                      setEmpForm({ ...empForm, shift: e.target.value as Employee['shift'] })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  >
                    <option value="Morning">Morning</option>
                    <option value="General">General</option>
                    <option value="Evening">Evening</option>
                    <option value="Night">Night</option>
                    <option value="Rotational">Rotational</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Basic Salary</label>
                  <input
                    type="number"
                    value={empForm.basicSalary}
                    onChange={(e) => setEmpForm({ ...empForm, basicSalary: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">HRA</label>
                  <input
                    type="number"
                    value={empForm.hra}
                    onChange={(e) => setEmpForm({ ...empForm, hra: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Allowances</label>
                  <input
                    type="number"
                    value={empForm.allowances}
                    onChange={(e) => setEmpForm({ ...empForm, allowances: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddEmp(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
                >
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
