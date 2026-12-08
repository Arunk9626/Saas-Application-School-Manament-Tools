import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  SUPER_ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from '../lib/firebase';
import {
  DEMO_ATTENDANCE,
  DEMO_DEPLOYMENTS,
  DEMO_EMPLOYEES,
  DEMO_FEES,
  DEMO_LEAVES,
  DEMO_ORGANIZATIONS,
  DEMO_PAYROLLS,
  DEMO_STUDENTS,
  DEMO_TICKETS,
} from '../data/seedData';
import type {
  AttendanceRecord,
  DeploymentRecord,
  DeploymentStage,
  Employee,
  FeePayment,
  LeadSubmission,
  LeaveRequest,
  Organization,
  PayrollRun,
  PublicPageSlug,
  Student,
  SupportTicket,
  WorkspacePortal,
} from '../types/hrms';

interface PlatformContextValue {
  user: User | null;
  authReady: boolean;
  isSuperAdmin: boolean;
  isCloudMode: boolean;
  loadingData: boolean;
  toast: { type: 'success' | 'error'; message: string } | null;
  clearToast: () => void;
  notify: (type: 'success' | 'error', message: string) => void;
  portal: WorkspacePortal;
  publicPage: PublicPageSlug;
  navigate: (portal: WorkspacePortal, page?: PublicPageSlug) => void;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  seedCloudDemoData: () => Promise<void>;

  organizations: Organization[];
  activeOrgId: string;
  setActiveOrgId: (id: string) => void;
  activeOrg: Organization | undefined;
  deployments: DeploymentRecord[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  payrolls: PayrollRun[];
  students: Student[];
  fees: FeePayment[];
  tickets: SupportTicket[];

  createOrganizationAndDeployment: (input: {
    name: string;
    type: 'office' | 'school';
    plan: Organization['plan'];
    billingCycle: Organization['billingCycle'];
    ownerEmail: string;
    employeeLimit: number;
    studentLimit: number;
    customDomain?: string;
    biometricRequired?: boolean;
  }) => Promise<string>;
  updateOrganization: (orgId: string, updates: Partial<Organization>) => Promise<void>;
  updateDeployment: (depId: string, updates: Partial<DeploymentRecord>) => Promise<void>;
  addEmployee: (input: Omit<Employee, 'id' | 'orgId' | 'ownerUid' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  markAttendance: (input: Omit<AttendanceRecord, 'id' | 'orgId' | 'ownerUid' | 'createdAt'>) => Promise<void>;
  applyLeave: (input: Omit<LeaveRequest, 'id' | 'orgId' | 'ownerUid' | 'status' | 'reviewerNote' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  reviewLeave: (leaveId: string, status: 'Approved' | 'Rejected', reviewerNote: string) => Promise<void>;
  runMonthlyPayroll: (month: string) => Promise<void>;
  addStudent: (input: Omit<Student, 'id' | 'orgId' | 'ownerUid' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateStudentAttendance: (studentId: string, attendanceToday: Student['attendanceToday']) => Promise<void>;
  recordFeePayment: (input: Omit<FeePayment, 'id' | 'orgId' | 'ownerUid' | 'createdAt'>) => Promise<void>;
  createSupportTicket: (input: Omit<SupportTicket, 'id' | 'ownerUid' | 'status' | 'assignedTo' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateSupportTicket: (ticketId: string, updates: Partial<SupportTicket>) => Promise<void>;
  submitLead: (input: Omit<LeadSubmission, 'id' | 'ownerUid' | 'createdAt'>) => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

const PUBLIC_SLUGS: PublicPageSlug[] = [
  'home',
  'about',
  'hrms-software',
  'office-hrms',
  'school-management',
  'employee-attendance',
  'biometric-attendance',
  'payroll-management',
  'leave-management',
  'ess-portal',
  'student-attendance',
  'fee-management',
  'features',
  'pricing',
  'free-trial',
  'product-demo',
  'testimonials',
  'contact',
  'request-demo',
  'login',
  'privacy-policy',
  'terms',
];

function parseInitialLocation(): { portal: WorkspacePortal; page: PublicPageSlug } {
  if (typeof window === 'undefined') return { portal: 'website', page: 'home' };
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (path === 'super-admin') return { portal: 'super-admin', page: 'home' };
  if (path === 'deployments') return { portal: 'deployments', page: 'home' };
  if (path === 'office-dashboard') return { portal: 'office-hrms', page: 'home' };
  if (path === 'school-dashboard') return { portal: 'school-hrms', page: 'home' };
  if (PUBLIC_SLUGS.includes(path as PublicPageSlug)) {
    return { portal: 'website', page: path as PublicPageSlug };
  }
  return { portal: 'website', page: 'home' };
}

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const initial = parseInitialLocation();
  const [portal, setPortal] = useState<WorkspacePortal>(initial.portal);
  const [publicPage, setPublicPage] = useState<PublicPageSlug>(initial.page);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [organizations, setOrganizations] = useState<Organization[]>(DEMO_ORGANIZATIONS);
  const [activeOrgId, setActiveOrgId] = useState<string>(DEMO_ORGANIZATIONS[0].id);
  const [deployments, setDeployments] = useState<DeploymentRecord[]>(DEMO_DEPLOYMENTS);
  const [employees, setEmployees] = useState<Employee[]>(DEMO_EMPLOYEES);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(DEMO_ATTENDANCE);
  const [leaves, setLeaves] = useState<LeaveRequest[]>(DEMO_LEAVES);
  const [payrolls, setPayrolls] = useState<PayrollRun[]>(DEMO_PAYROLLS);
  const [students, setStudents] = useState<Student[]>(DEMO_STUDENTS);
  const [fees, setFees] = useState<FeePayment[]>(DEMO_FEES);
  const [tickets, setTickets] = useState<SupportTicket[]>(DEMO_TICKETS);

  const isSuperAdmin = useMemo(
    () => Boolean(user?.email && user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()),
    [user]
  );
  const isCloudMode = Boolean(user);

  const notify = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const clearToast = () => setToast(null);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        await ensureUserProfile(nextUser);
        await loadCloudData(nextUser);
      } else {
        setOrganizations(DEMO_ORGANIZATIONS);
        setActiveOrgId(DEMO_ORGANIZATIONS[0].id);
        setDeployments(DEMO_DEPLOYMENTS);
        setEmployees(DEMO_EMPLOYEES);
        setAttendance(DEMO_ATTENDANCE);
        setLeaves(DEMO_LEAVES);
        setPayrolls(DEMO_PAYROLLS);
        setStudents(DEMO_STUDENTS);
        setFees(DEMO_FEES);
        setTickets(DEMO_TICKETS);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    const onPop = () => {
      const parsed = parseInitialLocation();
      setPortal(parsed.portal);
      setPublicPage(parsed.page);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (nextPortal: WorkspacePortal, nextPage: PublicPageSlug = 'home') => {
    setPortal(nextPortal);
    if (nextPortal === 'website') {
      setPublicPage(nextPage);
    }
    let urlPath = '/';
    if (nextPortal === 'super-admin') urlPath = '/super-admin';
    else if (nextPortal === 'deployments') urlPath = '/deployments';
    else if (nextPortal === 'office-hrms') urlPath = '/office-dashboard';
    else if (nextPortal === 'school-hrms') urlPath = '/school-dashboard';
    else urlPath = nextPage === 'home' ? '/' : `/${nextPage}`;

    if (window.location.pathname !== urlPath) {
      window.history.pushState({}, '', urlPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  async function ensureUserProfile(currentUser: User) {
    const userPath = `users/${currentUser.uid}`;
    try {
      const snap = await getDoc(doc(db, 'users', currentUser.uid));
      if (!snap.exists()) {
        await setDoc(doc(db, 'users', currentUser.uid), {
          uid: currentUser.uid,
          email: currentUser.email || 'user@softwaresolutiontechnology.com',
          displayName: currentUser.displayName || 'Organization Admin',
          role: 'org_admin',
          orgId: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
  }

  async function loadCloudData(currentUser: User) {
    setLoadingData(true);
    const admin = currentUser.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
    try {
      const orgQuery = admin
        ? query(collection(db, 'organizations'), limit(50))
        : query(collection(db, 'organizations'), where('ownerUid', '==', currentUser.uid), limit(50));
      const orgSnap = await getDocs(orgQuery);
      const loadedOrgs = orgSnap.docs.map((d) => d.data() as Organization);

      const depQuery = admin
        ? query(collection(db, 'deployments'), limit(50))
        : query(collection(db, 'deployments'), where('ownerUid', '==', currentUser.uid), limit(50));
      const depSnap = await getDocs(depQuery);
      const loadedDeps = depSnap.docs.map((d) => d.data() as DeploymentRecord);

      const tktQuery = admin
        ? query(collection(db, 'tickets'), limit(50))
        : query(collection(db, 'tickets'), where('ownerUid', '==', currentUser.uid), limit(50));
      const tktSnap = await getDocs(tktQuery);
      const loadedTickets = tktSnap.docs.map((d) => d.data() as SupportTicket);

      setOrganizations(loadedOrgs);
      setDeployments(loadedDeps);
      setTickets(loadedTickets);

      if (loadedOrgs.length > 0) {
        const targetOrgId = loadedOrgs[0].id;
        setActiveOrgId(targetOrgId);
        await loadOrgSubcollections(targetOrgId, currentUser.uid, admin);
      } else {
        setActiveOrgId('');
        setEmployees([]);
        setAttendance([]);
        setLeaves([]);
        setPayrolls([]);
        setStudents([]);
        setFees([]);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'organizations');
    } finally {
      setLoadingData(false);
    }
  }

  async function loadOrgSubcollections(orgId: string, uid: string, admin: boolean) {
    if (!orgId) return;
    try {
      const scope = (col: string) =>
        admin
          ? query(collection(db, 'organizations', orgId, col), limit(50))
          : query(collection(db, 'organizations', orgId, col), where('ownerUid', '==', uid), limit(50));

      const [empS, attS, lvS, payS, stuS, feeS] = await Promise.all([
        getDocs(scope('employees')),
        getDocs(scope('attendance')),
        getDocs(scope('leaves')),
        getDocs(scope('payrolls')),
        getDocs(scope('students')),
        getDocs(scope('fees')),
      ]);

      setEmployees(empS.docs.map((d) => d.data() as Employee));
      setAttendance(attS.docs.map((d) => d.data() as AttendanceRecord));
      setLeaves(lvS.docs.map((d) => d.data() as LeaveRequest));
      setPayrolls(payS.docs.map((d) => d.data() as PayrollRun));
      setStudents(stuS.docs.map((d) => d.data() as Student));
      setFees(feeS.docs.map((d) => d.data() as FeePayment));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `organizations/${orgId}`);
    }
  }

  useEffect(() => {
    if (user && activeOrgId) {
      const admin = user.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
      loadOrgSubcollections(activeOrgId, user.uid, admin);
    }
  }, [activeOrgId, user]);

  const activeOrg = useMemo(
    () => organizations.find((o) => o.id === activeOrgId) || organizations[0],
    [organizations, activeOrgId]
  );

  const loginWithGoogle = async () => {
    try {
      await signInWithGoogle();
      notify('success', 'Signed in to Software Solutions Technology Cloud.');
    } catch (error) {
      notify('error', error instanceof Error ? error.message : 'Sign-in cancelled.');
    }
  };

  const logout = async () => {
    await signOutUser();
    notify('success', 'Signed out. Switched back to Interactive Sandbox Mode.');
    navigate('website', 'home');
  };

  const seedCloudDemoData = async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const batch = writeBatch(db);
      const officeOrgId = makeId('org_office');
      const schoolOrgId = makeId('org_school');

      const officeOrg: Organization = {
        ...DEMO_ORGANIZATIONS[0],
        id: officeOrgId,
        ownerUid: user.uid,
        ownerEmail: user.email || DEMO_ORGANIZATIONS[0].ownerEmail,
      };
      const schoolOrg: Organization = {
        ...DEMO_ORGANIZATIONS[1],
        id: schoolOrgId,
        ownerUid: user.uid,
        ownerEmail: user.email || DEMO_ORGANIZATIONS[1].ownerEmail,
      };

      batch.set(doc(db, 'organizations', officeOrgId), {
        ...officeOrg,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'organizations', schoolOrgId), {
        ...schoolOrg,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const dep1Id = makeId('dep');
      const dep2Id = makeId('dep');
      batch.set(doc(db, 'deployments', dep1Id), {
        ...DEMO_DEPLOYMENTS[0],
        id: dep1Id,
        orgId: officeOrgId,
        ownerUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'deployments', dep2Id), {
        ...DEMO_DEPLOYMENTS[1],
        id: dep2Id,
        orgId: schoolOrgId,
        ownerUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      for (const emp of DEMO_EMPLOYEES.slice(0, 3)) {
        const empId = makeId('emp');
        batch.set(doc(db, 'organizations', officeOrgId, 'employees', empId), {
          ...emp,
          id: empId,
          orgId: officeOrgId,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const stu of DEMO_STUDENTS.slice(0, 3)) {
        const stuId = makeId('stu');
        batch.set(doc(db, 'organizations', schoolOrgId, 'students', stuId), {
          ...stu,
          id: stuId,
          orgId: schoolOrgId,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      await loadCloudData(user);
      notify('success', 'Sample Office & School tenant organizations provisioned in Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'organizations/seed');
    } finally {
      setLoadingData(false);
    }
  };

  const createOrganizationAndDeployment: PlatformContextValue['createOrganizationAndDeployment'] = async (
    input
  ) => {
    const orgId = makeId('org');
    const depId = makeId('dep');
    const slug = input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 18) || 'tenant';
    const trialEnd = new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);

    const newOrg: Organization = {
      id: orgId,
      name: input.name.trim(),
      orgCode: `SST-${input.type === 'office' ? 'OFF' : 'EDU'}-${Math.floor(100 + Math.random() * 899)}`,
      type: input.type,
      subdomain: `${slug}.softwaresolutiontechnology.com`,
      customDomain: input.customDomain?.trim() || '',
      plan: input.plan,
      billingCycle: input.billingCycle,
      status: input.billingCycle === 'trial' ? 'trial' : 'active',
      trialEndsAt: trialEnd,
      employeeLimit: input.employeeLimit,
      studentLimit: input.studentLimit,
      ownerUid: user?.uid || 'demo-owner',
      ownerEmail: input.ownerEmail.trim(),
      pfRate: 12,
      esiRate: 0.75,
      ptAmount: 200,
      tdsRate: 5,
    };

    const newDep: DeploymentRecord = {
      id: depId,
      orgId,
      orgName: newOrg.name,
      orgType: newOrg.type,
      subdomain: newOrg.subdomain,
      hostingProvider: 'Hostinger Cloud Enterprise',
      stage: 'In Progress',
      progress: 35,
      sslStatus: 'Active',
      dbStatus: 'Provisioned',
      biometricStatus: input.biometricRequired ? 'Configured' : 'Not Required',
      whatsappStatus: 'Pending',
      assignedEngineer: 'Rohan Deshmukh',
      version: 'v4.2.0',
      notes: 'Automated tenant onboarding initiated from Software Solutions Technology portal.',
      ownerUid: user?.uid || 'demo-owner',
    };

    if (user) {
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'organizations', orgId), {
          ...newOrg,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'deployments', depId), {
          ...newDep,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `organizations/${orgId}`);
      }
    }

    setOrganizations((prev) => [newOrg, ...prev]);
    setDeployments((prev) => [newDep, ...prev]);
    setActiveOrgId(orgId);
    notify('success', `${newOrg.name} provisioned at ${newOrg.subdomain}.`);
    return orgId;
  };

  const updateOrganization: PlatformContextValue['updateOrganization'] = async (orgId, updates) => {
    const existingOrg = organizations.find((o) => o.id === orgId);
    if (!existingOrg) return;
    const merged: Organization = { ...existingOrg, ...updates };

    if (user) {
      try {
        await updateDoc(doc(db, 'organizations', orgId), {
          ...updates,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `organizations/${orgId}`);
      }
    }

    setOrganizations((prev) => prev.map((o) => (o.id === orgId ? merged : o)));
    notify('success', 'Organization configuration updated.');
  };

  const stageProgressMap: Record<DeploymentStage, number> = {
    'New Request': 10,
    Pending: 20,
    'In Progress': 40,
    Configuration: 55,
    Testing: 75,
    'Ready for Installation': 90,
    Live: 100,
    Maintenance: 100,
    Suspended: 0,
    Failed: 0,
  };

  const updateDeployment: PlatformContextValue['updateDeployment'] = async (depId, updates) => {
    const existingDep = deployments.find((d) => d.id === depId);
    if (!existingDep) return;
    const nextStage = updates.stage || existingDep.stage;
    const nextProgress =
      updates.progress !== undefined ? updates.progress : stageProgressMap[nextStage] ?? existingDep.progress;

    const payload = { ...updates, stage: nextStage, progress: nextProgress };

    if (user) {
      try {
        await updateDoc(doc(db, 'deployments', depId), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `deployments/${depId}`);
      }
    }

    setDeployments((prev) => prev.map((d) => (d.id === depId ? { ...d, ...payload } : d)));
    notify('success', `Deployment ${existingDep.orgName} updated to ${nextStage} (${nextProgress}%).`);
  };

  const addEmployee: PlatformContextValue['addEmployee'] = async (input) => {
    const orgId = activeOrg?.id || 'org_crestline_it';
    const id = makeId('emp');
    const record: Employee = {
      ...input,
      id,
      orgId,
      ownerUid: user?.uid || 'demo-owner',
    };

    if (user && activeOrg) {
      try {
        await setDoc(doc(db, 'organizations', orgId, 'employees', id), {
          ...record,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `organizations/${orgId}/employees/${id}`);
      }
    }
    setEmployees((prev) => [record, ...prev]);
    notify('success', `Added employee ${record.fullName} (${record.empCode}).`);
  };

  const markAttendance: PlatformContextValue['markAttendance'] = async (input) => {
    const orgId = activeOrg?.id || 'org_crestline_it';
    const id = makeId('att');
    const record: AttendanceRecord = {
      ...input,
      id,
      orgId,
      ownerUid: user?.uid || 'demo-owner',
    };

    if (user && activeOrg) {
      try {
        await setDoc(doc(db, 'organizations', orgId, 'attendance', id), {
          ...record,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `organizations/${orgId}/attendance/${id}`);
      }
    }
    setAttendance((prev) => [record, ...prev]);
    notify('success', `Attendance logged for ${record.personName} via ${record.method}.`);
  };

  const applyLeave: PlatformContextValue['applyLeave'] = async (input) => {
    const orgId = activeOrg?.id || 'org_crestline_it';
    const id = makeId('lv');
    const record: LeaveRequest = {
      ...input,
      id,
      orgId,
      ownerUid: user?.uid || 'demo-owner',
      status: 'Pending',
      reviewerNote: '',
    };

    if (user && activeOrg) {
      try {
        await setDoc(doc(db, 'organizations', orgId, 'leaves', id), {
          ...record,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `organizations/${orgId}/leaves/${id}`);
      }
    }
    setLeaves((prev) => [record, ...prev]);
    notify('success', `Leave request submitted for ${record.employeeName}.`);
  };

  const reviewLeave: PlatformContextValue['reviewLeave'] = async (leaveId, status, reviewerNote) => {
    const orgId = activeOrg?.id || 'org_crestline_it';
    if (user && activeOrg) {
      try {
        await updateDoc(doc(db, 'organizations', orgId, 'leaves', leaveId), {
          status,
          reviewerNote,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `organizations/${orgId}/leaves/${leaveId}`);
      }
    }
    setLeaves((prev) => prev.map((l) => (l.id === leaveId ? { ...l, status, reviewerNote } : l)));
    notify('success', `Leave request ${status.toLowerCase()}.`);
  };

  const runMonthlyPayroll: PlatformContextValue['runMonthlyPayroll'] = async (month) => {
    const org = activeOrg;
    const orgId = org?.id || 'org_crestline_it';
    const pfRate = org?.pfRate ?? 12;
    const esiRate = org?.esiRate ?? 0.75;
    const ptAmount = org?.ptAmount ?? 200;
    const tdsRate = org?.tdsRate ?? 5;

    const orgEmps = employees.filter((e) => !activeOrg || e.orgId === activeOrg.id || !user);
    if (orgEmps.length === 0) {
      notify('error', 'Add at least one active employee before running payroll.');
      return;
    }

    const generated: PayrollRun[] = orgEmps.map((emp) => {
      const grossPay = emp.basicSalary + emp.hra + emp.allowances;
      const pfDeduction = Math.round((emp.basicSalary * pfRate) / 100);
      const esiDeduction = grossPay <= 21000 ? Math.round((grossPay * esiRate) / 100) : 0;
      const ptDeduction = ptAmount;
      const tdsDeduction = Math.round((grossPay * tdsRate) / 100);
      const netPay = Math.max(0, grossPay - pfDeduction - esiDeduction - ptDeduction - tdsDeduction);
      return {
        id: makeId('pay'),
        orgId,
        ownerUid: user?.uid || 'demo-owner',
        employeeId: emp.id,
        employeeName: emp.fullName,
        month,
        grossPay,
        pfDeduction,
        esiDeduction,
        ptDeduction,
        tdsDeduction,
        netPay,
        status: 'Processed',
      };
    });

    if (user && activeOrg) {
      try {
        const batch = writeBatch(db);
        for (const run of generated) {
          batch.set(doc(db, 'organizations', orgId, 'payrolls', run.id), {
            ...run,
            createdAt: serverTimestamp(),
          });
        }
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `organizations/${orgId}/payrolls`);
      }
    }

    setPayrolls((prev) => [...generated, ...prev]);
    notify('success', `Processed ${month} payroll for ${generated.length} employees.`);
  };

  const addStudent: PlatformContextValue['addStudent'] = async (input) => {
    const orgId = activeOrg?.id || 'org_vidya_bharati';
    const id = makeId('stu');
    const record: Student = {
      ...input,
      id,
      orgId,
      ownerUid: user?.uid || 'demo-owner',
    };

    if (user && activeOrg) {
      try {
        await setDoc(doc(db, 'organizations', orgId, 'students', id), {
          ...record,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `organizations/${orgId}/students/${id}`);
      }
    }
    setStudents((prev) => [record, ...prev]);
    notify('success', `Admitted student ${record.fullName} (${record.admissionNo}).`);
  };

  const updateStudentAttendance: PlatformContextValue['updateStudentAttendance'] = async (
    studentId,
    attendanceToday
  ) => {
    const orgId = activeOrg?.id || 'org_vidya_bharati';
    if (user && activeOrg) {
      try {
        await updateDoc(doc(db, 'organizations', orgId, 'students', studentId), {
          attendanceToday,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `organizations/${orgId}/students/${studentId}`);
      }
    }
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, attendanceToday } : s))
    );
    if (attendanceToday === 'Absent') {
      const stu = students.find((s) => s.id === studentId);
      notify(
        'success',
        `Marked Absent · WhatsApp/SMS alert queued for ${stu?.parentName || 'parent'}.`
      );
    } else {
      notify('success', `Updated attendance to ${attendanceToday}.`);
    }
  };

  const recordFeePayment: PlatformContextValue['recordFeePayment'] = async (input) => {
    const orgId = activeOrg?.id || 'org_vidya_bharati';
    const id = makeId('fee');
    const record: FeePayment = {
      ...input,
      id,
      orgId,
      ownerUid: user?.uid || 'demo-owner',
    };

    if (user && activeOrg) {
      try {
        await setDoc(doc(db, 'organizations', orgId, 'fees', id), {
          ...record,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `organizations/${orgId}/fees/${id}`);
      }
    }
    setFees((prev) => [record, ...prev]);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === record.studentId
          ? { ...s, feeDue: Math.max(0, s.feeDue - record.amount) }
          : s
      )
    );
    notify('success', `Fee receipt ${record.receiptNo} recorded via ${record.paymentMode}.`);
  };

  const createSupportTicket: PlatformContextValue['createSupportTicket'] = async (input) => {
    const id = makeId('tkt');
    const record: SupportTicket = {
      ...input,
      id,
      ownerUid: user?.uid || 'demo-owner',
      status: 'Open',
      assignedTo: 'Rohan Deshmukh',
    };

    if (user) {
      try {
        await setDoc(doc(db, 'tickets', id), {
          ...record,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `tickets/${id}`);
      }
    }
    setTickets((prev) => [record, ...prev]);
    notify('success', `Support ticket ${id} submitted to engineering desk.`);
  };

  const updateSupportTicket: PlatformContextValue['updateSupportTicket'] = async (
    ticketId,
    updates
  ) => {
    if (user) {
      try {
        await updateDoc(doc(db, 'tickets', ticketId), {
          ...updates,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `tickets/${ticketId}`);
      }
    }
    setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, ...updates } : t)));
    notify('success', 'Support ticket status updated.');
  };

  const submitLead: PlatformContextValue['submitLead'] = async (input) => {
    const id = makeId('lead');
    if (user) {
      try {
        await setDoc(doc(db, 'leads', id), {
          ...input,
          id,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `leads/${id}`);
      }
    }
    notify('success', 'Request received. Our solutions specialist will reach out within 4 business hours.');
  };

  return (
    <PlatformContext.Provider
      value={{
        user,
        authReady,
        isSuperAdmin,
        isCloudMode,
        loadingData,
        toast,
        clearToast,
        notify,
        portal,
        publicPage,
        navigate,
        loginWithGoogle,
        logout,
        seedCloudDemoData,
        organizations,
        activeOrgId,
        setActiveOrgId,
        activeOrg,
        deployments,
        employees,
        attendance,
        leaves,
        payrolls,
        students,
        fees,
        tickets,
        createOrganizationAndDeployment,
        updateOrganization,
        updateDeployment,
        addEmployee,
        markAttendance,
        applyLeave,
        reviewLeave,
        runMonthlyPayroll,
        addStudent,
        updateStudentAttendance,
        recordFeePayment,
        createSupportTicket,
        updateSupportTicket,
        submitLead,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
