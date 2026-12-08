export type OrgType = 'office' | 'school';

export type SubscriptionPlan =
  | 'Starter'
  | 'Professional'
  | 'Enterprise'
  | 'School Basic'
  | 'School Professional';

export type BillingCycle = 'monthly' | 'quarterly' | 'half-yearly' | 'annual' | 'trial';

export type OrgStatus = 'active' | 'trial' | 'suspended' | 'expired';

export type DeploymentStage =
  | 'New Request'
  | 'Pending'
  | 'In Progress'
  | 'Configuration'
  | 'Testing'
  | 'Ready for Installation'
  | 'Live'
  | 'Maintenance'
  | 'Suspended'
  | 'Failed';

export type UserRole =
  | 'super_admin'
  | 'org_admin'
  | 'hr_manager'
  | 'employee'
  | 'school_admin'
  | 'teacher'
  | 'parent';

export interface Organization {
  id: string;
  name: string;
  orgCode: string;
  type: OrgType;
  subdomain: string;
  customDomain?: string;
  plan: SubscriptionPlan;
  billingCycle: BillingCycle;
  status: OrgStatus;
  trialEndsAt?: string;
  employeeLimit: number;
  studentLimit: number;
  ownerUid: string;
  ownerEmail: string;
  pfRate: number;
  esiRate: number;
  ptAmount: number;
  tdsRate: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DeploymentRecord {
  id: string;
  orgId: string;
  orgName: string;
  orgType: OrgType;
  subdomain: string;
  hostingProvider: string;
  stage: DeploymentStage;
  progress: number;
  sslStatus: 'Pending' | 'Active' | 'Failed';
  dbStatus: 'Pending' | 'Provisioned' | 'Failed';
  biometricStatus: 'Not Required' | 'Configured' | 'Active';
  whatsappStatus: 'Pending' | 'Connected';
  assignedEngineer: string;
  version: string;
  notes: string;
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Employee {
  id: string;
  orgId: string;
  ownerUid: string;
  empCode: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  shift: 'Morning' | 'General' | 'Evening' | 'Night' | 'Rotational';
  employmentType: 'Full-Time' | 'Contract' | 'Intern';
  basicSalary: number;
  hra: number;
  allowances: number;
  status: 'Active' | 'On Leave' | 'Resigned';
  joiningDate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AttendanceRecord {
  id: string;
  orgId: string;
  ownerUid: string;
  personId: string;
  personName: string;
  date: string;
  checkIn: string;
  checkOut: string;
  method: 'Biometric' | 'Geo-Location' | 'QR Code' | 'Web Portal';
  status: 'Present' | 'Late' | 'Half-Day' | 'Absent';
  hoursWorked: number;
  createdAt?: unknown;
}

export interface LeaveRequest {
  id: string;
  orgId: string;
  ownerUid: string;
  employeeId: string;
  employeeName: string;
  leaveType: 'Casual Leave' | 'Sick Leave' | 'Earned Leave' | 'Annual Leave' | 'Comp-Off';
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  reviewerNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PayrollRun {
  id: string;
  orgId: string;
  ownerUid: string;
  employeeId: string;
  employeeName: string;
  month: string;
  grossPay: number;
  pfDeduction: number;
  esiDeduction: number;
  ptDeduction: number;
  tdsDeduction: number;
  netPay: number;
  status: 'Processed' | 'Approved' | 'Disbursed';
  createdAt?: unknown;
}

export interface Student {
  id: string;
  orgId: string;
  ownerUid: string;
  admissionNo: string;
  fullName: string;
  className: string;
  section: string;
  parentName: string;
  parentPhone: string;
  attendanceToday: 'Present' | 'Absent' | 'Late' | 'Half-Day';
  feeDue: number;
  status: 'Active' | 'TC Issued';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FeePayment {
  id: string;
  orgId: string;
  ownerUid: string;
  studentId: string;
  studentName: string;
  feeType: 'Tuition' | 'Admission' | 'Transport' | 'Examination';
  amount: number;
  paymentMode: 'Razorpay' | 'Cashfree' | 'Stripe' | 'UPI' | 'Bank Transfer';
  receiptNo: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  paidDate: string;
  createdAt?: unknown;
}

export interface SupportTicket {
  id: string;
  orgId: string;
  orgName: string;
  ownerUid: string;
  subject: string;
  category: 'Technical' | 'Attendance' | 'Payroll' | 'Customization' | 'Integration';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  description: string;
  assignedTo: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AcademicExam {
  id: string;
  orgId: string;
  className: string;
  subject: string;
  examName: string;
  examDate: string;
  maxMarks: number;
  avgScore: number;
  homeworkTitle: string;
}

export interface LeadSubmission {
  id: string;
  ownerUid: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  segment: OrgType;
  inquiryType: 'demo' | 'contact' | 'trial';
  message: string;
  createdAt?: unknown;
}

export type PublicPageSlug =
  | 'home'
  | 'about'
  | 'hrms-software'
  | 'office-hrms'
  | 'school-management'
  | 'employee-attendance'
  | 'biometric-attendance'
  | 'payroll-management'
  | 'leave-management'
  | 'ess-portal'
  | 'student-attendance'
  | 'fee-management'
  | 'features'
  | 'pricing'
  | 'free-trial'
  | 'product-demo'
  | 'testimonials'
  | 'contact'
  | 'request-demo'
  | 'login'
  | 'privacy-policy'
  | 'terms';

export type WorkspacePortal =
  | 'website'
  | 'super-admin'
  | 'deployments'
  | 'office-hrms'
  | 'school-hrms';
