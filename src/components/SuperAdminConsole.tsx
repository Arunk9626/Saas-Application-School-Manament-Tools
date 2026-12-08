import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Download,
  Globe,
  LifeBuoy,
  Plus,
  Search,
  Server,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { DashboardShell, type SidebarNavItem } from './DashboardShell';
import { HorizontalBarChart, TrendLineChart } from './AnalyticsCharts';
import { downloadCsv, downloadTextReport, formatINR } from '../utils/exportUtils';
import type {
  BillingCycle,
  DeploymentRecord,
  DeploymentStage,
  OrgStatus,
  OrgType,
  SubscriptionPlan,
} from '../types/hrms';

const DEPLOYMENT_STAGES: DeploymentStage[] = [
  'New Request',
  'Pending',
  'In Progress',
  'Configuration',
  'Testing',
  'Ready for Installation',
  'Live',
  'Maintenance',
  'Suspended',
  'Failed',
];

export function SuperAdminConsole({ initialTab = 'overview' }: { initialTab?: string }) {
  const {
    organizations,
    deployments,
    tickets,
    employees,
    students,
    navigate,
    setActiveOrgId,
    createOrganizationAndDeployment,
    updateOrganization,
    updateDeployment,
    createSupportTicket,
    updateSupportTicket,
  } = usePlatform();

  const [tab, setTab] = useState<string>(initialTab);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('All');
  const [orgTypeFilter, setOrgTypeFilter] = useState<'all' | 'office' | 'school'>('all');
  const [showAddOrgModal, setShowAddOrgModal] = useState(false);
  const [editingDep, setEditingDep] = useState<DeploymentRecord | null>(null);
  const [showAddTicketModal, setShowAddTicketModal] = useState(false);

  const [newOrgForm, setNewOrgForm] = useState({
    name: '',
    type: 'office' as OrgType,
    plan: 'Professional' as SubscriptionPlan,
    billingCycle: 'annual' as BillingCycle,
    ownerEmail: '',
    employeeLimit: 150,
    studentLimit: 0,
    customDomain: '',
    biometricRequired: true,
  });

  const [newTicketForm, setNewTicketForm] = useState({
    orgId: organizations[0]?.id || '',
    subject: '',
    category: 'Technical' as const,
    priority: 'Medium' as const,
    description: '',
  });

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Overview & Revenue', icon: TrendingUp },
    { id: 'customers', label: 'Customer Organizations', icon: Building2 },
    { id: 'deployments', label: 'Deployment Console', icon: Server },
    { id: 'subscriptions', label: 'Subscriptions & Billing', icon: CreditCard },
    { id: 'support', label: 'Support Tickets', icon: LifeBuoy },
    { id: 'hostinger', label: 'Hostinger Go-Live Guide', icon: Globe },
  ];

  const metrics = useMemo(() => {
    const activeSubs = organizations.filter((o) => o.status === 'active').length;
    const trialOrgs = organizations.filter((o) => o.status === 'trial').length;
    const officeOrgs = organizations.filter((o) => o.type === 'office').length;
    const schoolOrgs = organizations.filter((o) => o.type === 'school').length;
    const liveDeps = deployments.filter((d) => d.stage === 'Live').length;
    const openTickets = tickets.filter((t) => t.status === 'Open' || t.status === 'In Progress').length;

    const planMRR: Record<SubscriptionPlan, number> = {
      Starter: 2499,
      Professional: 5999,
      Enterprise: 14999,
      'School Basic': 3499,
      'School Professional': 7999,
    };

    const mrr = organizations.reduce(
      (sum, o) => sum + (o.status === 'active' ? planMRR[o.plan] || 4999 : 0),
      0
    );

    return {
      totalCustomers: organizations.length,
      activeSubs,
      trialOrgs,
      officeOrgs,
      schoolOrgs,
      liveDeps,
      openTickets,
      mrr,
      arr: mrr * 12,
      totalEmployees: Math.max(employees.length, officeOrgs * 145),
      totalStudents: Math.max(students.length, schoolOrgs * 950),
    };
  }, [organizations, deployments, tickets, employees.length, students.length]);

  const filteredOrgs = useMemo(() => {
    return organizations.filter((o) => {
      if (orgTypeFilter !== 'all' && o.type !== orgTypeFilter) return false;
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        o.name.toLowerCase().includes(q) ||
        o.subdomain.toLowerCase().includes(q) ||
        o.orgCode.toLowerCase().includes(q)
      );
    });
  }, [organizations, orgTypeFilter, searchTerm]);

  const filteredDeployments = useMemo(() => {
    return deployments.filter((d) => {
      if (stageFilter !== 'All' && d.stage !== stageFilter) return false;
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        d.orgName.toLowerCase().includes(q) ||
        d.subdomain.toLowerCase().includes(q) ||
        d.assignedEngineer.toLowerCase().includes(q)
      );
    });
  }, [deployments, stageFilter, searchTerm]);

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgForm.name.trim() || !newOrgForm.ownerEmail.trim()) return;
    await createOrganizationAndDeployment(newOrgForm);
    setShowAddOrgModal(false);
    setNewOrgForm({
      name: '',
      type: 'office',
      plan: 'Professional',
      billingCycle: 'annual',
      ownerEmail: '',
      employeeLimit: 150,
      studentLimit: 0,
      customDomain: '',
      biometricRequired: true,
    });
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetOrg = organizations.find((o) => o.id === newTicketForm.orgId) || organizations[0];
    if (!targetOrg || !newTicketForm.subject.trim()) return;
    await createSupportTicket({
      orgId: targetOrg.id,
      orgName: targetOrg.name,
      subject: newTicketForm.subject.trim(),
      category: newTicketForm.category,
      priority: newTicketForm.priority,
      description: newTicketForm.description.trim() || 'Logged from Super Admin console.',
    });
    setShowAddTicketModal(false);
    setNewTicketForm({
      orgId: organizations[0]?.id || '',
      subject: '',
      category: 'Technical',
      priority: 'Medium',
      description: '',
    });
  };

  const exportDeploymentReport = (dep: DeploymentRecord) => {
    downloadTextReport(
      `deployment-report-${dep.id}.txt`,
      `DEPLOYMENT COMPLETION & STATUS REPORT — ${dep.orgName}`,
      [
        `Deployment ID: ${dep.id}`,
        `Organization: ${dep.orgName} (${dep.orgType.toUpperCase()})`,
        `Subdomain: https://${dep.subdomain}`,
        `Hosting: ${dep.hostingProvider}`,
        `Release Version: ${dep.version}`,
        `Stage: ${dep.stage} (${dep.progress}%)`,
        `Database: ${dep.dbStatus}`,
        `SSL Certificate: ${dep.sslStatus}`,
        `Biometric Sync: ${dep.biometricStatus}`,
        `WhatsApp Integration: ${dep.whatsappStatus}`,
        `Assigned Engineer: ${dep.assignedEngineer}`,
        `Engineering Notes: ${dep.notes}`,
      ]
    );
  };

  return (
    <DashboardShell
      portalTitle="Super Admin & SaaS HQ"
      breadcrumb={tab === 'deployments' ? 'Deployment Management Console' : 'Super Admin Console'}
      navItems={navItems}
      activeTab={tab}
      onSelectTab={setTab}
      headerAction={
        <button
          type="button"
          onClick={() => setShowAddOrgModal(true)}
          className="px-3.5 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Organization</span>
        </button>
      }
    >
      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                SaaS Command & Revenue Overview
              </h1>
              <p className="text-sm text-slate-600">
                Central control over all customer organizations, active deployments, and recurring billing.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  'sst-saas-organizations.csv',
                  ['Org Code', 'Name', 'Type', 'Subdomain', 'Plan', 'Status', 'Owner Email'],
                  organizations.map((o) => [
                    o.orgCode,
                    o.name,
                    o.type,
                    o.subdomain,
                    o.plan,
                    o.status,
                    o.ownerEmail,
                  ])
                )
              }
              className="px-3.5 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Customers CSV</span>
            </button>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Customers', value: metrics.totalCustomers, sub: `${metrics.officeOrgs} Office · ${metrics.schoolOrgs} School` },
              { label: 'Monthly Recurring Revenue', value: formatINR(metrics.mrr), sub: `ARR: ${formatINR(metrics.arr)}` },
              { label: 'Active Deployments', value: `${metrics.liveDeps} / ${deployments.length}`, sub: `${metrics.trialOrgs} in 90-day trial` },
              { label: 'Open Support Tickets', value: metrics.openTickets, sub: `${metrics.totalEmployees} staff · ${metrics.totalStudents} students` },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">{kpi.label}</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                  {kpi.value}
                </p>
                <p className="text-xs text-slate-500 mt-1">{kpi.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TrendLineChart
              title="Monthly Recurring Revenue Growth"
              subtitle="Recurring SaaS billing across Office HRMS & School ERP (INR)"
              valuePrefix="₹"
              points={[
                { label: 'Jul', value: 18500 },
                { label: 'Aug', value: 21400 },
                { label: 'Sep', value: 24900 },
                { label: 'Oct', value: 27800 },
                { label: 'Nov', value: 31200 },
                { label: 'Dec', value: Math.max(metrics.mrr, 32996) },
              ]}
            />
            <HorizontalBarChart
              title="Deployment Pipeline Readiness"
              subtitle="Provisioning completion % across customer environments"
              primaryLabel="Completion %"
              items={deployments.slice(0, 5).map((d) => ({
                label: d.orgName,
                value: d.progress,
                unit: '%',
              }))}
            />
          </div>
        </div>
      )}

      {/* Customer Organizations Tab */}
      {tab === 'customers' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900">Customer Organizations</h1>
              <p className="text-xs text-slate-600">
                Tenant-isolated accounts with independent branding, subdomains, and subscription plans.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search organization..."
                  className="pl-8 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <select
                value={orgTypeFilter}
                onChange={(e) => setOrgTypeFilter(e.target.value as 'all' | 'office' | 'school')}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              >
                <option value="all">All Segments</option>
                <option value="office">Office HRMS</option>
                <option value="school">School ERP</option>
              </select>
            </div>
          </div>

          {filteredOrgs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-sm font-semibold text-slate-900 mb-1">No organizations match your filter</p>
              <p className="text-xs text-slate-500 mb-4">Add a new tenant organization to provision its workspace.</p>
              <button
                type="button"
                onClick={() => setShowAddOrgModal(true)}
                className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg cursor-pointer"
              >
                Create Organization
              </button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="py-3 px-4 font-semibold">Organization</th>
                    <th className="py-3 px-4 font-semibold">Subdomain</th>
                    <th className="py-3 px-4 font-semibold">Type</th>
                    <th className="py-3 px-4 font-semibold">Plan</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrgs.map((org) => (
                    <tr key={org.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{org.name}</p>
                        <p className="font-mono text-[11px] text-slate-500">{org.orgCode} · {org.ownerEmail}</p>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">{org.subdomain}</td>
                      <td className="py-3 px-4 capitalize text-slate-700">{org.type}</td>
                      <td className="py-3 px-4 font-medium text-slate-800">{org.plan}</td>
                      <td className="py-3 px-4">
                        <select
                          value={org.status}
                          onChange={(e) =>
                            updateOrganization(org.id, { status: e.target.value as OrgStatus })
                          }
                          aria-label={`Status for ${org.name}`}
                          className="px-2 py-1 text-xs border border-slate-300 rounded bg-white font-medium"
                        >
                          <option value="active">Active</option>
                          <option value="trial">Trial</option>
                          <option value="suspended">Suspended</option>
                          <option value="expired">Expired</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveOrgId(org.id);
                            navigate(org.type === 'office' ? 'office-hrms' : 'school-hrms');
                          }}
                          className="px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded-md cursor-pointer"
                        >
                          Launch Tenant
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Deployment Management Console */}
      {tab === 'deployments' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Deployment Management Console
              </h1>
              <p className="text-xs text-slate-600">
                Track registration, hosting, database, SSL, biometric sync, and customer go-live readiness.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              >
                <option value="All">All 10 Stages</option>
                {DEPLOYMENT_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    'sst-deployments.csv',
                    ['ID', 'Organization', 'Subdomain', 'Stage', 'Progress %', 'SSL', 'DB', 'Biometric', 'Engineer'],
                    deployments.map((d) => [
                      d.id,
                      d.orgName,
                      d.subdomain,
                      d.stage,
                      d.progress,
                      d.sslStatus,
                      d.dbStatus,
                      d.biometricStatus,
                      d.assignedEngineer,
                    ])
                  )
                }
                className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {filteredDeployments.map((dep) => (
              <div key={dep.id} className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-mono">{dep.id}</span>
                      <span>·</span>
                      <span className="capitalize">{dep.orgType} HRMS</span>
                      <span>·</span>
                      <span className="font-mono">{dep.version}</span>
                      <span>·</span>
                      <span>Engineer: {dep.assignedEngineer}</span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900">{dep.orgName}</h2>
                    <p className="text-xs font-mono text-blue-700 mt-0.5">{dep.subdomain}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      value={dep.stage}
                      onChange={(e) =>
                        updateDeployment(dep.id, { stage: e.target.value as DeploymentStage })
                      }
                      aria-label={`Stage for ${dep.orgName}`}
                      className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-slate-50"
                    >
                      {DEPLOYMENT_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setEditingDep(dep)}
                      className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 cursor-pointer"
                    >
                      Edit Checklist
                    </button>
                    <button
                      type="button"
                      onClick={() => exportDeploymentReport(dep)}
                      className="px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                    >
                      Completion Report
                    </button>
                  </div>
                </div>

                {/* Progress Bar & Infrastructure Checklist */}
                <div className="pt-4 space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-700">
                        Hosting: {dep.hostingProvider}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-blue-700">
                        {dep.stage} · {dep.progress}%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          dep.stage === 'Failed' || dep.stage === 'Suspended'
                            ? 'bg-red-600'
                            : 'bg-blue-700'
                        }`}
                        style={{ width: `${dep.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <p className="text-slate-500">Database Config</p>
                      <p className="font-semibold text-slate-900 mt-0.5">{dep.dbStatus}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">SSL Certificate</p>
                      <p className="font-semibold text-slate-900 mt-0.5">{dep.sslStatus}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Biometric Sync</p>
                      <p className="font-semibold text-slate-900 mt-0.5">{dep.biometricStatus}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">WhatsApp Alerts</p>
                      <p className="font-semibold text-slate-900 mt-0.5">{dep.whatsappStatus}</p>
                    </div>
                  </div>

                  {dep.notes && (
                    <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
                      {dep.notes}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subscriptions & Billing */}
      {tab === 'subscriptions' && (
        <div className="space-y-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Subscriptions, Gateways & GST Invoices</h1>
            <p className="text-xs text-slate-600">
              Manage plan tiers, Razorpay / Cashfree / Stripe billing modes, and downloadable GST invoices.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-3 px-4 font-semibold">Organization</th>
                  <th className="py-3 px-4 font-semibold">Plan</th>
                  <th className="py-3 px-4 font-semibold">Billing Cycle</th>
                  <th className="py-3 px-4 font-semibold">Limits</th>
                  <th className="py-3 px-4 font-semibold text-right">GST Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {organizations.map((org) => (
                  <tr key={org.id}>
                    <td className="py-3 px-4 font-semibold text-slate-900">{org.name}</td>
                    <td className="py-3 px-4">
                      <select
                        value={org.plan}
                        onChange={(e) =>
                          updateOrganization(org.id, { plan: e.target.value as SubscriptionPlan })
                        }
                        className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                      >
                        <option value="Starter">Starter</option>
                        <option value="Professional">Professional</option>
                        <option value="Enterprise">Enterprise</option>
                        <option value="School Basic">School Basic</option>
                        <option value="School Professional">School Professional</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 capitalize text-slate-700">{org.billingCycle}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-600">
                      {org.employeeLimit} staff / {org.studentLimit} students
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextReport(
                            `gst-invoice-${org.orgCode}.txt`,
                            `TAX INVOICE (18% GST) — ${org.name}`,
                            [
                              `Organization Code: ${org.orgCode}`,
                              `Plan: ${org.plan} (${org.billingCycle})`,
                              `Subdomain: ${org.subdomain}`,
                              `Payment Gateways Enabled: Razorpay, Cashfree, Stripe`,
                              `Status: ${org.status.toUpperCase()}`,
                            ]
                          )
                        }
                        className="px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded cursor-pointer"
                      >
                        Download Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Support Tickets */}
      {tab === 'support' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900">Customer Support Desk</h1>
              <p className="text-xs text-slate-600">
                Track biometric, payroll, customization, and technical tickets across tenants.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddTicketModal(true)}
              className="px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              Log Support Ticket
            </button>
          </div>

          <div className="space-y-3">
            {tickets.map((tkt) => (
              <div key={tkt.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">
                    <span className="font-mono">{tkt.id}</span> · {tkt.orgName} · {tkt.category} · Priority: {tkt.priority}
                  </p>
                  <p className="text-sm font-bold text-slate-900">{tkt.subject}</p>
                  <p className="text-xs text-slate-600 mt-1">{tkt.description}</p>
                </div>
                <select
                  value={tkt.status}
                  onChange={(e) =>
                    updateSupportTicket(tkt.id, {
                      status: e.target.value as typeof tkt.status,
                    })
                  }
                  className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-slate-50 shrink-0"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hostinger Go-Live Guide */}
      {tab === 'hostinger' && (
        <div className="bg-white border border-slate-200 rounded-xl p-7 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-1">
                Production Deployment Checklist
              </p>
              <h1 className="text-xl font-bold text-slate-900">
                Go Live on Hostinger (softwaresolutiontechnology.com)
              </h1>
            </div>
            <ShieldCheck className="w-6 h-6 text-blue-700 shrink-0" />
          </div>

          <div className="space-y-4 text-sm text-slate-700">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <p className="font-bold text-slate-900 mb-1">
                01. Store Codebase in Your GitHub Repository
              </p>
              <p className="text-xs text-slate-600">
                Create a repository on GitHub (for example <code>smart-hrms-saas</code>), add the
                remote with <code>git remote add origin &lt;your-repo-url&gt;</code>, and run{' '}
                <code>git push -u origin main</code>. A local Git commit and{' '}
                <code>.github/workflows/deploy-hostinger.yml</code> pipeline are pre-configured.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <p className="font-bold text-slate-900 mb-1">
                02. Auto-Deploy from GitHub to Hostinger (`public_html`)
              </p>
              <p className="text-xs text-slate-600">
                In GitHub Repository → Settings → Secrets and variables → Actions, add{' '}
                <code>HOSTINGER_FTP_SERVER</code>, <code>HOSTINGER_FTP_USERNAME</code>,{' '}
                <code>HOSTINGER_FTP_PASSWORD</code>, and optional <code>HOSTINGER_SERVER_DIR</code>{' '}
                (from Hostinger hPanel → FTP Accounts). Every push to <code>main</code> builds{' '}
                <code>dist/</code> and deploys live to <code>softwaresolutiontechnology.com</code>.
                Alternatively, connect the GitHub repo directly inside Hostinger hPanel → Git /
                Web App Deploy with build command <code>npm run build</code> and output directory{' '}
                <code>dist</code>.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <p className="font-bold text-slate-900 mb-1">
                03. Allowlist `softwaresolutiontechnology.com` in Firebase Auth
              </p>
              <p className="text-xs text-slate-600">
                In Firebase Console → Authentication → Settings → Authorized Domains, add{' '}
                <code>softwaresolutiontechnology.com</code> and{' '}
                <code>www.softwaresolutiontechnology.com</code> so Google Sign-In works seamlessly on
                your live domain.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <p className="font-bold text-slate-900 mb-1">
                04. Wildcard Subdomain Provisioning (`*.softwaresolutiontechnology.com`)
              </p>
              <p className="text-xs text-slate-600">
                Point a wildcard DNS CNAME/A record in Hostinger DNS Zone Editor to serve custom
                tenant URLs like <code>company1.softwaresolutiontechnology.com</code> and{' '}
                <code>school1.softwaresolutiontechnology.com</code> from the same application root.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-3.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              Apache SPA fallback rule (<code>public/.htaccess</code>) is already bundled into this
              project.
            </span>
          </div>
        </div>
      )}

      {/* Modal: Add Organization */}
      {showAddOrgModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              Provision New Customer Organization
            </h2>
            <form onSubmit={handleCreateOrg} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Organization Name</label>
                <input
                  type="text"
                  required
                  value={newOrgForm.name}
                  onChange={(e) => setNewOrgForm({ ...newOrgForm, name: e.target.value })}
                  placeholder="Horizon Logistics Pvt Ltd"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Product Segment</label>
                  <select
                    value={newOrgForm.type}
                    onChange={(e) =>
                      setNewOrgForm({
                        ...newOrgForm,
                        type: e.target.value as OrgType,
                        plan: e.target.value === 'school' ? 'School Professional' : 'Professional',
                        studentLimit: e.target.value === 'school' ? 1000 : 0,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    <option value="office">Office HRMS</option>
                    <option value="school">School ERP</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Subscription Plan</label>
                  <select
                    value={newOrgForm.plan}
                    onChange={(e) =>
                      setNewOrgForm({ ...newOrgForm, plan: e.target.value as SubscriptionPlan })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    <option value="Starter">Starter</option>
                    <option value="Professional">Professional</option>
                    <option value="Enterprise">Enterprise</option>
                    <option value="School Basic">School Basic</option>
                    <option value="School Professional">School Professional</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Admin Email</label>
                  <input
                    type="email"
                    required
                    value={newOrgForm.ownerEmail}
                    onChange={(e) => setNewOrgForm({ ...newOrgForm, ownerEmail: e.target.value })}
                    placeholder="admin@client.in"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Billing Cycle</label>
                  <select
                    value={newOrgForm.billingCycle}
                    onChange={(e) =>
                      setNewOrgForm({ ...newOrgForm, billingCycle: e.target.value as BillingCycle })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    <option value="trial">90-Day Free Trial</option>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="annual">Annual</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddOrgModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
                >
                  Create & Start Deployment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Deployment Checklist */}
      {editingDep && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Update Deployment — {editingDep.orgName}
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">SSL Certificate</label>
                <select
                  value={editingDep.sslStatus}
                  onChange={(e) =>
                    setEditingDep({
                      ...editingDep,
                      sslStatus: e.target.value as DeploymentRecord['sslStatus'],
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="Pending">Pending</option>
                  <option value="Active">Active</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Database Status</label>
                <select
                  value={editingDep.dbStatus}
                  onChange={(e) =>
                    setEditingDep({
                      ...editingDep,
                      dbStatus: e.target.value as DeploymentRecord['dbStatus'],
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="Pending">Pending</option>
                  <option value="Provisioned">Provisioned</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Biometric Sync</label>
                <select
                  value={editingDep.biometricStatus}
                  onChange={(e) =>
                    setEditingDep({
                      ...editingDep,
                      biometricStatus: e.target.value as DeploymentRecord['biometricStatus'],
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="Not Required">Not Required</option>
                  <option value="Configured">Configured</option>
                  <option value="Active">Active</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">WhatsApp Alerts</label>
                <select
                  value={editingDep.whatsappStatus}
                  onChange={(e) =>
                    setEditingDep({
                      ...editingDep,
                      whatsappStatus: e.target.value as DeploymentRecord['whatsappStatus'],
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="Pending">Pending</option>
                  <option value="Connected">Connected</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Assigned Engineer</label>
              <input
                type="text"
                value={editingDep.assignedEngineer}
                onChange={(e) =>
                  setEditingDep({ ...editingDep, assignedEngineer: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Deployment Notes</label>
              <textarea
                rows={3}
                value={editingDep.notes}
                onChange={(e) => setEditingDep({ ...editingDep, notes: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingDep(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await updateDeployment(editingDep.id, editingDep);
                  setEditingDep(null);
                }}
                className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Save Deployment State
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create Support Ticket */}
      {showAddTicketModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">New Customer Support Ticket</h2>
            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={newTicketForm.subject}
                  onChange={(e) => setNewTicketForm({ ...newTicketForm, subject: e.target.value })}
                  placeholder="Biometric IP push or payroll formula support"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={newTicketForm.category}
                    onChange={(e) =>
                      setNewTicketForm({
                        ...newTicketForm,
                        category: e.target.value as typeof newTicketForm.category,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    <option value="Technical">Technical</option>
                    <option value="Attendance">Attendance</option>
                    <option value="Payroll">Payroll</option>
                    <option value="Customization">Customization</option>
                    <option value="Integration">Integration</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Priority</label>
                  <select
                    value={newTicketForm.priority}
                    onChange={(e) =>
                      setNewTicketForm({
                        ...newTicketForm,
                        priority: e.target.value as typeof newTicketForm.priority,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Details</label>
                <textarea
                  rows={3}
                  value={newTicketForm.description}
                  onChange={(e) =>
                    setNewTicketForm({ ...newTicketForm, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddTicketModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
