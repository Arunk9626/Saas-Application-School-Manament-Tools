import type { PublicPageSlug } from '../types/hrms';

export interface SubPageSpec {
  slug: PublicPageSlug;
  kicker: string;
  title: string;
  summary: string;
  image?: string;
  highlights: { heading: string; detail: string }[];
  checklist: string[];
  targetPortal: 'office-hrms' | 'school-hrms' | 'deployments' | 'super-admin';
  ctaLabel: string;
}

export const PUBLIC_DIRECTORY_GROUPS: {
  group: string;
  links: { slug: PublicPageSlug; label: string }[];
}[] = [
  {
    group: 'Company & Platform',
    links: [
      { slug: 'home', label: 'Home' },
      { slug: 'about', label: 'About Us' },
      { slug: 'hrms-software', label: 'HRMS Software' },
      { slug: 'features', label: 'HRMS Features' },
      { slug: 'testimonials', label: 'Customer Testimonials' },
    ],
  },
  {
    group: 'Corporate Office HRMS',
    links: [
      { slug: 'office-hrms', label: 'Office HRMS' },
      { slug: 'employee-attendance', label: 'Employee Attendance' },
      { slug: 'biometric-attendance', label: 'Biometric Integration' },
      { slug: 'payroll-management', label: 'Payroll Management' },
      { slug: 'leave-management', label: 'Leave Management' },
      { slug: 'ess-portal', label: 'Employee Self-Service' },
    ],
  },
  {
    group: 'School Management HRMS',
    links: [
      { slug: 'school-management', label: 'School Management System' },
      { slug: 'student-attendance', label: 'School Student Attendance' },
      { slug: 'fee-management', label: 'School Fee Management' },
    ],
  },
  {
    group: 'Plans, Demo & Legal',
    links: [
      { slug: 'pricing', label: 'Pricing & Plans' },
      { slug: 'free-trial', label: '90-Day Free Trial' },
      { slug: 'product-demo', label: 'Product Demo' },
      { slug: 'request-demo', label: 'Request a Demo' },
      { slug: 'contact', label: 'Contact Us' },
      { slug: 'login', label: 'Login' },
      { slug: 'privacy-policy', label: 'Privacy Policy' },
      { slug: 'terms', label: 'Terms & Conditions' },
    ],
  },
];

export const SUB_PAGE_SPECS: Partial<Record<PublicPageSlug, SubPageSpec>> = {
  about: {
    slug: 'about',
    kicker: 'Software Solutions Technology',
    title: 'Engineering Multi-Tenant Workforce & Education Infrastructure',
    summary:
      'Software Solutions Technology builds Smart HRMS, an integrated cloud SaaS platform designed in India for corporate enterprises, factories, hospitals, schools, and universities worldwide.',
    image: '/src/assets/images/hero_workforce_hq_1796724353419.jpg',
    highlights: [
      {
        heading: '01. Single Multi-Tenant Core',
        detail:
          'Every corporate and school customer receives an isolated tenant workspace, custom subdomain, and independent database partitioning under one unified release pipeline.',
      },
      {
        heading: '02. Built for Indian & Global Compliance',
        detail:
          'Configurable PF, ESI, Professional Tax, TDS rules, GST invoicing, and Digital Personal Data Protection (DPDP) Act aligned access controls.',
      },
      {
        heading: '03. End-to-End Deployment Accountability',
        detail:
          'Our central Deployment Management Console tracks SSL certificates, biometric hardware sync, WhatsApp alerts, and customer sign-off from day one.',
      },
    ],
    checklist: [
      'Subdomain & custom domain white-label provisioning',
      'Automated daily backups & role-based audit trails',
      'Dedicated implementation engineers for offices & schools',
    ],
    targetPortal: 'super-admin',
    ctaLabel: 'Open Super Admin Console',
  },
  'hrms-software': {
    slug: 'hrms-software',
    kicker: 'Smart HRMS Architecture',
    title: 'One Multi-Tenant SaaS Platform for Offices & Educational Institutions',
    summary:
      'Replace disconnected attendance apps, Excel payroll sheets, and paper fee registers with one cloud workspace tailored to your organization type.',
    image: '/src/assets/images/deployment_cloud_infra_1796724354040.jpg',
    highlights: [
      {
        heading: '01. Tenant-Isolated Workspaces',
        detail:
          'Corporate offices run employee directories, shift rosters, and statutory payroll; schools run student admissions, class attendance, and parent fee portals.',
      },
      {
        heading: '02. Hardware & Mobile Ready',
        detail:
          'Connect ZKTeco, eSSL, and Hikvision biometric terminals alongside GPS geo-fenced mobile check-ins and QR attendance.',
      },
      {
        heading: '03. Instant Cloud Provisioning',
        detail:
          'Launch a dedicated customer subdomain on softwaresolutiontechnology.com in minutes with automated SSL and onboarding.',
      },
    ],
    checklist: [
      'Office HRMS + School ERP under one commercial license engine',
      'Role-based access for 15+ corporate and academic personas',
      'CSV, Excel-compatible & printable PDF reports across all modules',
    ],
    targetPortal: 'deployments',
    ctaLabel: 'Explore Deployment Console',
  },
  'office-hrms': {
    slug: 'office-hrms',
    kicker: 'Corporate Workforce Suite',
    title: 'Office HRMS Built for IT Teams, Factories, SMEs & Enterprises',
    summary:
      'Manage hiring, employee profiles, biometric & geo-fenced attendance, shift rosters, leave approvals, and statutory payroll in a single dashboard.',
    image: '/src/assets/images/office_hrms_biometric_1796724352314.jpg',
    highlights: [
      {
        heading: '01. Complete Employee Lifecycle',
        detail:
          'Generate Employee IDs, store bank and KYC documents, track appraisals, asset allocations, and exit formalities.',
      },
      {
        heading: '02. Multi-Shift & Overtime Precision',
        detail:
          'Assign Morning, General, Evening, Night, and Rotational rosters with automatic late-mark and overtime calculations.',
      },
      {
        heading: '03. Configurable Statutory Payroll',
        detail:
          'Edit PF %, ESI %, Professional Tax, and TDS slabs per organization, approve monthly runs, and export bank transfer files.',
      },
    ],
    checklist: [
      'Employee Self-Service (ESS) for payslips & leave requests',
      'Department-wise daily attendance & turnover analytics',
      'Biometric, IP-restricted, QR, and mobile GPS check-in',
    ],
    targetPortal: 'office-hrms',
    ctaLabel: 'Launch Office HRMS Dashboard',
  },
  'school-management': {
    slug: 'school-management',
    kicker: 'School & Education Suite',
    title: 'Smart School Management, Student Attendance, Fees & Staff HRMS',
    summary:
      'Unite student admissions, daily class attendance with parent WhatsApp alerts, online fee receipts, examinations, and teacher payroll.',
    image: '/src/assets/images/school_campus_management_1796724355092.jpg',
    highlights: [
      {
        heading: '01. Class & Section Attendance + Parent Alerts',
        detail:
          'Mark student attendance in seconds and trigger automated SMS or WhatsApp absence notifications to parents.',
      },
      {
        heading: '02. Online Fee Collection & Receipts',
        detail:
          'Collect tuition, admission, transport, and exam fees via Razorpay, Cashfree, or Stripe with instant GST-ready receipts.',
      },
      {
        heading: '03. Integrated Teacher & Staff Payroll',
        detail:
          'Track faculty attendance, substitute rosters, leave balances, and monthly salary disbursement alongside academics.',
      },
    ],
    checklist: [
      'Dedicated Parent Portal for attendance, fees & report cards',
      'Transfer Certificate (TC) & academic session records',
      'Class-wise attendance percentage and outstanding fee analytics',
    ],
    targetPortal: 'school-hrms',
    ctaLabel: 'Launch School Dashboard',
  },
  'employee-attendance': {
    slug: 'employee-attendance',
    kicker: 'Time & Attendance Engine',
    title: 'Real-Time Check-In, Shift Tracking & Working Hours Automation',
    summary:
      'Capture accurate daily attendance across corporate offices, remote teams, and manufacturing floors with zero manual spreadsheet reconciliation.',
    image: '/src/assets/images/office_hrms_biometric_1796724352314.jpg',
    highlights: [
      {
        heading: '01. Multi-Mode Capture',
        detail:
          'Support office biometric terminals, browser check-in with IP restrictions, mobile geo-fencing, and dynamic QR codes.',
      },
      {
        heading: '02. Late, Half-Day & Overtime Rules',
        detail:
          'Automatically compute working hours, grace periods, early departures, weekly offs, and overtime pay multipliers.',
      },
      {
        heading: '03. Attendance Regularization Workflow',
        detail:
          'Employees submit missed-punch corrections directly from ESS for instant reporting manager approval.',
      },
    ],
    checklist: [
      'Multi-branch holiday calendar synchronization',
      'Instant CSV & monthly muster roll export',
      'Direct link from attendance hours into monthly payroll',
    ],
    targetPortal: 'office-hrms',
    ctaLabel: 'Test Attendance Module',
  },
  'biometric-attendance': {
    slug: 'biometric-attendance',
    kicker: 'Hardware Push Integration',
    title: 'Seamless Biometric Attendance Device Synchronization',
    summary:
      'Connect facial recognition, fingerprint, and RFID attendance devices across branches directly to your cloud Smart HRMS tenant.',
    image: '/src/assets/images/office_hrms_biometric_1796724352314.jpg',
    highlights: [
      {
        heading: '01. Real-Time Cloud Push Protocol',
        detail:
          'Eliminate manual USB pen-drive exports; device punches sync automatically to employee and student attendance logs.',
      },
      {
        heading: '02. Multi-Branch Device Registry',
        detail:
          'Assign terminal IDs and IP whitelists per office location or school gate from the Deployment Console.',
      },
      {
        heading: '03. Hardware Health Monitoring',
        detail:
          'Track biometric integration status during customer onboarding and verify live sync before go-live sign-off.',
      },
    ],
    checklist: [
      'Compatible with standard TCP/IP & cloud push biometric terminals',
      'Supports both corporate employees and school staff/students',
      'Configured & verified inside the Deployment Management Console',
    ],
    targetPortal: 'deployments',
    ctaLabel: 'View Biometric Deployment Tracker',
  },
  'payroll-management': {
    slug: 'payroll-management',
    kicker: 'Automated Indian & Global Payroll',
    title: 'One-Click Monthly Salary Processing, Compliance & Bank Statements',
    summary:
      'Calculate Basic, HRA, allowances, overtime, PF, ESI, Professional Tax, and TDS with organization-configurable rules—never hardcoded rates.',
    highlights: [
      {
        heading: '01. Configurable Statutory Formulas',
        detail:
          'Organization admins can customize PF %, ESI %, PT slab, and TDS percentages per entity or regional branch.',
      },
      {
        heading: '02. Instant Salary Slips & Bank Exports',
        detail:
          'Approve monthly payroll runs, generate printable itemized payslips, and download NEFT/RTGS bank transfer CSVs.',
      },
      {
        heading: '03. Attendance & Leave Linked',
        detail:
          'Loss-of-pay days, approved paid leaves, and shift allowances flow straight into gross and net pay calculations.',
      },
    ],
    checklist: [
      'Zero hardcoded statutory rates—fully configurable per tenant',
      'Loan, advance & incentive adjustments supported',
      'Downloadable monthly payroll register and employee payslips',
    ],
    targetPortal: 'office-hrms',
    ctaLabel: 'Run Sample Payroll',
  },
  'leave-management': {
    slug: 'leave-management',
    kicker: 'Absence & Policy Controls',
    title: 'Leave Balances, Multi-Level Approvals & Holiday Calendars',
    summary:
      'Streamline Casual, Sick, Earned, Annual, Maternity/Paternity, and Compensatory Off workflows with full audit visibility.',
    highlights: [
      {
        heading: '01. Live Balance Tracking',
        detail:
          'Employees and teachers view remaining leave quotas before submitting requests.',
      },
      {
        heading: '02. Manager & HR Approval Routing',
        detail:
          'Approve or reject applications in one click with mandatory reviewer remarks and instant status notifications.',
      },
      {
        heading: '03. Conflict & Overlap Visibility',
        detail:
          'Spot department or class staffing gaps before approving leave requests.',
      },
    ],
    checklist: [
      'Supports CL, SL, EL, Annual Leave & Comp-Off',
      'Department-wise monthly leave export',
      'Integrated with daily attendance status',
    ],
    targetPortal: 'office-hrms',
    ctaLabel: 'Open Leave Approvals',
  },
  'ess-portal': {
    slug: 'ess-portal',
    kicker: 'Employee Self-Service',
    title: 'Empower Every Employee with Instant Access to Payslips, Attendance & Leaves',
    summary:
      'Reduce HR support requests by giving employees a clean self-service workspace on desktop and mobile.',
    highlights: [
      {
        heading: '01. Daily Check-In & History',
        detail:
          'Mark attendance from permitted locations, inspect working hours, and raise attendance regularization requests.',
      },
      {
        heading: '02. Payslips & Tax Summaries',
        detail:
          'Download monthly salary slips anytime with clear breakdowns of earnings and statutory deductions.',
      },
      {
        heading: '03. Leave, Expenses & Announcements',
        detail:
          'Apply for leave, submit expense claims, view company holidays, and receive HR broadcasts.',
      },
    ],
    checklist: [
      'Accessible from mobile browsers without heavy app installs',
      'Role-scoped personal record updates',
      'Built directly into the Office HRMS portal',
    ],
    targetPortal: 'office-hrms',
    ctaLabel: 'Preview Employee Self-Service',
  },
  'student-attendance': {
    slug: 'student-attendance',
    kicker: 'School Attendance & Safety',
    title: 'Class-Wise Student Attendance with Instant Parent WhatsApp & SMS Alerts',
    summary:
      'Ensure campus accountability by recording daily attendance per class and section and notifying parents automatically when a student is absent.',
    image: '/src/assets/images/school_campus_management_1796724355092.jpg',
    highlights: [
      {
        heading: '01. Fast Class & Section Roll Call',
        detail:
          'Teachers mark Present, Absent, Late, or Half-Day statuses across an entire class in under 60 seconds.',
      },
      {
        heading: '02. Automated Parent Notifications',
        detail:
          'Trigger instant WhatsApp or SMS absence alerts to registered parent phone numbers.',
      },
      {
        heading: '03. Monthly Attendance Percentage',
        detail:
          'Generate exam-eligibility attendance percentages and class-level attendance summaries.',
      },
    ],
    checklist: [
      'Supports QR, biometric gate & teacher roll call',
      'Instant absence notification log',
      'Exportable monthly class attendance registers',
    ],
    targetPortal: 'school-hrms',
    ctaLabel: 'Try Student Attendance',
  },
  'fee-management': {
    slug: 'fee-management',
    kicker: 'School Finance & Billing',
    title: 'Fee Schedules, Online Payments & Instant Official Receipts',
    summary:
      'Automate admission, tuition, transport, and exam fee tracking with Razorpay, Cashfree, and Stripe support plus parent payment history.',
    highlights: [
      {
        heading: '01. Structured Fee Categories',
        detail:
          'Configure Tuition, Admission, Transport, Examination, and concession rules per class.',
      },
      {
        heading: '02. Multi-Gateway Collection',
        detail:
          'Accept online payments via Razorpay, Cashfree, Stripe, UPI, or bank transfer with immediate receipt numbers.',
      },
      {
        heading: '03. Overdue & Penalty Tracking',
        detail:
          'Filter pending dues by class, send payment reminders, and export daily fee collection ledgers.',
      },
    ],
    checklist: [
      'Instant printable fee receipt for parents',
      'Real-time collected vs outstanding fee analytics',
      'Complete parent payment ledger inside Parent Portal',
    ],
    targetPortal: 'school-hrms',
    ctaLabel: 'Open Fee Management',
  },
  features: {
    slug: 'features',
    kicker: 'Complete Platform Capabilities',
    title: 'Every Module Needed to Operate & Scale a Commercial HRMS SaaS',
    summary:
      'Explore all 12 core capabilities spanning Super Admin governance, Deployment automation, Corporate Office HRMS, and School Management.',
    highlights: [
      {
        heading: '01. Super Admin & Deployment Console',
        detail:
          'Manage multi-tenant customer organizations, 10-stage deployment pipelines, SSL/DB/biometric checklists, subscriptions, and support tickets.',
      },
      {
        heading: '02. Office HRMS & Payroll Engine',
        detail:
          'Employees, shift rosters, biometric/geo attendance, leave approvals, configurable Indian payroll, and Employee Self-Service.',
      },
      {
        heading: '03. School Management & Parent Portal',
        detail:
          'Admissions, class attendance, parent WhatsApp alerts, fee receipts, exam marks, homework, and teacher HRMS.',
      },
    ],
    checklist: [
      'Strict tenant isolation per organization ID',
      'DPDP Act aligned role-based access control',
      'Ready for deployment on softwaresolutiontechnology.com',
    ],
    targetPortal: 'super-admin',
    ctaLabel: 'Inspect Live Platform',
  },
};
