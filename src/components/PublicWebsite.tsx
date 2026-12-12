import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  Globe,
  GraduationCap,
  Layers,
  Lock,
  Mail,
  Menu,
  MessageCircle,
  MapPin,
  Phone,
  Server,
  ShieldCheck,
  Smartphone,
  Users,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { PRICING_TIERS } from '../data/seedData';
import { PUBLIC_DIRECTORY_GROUPS, SUB_PAGE_SPECS } from '../data/publicPagesContent';
import { formatINR } from '../utils/exportUtils';
import { HorizontalBarChart, TrendLineChart } from './AnalyticsCharts';
import { KalkajiOfficeMap } from './KalkajiOfficeMap';
import type { BillingCycle, OrgType, PublicPageSlug, SubscriptionPlan } from '../types/hrms';

function ImageFrame({
  src,
  alt,
  fallbackTitle,
  className = '',
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`bg-gradient-to-br from-slate-900 via-blue-950 to-slate-800 text-white flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <Building2 className="w-8 h-8 text-blue-300 mb-2" />
        <p className="text-sm font-medium">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      referrerPolicy="no-referrer"
      onDragStart={(e) => e.preventDefault()}
      onContextMenu={(e) => e.preventDefault()}
      onError={() => setFailed(true)}
      className={`${className} select-none`}
    />
  );
}

export function PublicWebsite() {
  const {
    user,
    publicPage,
    navigate,
    loginWithGoogle,
    logout,
    createOrganizationAndDeployment,
    submitLead,
    organizations,
    deployments,
  } = usePlatform();

  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
        const key = e.key.toLowerCase();
        if (key === 's' || key === 'u') {
          e.preventDefault();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isCopyAllowedTarget = (target: EventTarget | null) => {
    const el = target as HTMLElement | null;
    if (!el) return false;
    return Boolean(
      el.closest('input, textarea, select, a[href^="mailto:"], .allow-copy')
    );
  };

  const goPage = (slug: PublicPageSlug) => {
    setSolutionsOpen(false);
    setMobileMenuOpen(false);
    navigate('website', slug);
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-slate-50 text-slate-900 protected-content"
      onContextMenu={(e) => {
        if (!isCopyAllowedTarget(e.target)) {
          e.preventDefault();
        }
      }}
      onCopy={(e) => {
        if (!isCopyAllowedTarget(e.target)) {
          e.preventDefault();
        }
      }}
    >
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 red-bold-zone">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => goPage('home')}
            className="text-left text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Software Solutions Technology
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
            <div className="relative">
              <button
                type="button"
                onClick={() => setSolutionsOpen((v) => !v)}
                className="inline-flex items-center gap-1 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Solutions</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {solutionsOpen && (
                <div className="absolute left-0 top-10 w-[560px] bg-white border border-slate-200 rounded-xl shadow-lg p-6 grid grid-cols-2 gap-6 z-50">
                  <div>
                    <p className="text-xs font-semibold text-slate-400 mb-3">Corporate Office HRMS</p>
                    <div className="space-y-2">
                      {(
                        [
                          ['office-hrms', 'Office HRMS Overview'],
                          ['employee-attendance', 'Employee Attendance'],
                          ['biometric-attendance', 'Biometric Integration'],
                          ['payroll-management', 'Payroll Management'],
                          ['leave-management', 'Leave Management'],
                          ['ess-portal', 'Employee Self-Service'],
                        ] as [PublicPageSlug, string][]
                      ).map(([slug, label]) => (
                        <button
                          key={slug}
                          type="button"
                          onClick={() => goPage(slug)}
                          className="block w-full text-left text-sm text-slate-700 hover:text-blue-700 py-0.5 cursor-pointer"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 mb-3">School & Platform</p>
                    <div className="space-y-2">
                      {(
                        [
                          ['school-management', 'School Management System'],
                          ['student-attendance', 'School Student Attendance'],
                          ['fee-management', 'School Fee Management'],
                          ['hrms-software', 'HRMS SaaS Architecture'],
                          ['about', 'About Software Solutions'],
                          ['testimonials', 'Customer Case Studies'],
                        ] as [PublicPageSlug, string][]
                      ).map(([slug, label]) => (
                        <button
                          key={slug}
                          type="button"
                          onClick={() => goPage(slug)}
                          className="block w-full text-left text-sm text-slate-700 hover:text-blue-700 py-0.5 cursor-pointer"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => goPage('features')}
              className={`hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                publicPage === 'features' ? 'text-blue-700 font-semibold' : ''
              }`}
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => goPage('pricing')}
              className={`hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                publicPage === 'pricing' ? 'text-blue-700 font-semibold' : ''
              }`}
            >
              Pricing
            </button>
            <button
              type="button"
              onClick={() => goPage('product-demo')}
              className={`hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                publicPage === 'product-demo' ? 'text-blue-700 font-semibold' : ''
              }`}
            >
              Live Demo
            </button>
            <button
              type="button"
              onClick={() => goPage('contact')}
              className={`hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                publicPage === 'contact' ? 'text-blue-700 font-semibold' : ''
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => goPage('login')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{user ? 'Open Dashboards' : 'Client Portal'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-sm">
              {(
                [
                  ['home', 'Home'],
                  ['office-hrms', 'Office HRMS'],
                  ['school-management', 'School System'],
                  ['features', 'Features'],
                  ['pricing', 'Pricing'],
                  ['free-trial', '90-Day Trial'],
                  ['product-demo', 'Live Demo'],
                  ['contact', 'Contact'],
                ] as [PublicPageSlug, string][]
              ).map(([slug, label]) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => goPage(slug)}
                  className="text-left py-2 px-3 rounded-lg bg-slate-50 text-slate-800 font-medium"
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => goPage('login')}
              className="w-full py-2.5 px-4 bg-blue-700 text-white text-sm font-semibold rounded-lg"
            >
              {user ? 'Open Dashboards' : 'Client Portal & Login'}
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {publicPage === 'home' && <HomeLandingView goPage={goPage} />}
        {publicPage === 'pricing' && <PricingPageView goPage={goPage} />}
        {publicPage === 'free-trial' && (
          <TrialOnboardingView
            goPage={goPage}
            onProvision={async (payload) => {
              const id = await createOrganizationAndDeployment(payload);
              if (id) {
                navigate(payload.type === 'office' ? 'office-hrms' : 'school-hrms');
              }
            }}
          />
        )}
        {publicPage === 'product-demo' && <ProductDemoView goPage={goPage} />}
        {publicPage === 'testimonials' && <TestimonialsView goPage={goPage} />}
        {(publicPage === 'contact' || publicPage === 'request-demo') && (
          <ContactAndDemoView
            mode={publicPage}
            onSubmit={submitLead}
          />
        )}
        {publicPage === 'login' && (
          <LoginPortalView
            userEmail={user?.email || null}
            orgCount={organizations.length}
            depCount={deployments.length}
            onGoogleLogin={loginWithGoogle}
            onLogout={logout}
            onGoPortal={(portal) => navigate(portal)}
            goPage={goPage}
          />
        )}
        {(publicPage === 'privacy-policy' || publicPage === 'terms') && (
          <LegalDocumentView slug={publicPage} />
        )}
        {SUB_PAGE_SPECS[publicPage] && (
          <GenericSubPageView spec={SUB_PAGE_SPECS[publicPage]!} goPage={goPage} />
        )}
      </main>

      {/* Clean Quiet Footer */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-10 border-b border-slate-800">
            <div className="lg:col-span-1 space-y-2.5">
              <p className="text-base font-bold text-white uppercase tracking-tight">
                SOFTWARE SOLUTIONS TECHNOLOGY
              </p>
              <p className="text-xs font-mono text-blue-300">
                UDYAM REGISTRATION NUMBER: UDYAM-DL-08-0125659
              </p>
              <p className="text-sm text-slate-400 leading-relaxed">
                Smart HRMS — Multi-tenant Office Workforce, Biometric Payroll, and School Management
                SaaS engineered for India and global enterprises.
              </p>
              <div className="pt-2 space-y-1 text-xs text-slate-400">
                <p className="text-slate-200 font-medium">Enterprise Licensing & RFP Desk</p>
                <p>New Delhi, Mumbai & Bangalore Operations</p>
                <p>Location: Virtual Office — Kalkaji, New Delhi</p>
                <p className="font-mono text-slate-300 pt-1">softwaresolutiontechnology.com</p>
              </div>
            </div>

            {PUBLIC_DIRECTORY_GROUPS.map((grp) => (
              <div key={grp.group}>
                <p className="text-xs font-semibold text-white mb-3">{grp.group}</p>
                <ul className="space-y-2 text-sm">
                  {grp.links.map((item) => (
                    <li key={item.slug}>
                      <button
                        type="button"
                        onClick={() => goPage(item.slug)}
                        className="text-slate-400 hover:text-white transition-colors text-left cursor-pointer"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="py-7 border-b border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div>
              <p className="text-slate-400 font-medium mb-1">Procurement · For Quotations</p>
              <a
                href="mailto:sales@softwaresolutionstechnology.com"
                className="text-white font-mono hover:text-blue-300 transition-colors"
              >
                sales@softwaresolutionstechnology.com
              </a>
            </div>
            <div>
              <p className="text-slate-400 font-medium mb-1">Technical Support</p>
              <a
                href="mailto:technicalsupport@softwaresolutionstechnology.com"
                className="text-white font-mono hover:text-blue-300 transition-colors"
              >
                technicalsupport@softwaresolutionstechnology.com
              </a>
            </div>
            <div>
              <p className="text-slate-400 font-medium mb-1">General Inquiry</p>
              <a
                href="mailto:Rekha@softwaresolutionstechnology.com"
                className="text-white font-mono hover:text-blue-300 transition-colors"
              >
                Rekha@softwaresolutionstechnology.com
              </a>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <p>
              © {new Date().getFullYear()} SOFTWARE SOLUTIONS TECHNOLOGY (UDYAM-DL-08-0125659). All
              Rights Reserved · Protected under Copyright Act, 1957 · Virtual Office, Kalkaji, New
              Delhi.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => goPage('terms')}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                Terms & Conditions
              </button>
              <button
                type="button"
                onClick={() => goPage('contact')}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                Kalkaji Map
              </button>
              <a
                href="https://wa.me/919820000000?text=Hello%20Software%20Solutions%20Technology%2C%20I%20would%20like%20a%20Smart%20HRMS%20demo."
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Sales Desk</span>
              </a>
              <button
                type="button"
                onClick={() => navigate('super-admin')}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                Super Admin Console
              </button>
              <button
                type="button"
                onClick={() => navigate('deployments')}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                Deployment Tracker
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function HomeLandingView({ goPage }: { goPage: (slug: PublicPageSlug) => void }) {
  const { navigate, organizations, deployments, employees, students, submitLead } = usePlatform();
  const [previewTab, setPreviewTab] = useState<'office' | 'school' | 'deployment' | 'mobile'>('office');
  const [openFaq, setOpenFaq] = useState<number>(0);

  const [quickForm, setQuickForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    segment: 'office' as OrgType,
    message: '',
  });
  const [submittedQuick, setSubmittedQuick] = useState(false);

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickForm.name.trim() || !quickForm.email.trim()) return;
    await submitLead({
      name: quickForm.name.trim(),
      email: quickForm.email.trim(),
      phone: quickForm.phone.trim() || '+91 98000 00000',
      company: quickForm.company.trim() || 'Prospective Organization',
      segment: quickForm.segment,
      inquiryType: 'demo',
      message: quickForm.message.trim() || 'Requested product walkthrough from homepage.',
    });
    setSubmittedQuick(true);
  };

  const faqs = [
    {
      q: 'Can we run both Corporate Offices and Schools on one Software Solutions Technology platform?',
      a: 'Yes. Smart HRMS uses a single multi-tenant core where each customer gets an isolated organization workspace configured as either Office HRMS or School Management System under its own subdomain.',
    },
    {
      q: 'How does the 90-day free trial work?',
      a: 'Register your organization from the Free Trial page to instantly provision a dedicated tenant workspace and deployment tracker with realistic sample data or your live team.',
    },
    {
      q: 'Are PF, ESI, Professional Tax, and TDS rules customizable?',
      a: 'Yes. Organization administrators edit PF %, ESI %, PT slabs, and TDS percentages directly inside Payroll Configuration without any hardcoded statutory rates.',
    },
    {
      q: 'How is this hosted on softwaresolutiontechnology.com with Hostinger?',
      a: 'The production bundle builds into a standard dist/ folder with Apache .htaccess SPA routing included, plus a built-in Hostinger Deployment Guide inside the Super Admin Console.',
    },
  ];

  return (
    <div>
      <div className="red-bold-zone">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-blue-700 mb-3">
                Software Solutions Technology · Smart HRMS Platform
              </p>
              <h1
                className="font-bold tracking-tight text-slate-900 text-balance mb-5"
                style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3.45rem)', lineHeight: 1.08 }}
              >
                One Smart Platform to Manage Your Entire Workforce & Educational Institution.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl mb-8">
                Launch white-label Office HRMS, biometric attendance, statutory Indian payroll,
                school student ERP, parent fee portals, and automated customer deployments from one
                multi-tenant SaaS engine.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => goPage('free-trial')}
                  className="px-6 py-3 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start 90-Day Free Trial</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goPage('product-demo')}
                  className="px-5 py-3 text-sm font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Live Dashboards
                </button>
                <a
                  href="https://wa.me/919820000000?text=Hello%20Software%20Solutions%20Technology%2C%20I%20want%20Smart%20HRMS%20pricing."
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-blue-700 px-2 py-2 whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>WhatsApp Sales</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <ImageFrame
                  src="/src/assets/images/hero_workforce_hq_1796724353419.jpg"
                  alt="Software Solutions Technology modern enterprise headquarters"
                  fallbackTitle="Software Solutions Technology Headquarters"
                  className="w-full h-full lg:h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column enterprise strip below hero split */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                {organizations.length}+
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Active SaaS Tenant Templates · Office & School
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">10 Stages</p>
              <p className="text-xs text-slate-600 mt-1">
                Automated Customer Deployment & SSL Pipeline
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">90 Days</p>
              <p className="text-xs text-slate-600 mt-1">
                Guided Free Trial with Sample Data Provisioning
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900">DPDP Act</p>
              <p className="text-xs text-slate-600 mt-1">
                Tenant-Isolated Rules & Configurable Indian Payroll
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Product Suites: Office HRMS & School Management */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold text-blue-700 mb-2">Two Commercial Product Lines</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Built Once, Sold to Corporate Offices and Educational Institutions
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Office HRMS Card */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="h-56 overflow-hidden bg-slate-100 border-b border-slate-200">
              <ImageFrame
                src="/src/assets/images/office_hrms_biometric_1796724352314.jpg"
                alt="Corporate office biometric facial and fingerprint attendance terminal"
                fallbackTitle="Office HRMS & Biometric Sync"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-7 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <span>Office HRMS</span>
                  <span aria-hidden="true">·</span>
                  <span>IT, SMEs, Factories & Enterprises</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">
                  Smart Corporate Workforce & Payroll Suite
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">
                  Manage employee onboarding, shift rosters, biometric & GPS geo-location
                  attendance, leave approvals, configurable PF/ESI/PT/TDS payroll, and Employee
                  Self-Service.
                </p>
                <ul className="space-y-2 text-sm text-slate-700 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>Real-time biometric device, QR & IP-restricted check-ins</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>One-click monthly salary slips & NEFT bank statements</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>Morning, General, Evening, Night & Rotational shift rosters</span>
                  </li>
                </ul>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => navigate('office-hrms')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  Open Office HRMS Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => goPage('office-hrms')}
                  className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  Read Module Specs
                </button>
              </div>
            </div>
          </div>

          {/* School Management Card */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="h-56 overflow-hidden bg-slate-100 border-b border-slate-200">
              <ImageFrame
                src="/src/assets/images/school_campus_management_1796724355092.jpg"
                alt="Modern school and college campus administration building"
                fallbackTitle="School Management HRMS"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-7 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <span>School Management System</span>
                  <span aria-hidden="true">·</span>
                  <span>Schools, Colleges & Institutes</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">
                  Academic ERP, Student Attendance & Fee Collection
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">
                  Run student admissions, class & section roll calls with WhatsApp absence alerts,
                  Razorpay/Cashfree/Stripe fee receipts, report cards, and teacher payroll.
                </p>
                <ul className="space-y-2 text-sm text-slate-700 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>Class-wise student attendance + automated parent SMS/WhatsApp</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>Admission, tuition, transport & exam fee receipt portal</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>Dedicated Parent Portal for homework, results & fee dues</span>
                  </li>
                </ul>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => navigate('school-hrms')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Open School Management Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => goPage('school-management')}
                  className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  Read Module Specs
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Dashboard Preview */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-2">Interactive Platform Preview</p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Switch Across All Four Connected Portals
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  ['office', 'Office HRMS'],
                  ['school', 'School ERP'],
                  ['deployment', 'Deployment Console'],
                  ['mobile', 'Mobile & ESS'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreviewTab(key)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    previewTab === key
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 lg:p-8">
            {previewTab === 'office' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5">
                  <p className="text-xs text-slate-500 mb-1">crestline.softwaresolutiontechnology.com</p>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">
                    Corporate Workforce, Biometric & Payroll Control
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    Currently tracking{' '}
                    <span className="font-mono font-semibold text-slate-900">{employees.length}</span>{' '}
                    sample corporate profiles with live biometric check-ins, leave approvals, and
                    configurable Indian statutory deductions.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('office-hrms')}
                    className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer inline-flex items-center gap-2"
                  >
                    <span>Launch Full Office HRMS</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="lg:col-span-7">
                  <HorizontalBarChart
                    title="Department Attendance Snapshot"
                    subtitle="Present vs Headcount across active corporate teams"
                    primaryLabel="Present Today"
                    secondaryLabel="Total Headcount"
                    items={[
                      { label: 'Engineering', value: 44, secondaryValue: 46 },
                      { label: 'Operations & Shifts', value: 62, secondaryValue: 68 },
                      { label: 'Product & QA', value: 27, secondaryValue: 28 },
                      { label: 'Finance & Payroll', value: 14, secondaryValue: 16 },
                    ]}
                  />
                </div>
              </div>
            )}

            {previewTab === 'school' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5">
                  <p className="text-xs text-slate-500 mb-1">vidyabharati.softwaresolutiontechnology.com</p>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">
                    Student Attendance, Fee Receipts & Parent Portal
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    Manage{' '}
                    <span className="font-mono font-semibold text-slate-900">{students.length}</span>{' '}
                    enrolled student profiles, instant WhatsApp absence notifications, and online fee
                    collection via Razorpay, Cashfree, and Stripe.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('school-hrms')}
                    className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer inline-flex items-center gap-2"
                  >
                    <span>Launch School Management</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="lg:col-span-7">
                  <TrendLineChart
                    title="Monthly Fee Collection Velocity"
                    subtitle="Tuition, Admission & Transport collections (INR Lakhs)"
                    valuePrefix="₹"
                    valueSuffix="L"
                    points={[
                      { label: 'Jul', value: 14.2 },
                      { label: 'Aug', value: 16.8 },
                      { label: 'Sep', value: 15.9 },
                      { label: 'Oct', value: 18.4 },
                      { label: 'Nov', value: 21.6 },
                      { label: 'Dec', value: 23.8 },
                    ]}
                  />
                </div>
              </div>
            )}

            {previewTab === 'deployment' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5">
                  <p className="text-xs text-slate-500 mb-1">Software Solutions Technology HQ</p>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">
                    10-Stage Customer Deployment & Provisioning Console
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    Monitor {deployments.length} active customer rollouts from New Request through
                    Database, SSL Certificate, Biometric Push, WhatsApp API, and Live Go-Live.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('deployments')}
                    className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer inline-flex items-center gap-2"
                  >
                    <span>Open Deployment Console</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                  {deployments.slice(0, 3).map((dep) => (
                    <div key={dep.id} className="pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-slate-900">{dep.orgName}</span>
                        <span className="font-mono tabular-nums text-blue-700 font-semibold">
                          {dep.stage} · {dep.progress}%
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-700 rounded-full"
                          style={{ width: `${dep.progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-1 font-mono">{dep.subdomain}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {previewTab === 'mobile' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6">
                  <p className="text-xs text-slate-500 mb-1">Responsive Mobile Experience</p>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">
                    Employee Self-Service & Parent Portal on Every Smartphone
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    Employees mark geo-fenced attendance, apply for leave, and download salary slips.
                    Parents track daily student attendance, pay school fees online, and download
                    report cards from one responsive interface.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('office-hrms')}
                      className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg cursor-pointer"
                    >
                      Try Employee Self-Service
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('school-hrms')}
                      className="px-4 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-800 rounded-lg cursor-pointer"
                    >
                      Try Parent Portal
                    </button>
                  </div>
                </div>
                <div className="lg:col-span-6 flex justify-center">
                  <div className="w-72 bg-slate-900 rounded-3xl p-3 border border-slate-700 shadow-lg">
                    <div className="bg-white rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-xs font-bold text-slate-900">Smart HRMS Mobile</span>
                        <Smartphone className="w-4 h-4 text-blue-700" />
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <p className="text-xs text-slate-500">Today Shift · General</p>
                        <p className="text-sm font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                          09:12 AM Checked In
                        </p>
                        <p className="text-xs text-emerald-700 mt-1">Geo-Fence Verified · Pune HQ</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                          <p className="text-slate-500">Leave Balance</p>
                          <p className="font-bold font-mono tabular-nums text-slate-900 text-sm">14 Days</p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                          <p className="text-slate-500">Latest Net Pay</p>
                          <p className="font-bold font-mono tabular-nums text-slate-900 text-sm">₹96,140</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Pricing Summary */}
      <PricingSection compact goPage={goPage} />

      {/* Testimonials + Claim Proof */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-blue-700 mb-2">Customer Impact</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Proven Outcomes Across Offices & Schools
            </h2>
          </div>
          <button
            type="button"
            onClick={() => goPage('testimonials')}
            className="text-sm font-semibold text-blue-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>All Case Studies</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              quote:
                'Before Smart HRMS, reconciling biometric attendance across three shifts took four days every month. Now monthly payroll runs in 18 minutes with zero PF/ESI errors.',
              person: 'Vikramaditya Kulkarni',
              role: 'VP Operations, Apex Precision Engineering Works',
              metric: '82% faster payroll closure across 240 factory staff',
            },
            {
              quote:
                'Automated WhatsApp absence alerts and Razorpay online fee receipts cut our school office queue by more than half within the first academic quarter.',
              person: 'Dr. Sunanda Deshpande',
              role: 'Principal, Vidya Bharati International School',
              metric: '96.4% on-time tuition fee recovery in Term 1',
            },
            {
              quote:
                'Software Solutions Technology provisioned our custom subdomain, SSL, and ZKTeco cloud push in 48 hours using their Deployment Tracker.',
              person: 'Nikhil Subramanian',
              role: 'Head of People, Crestline Infotech Systems',
              metric: '48-hour go-live across Pune & Bengaluru branches',
            },
          ].map((item) => (
            <div key={item.person} className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono text-blue-700 font-semibold mb-3">{item.metric}</p>
                <p className="text-sm text-slate-700 leading-relaxed mb-6">"{item.quote}"</p>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <p className="text-sm font-semibold text-slate-900">{item.person}</p>
                <p className="text-xs text-slate-500 mt-0.5">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Schedule Demo / Quick Enquiry + FAQ */}
      <section className="bg-white border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold text-blue-700 mb-2">Schedule a Product Demonstration</p>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">
              Book a Guided Walkthrough for Your Office or School
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Talk directly with our implementation team about multi-branch biometric devices,
              custom subdomain hosting on softwaresolutiontechnology.com, or 90-day trial setup.
            </p>

            {submittedQuick ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6">
                <p className="text-sm font-semibold text-emerald-900 mb-1">
                  Demo Request Confirmed
                </p>
                <p className="text-sm text-emerald-800 mb-4">
                  Thank you, {quickForm.name}. Our engineering team has logged your inquiry for{' '}
                  {quickForm.company || 'your organization'}.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedQuick(false)}
                  className="text-xs font-semibold text-emerald-900 underline cursor-pointer"
                >
                  Submit another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleQuickSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={quickForm.name}
                      onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                      placeholder="Rajesh Sharma"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Work Email</label>
                    <input
                      type="email"
                      required
                      value={quickForm.email}
                      onChange={(e) => setQuickForm({ ...quickForm, email: e.target.value })}
                      placeholder="admin@company.in"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Phone / WhatsApp</label>
                    <input
                      type="tel"
                      value={quickForm.phone}
                      onChange={(e) => setQuickForm({ ...quickForm, phone: e.target.value })}
                      placeholder="+91 98200 00000"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Product Suite</label>
                    <select
                      value={quickForm.segment}
                      onChange={(e) =>
                        setQuickForm({ ...quickForm, segment: e.target.value as OrgType })
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="office">Office HRMS (Corporate / SME)</option>
                      <option value="school">School Management System</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Organization Name</label>
                  <input
                    type="text"
                    value={quickForm.company}
                    onChange={(e) => setQuickForm({ ...quickForm, company: e.target.value })}
                    placeholder="Organization or School Name"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  Request Live Demo
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-6">
            <p className="text-xs font-semibold text-blue-700 mb-2">Frequently Asked Questions</p>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">
              Deployment, Pricing & Compliance Details
            </h2>
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {faqs.map((faq, idx) => (
                <div key={faq.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left text-sm font-semibold text-slate-900 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="text-sm text-slate-600 leading-relaxed mt-2.5">{faq.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      </div>

      {/* Enterprise Registration, Contact Desks & Kalkaji Location Map */}
      <section className="bg-slate-50 border-t border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-1.5">
                Registered Enterprise & Operations Desk
              </p>
              <h2 className="text-2xl font-bold text-slate-900">
                SOFTWARE SOLUTIONS TECHNOLOGY
              </h2>
              <p className="text-xs font-mono text-slate-700 mt-1">
                UDYAM REGISTRATION NUMBER: UDYAM-DL-08-0125659
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-sm">
              <div>
                <p className="text-xs font-semibold text-slate-500">Desk & Operations</p>
                <p className="text-slate-900 font-medium">Enterprise Licensing & RFP Desk</p>
                <p className="text-slate-600 text-xs mt-0.5">
                  New Delhi, Mumbai & Bangalore Operations
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500">Location</p>
                <p className="text-slate-900 font-medium inline-flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>Virtual Office — Kalkaji, New Delhi</span>
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <p className="text-xs font-semibold text-slate-500">Procurement & Support Channels</p>
                <p className="text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">For Quotations: </span>
                  <a
                    href="mailto:sales@softwaresolutionstechnology.com"
                    className="text-blue-700 font-mono hover:underline"
                  >
                    sales@softwaresolutionstechnology.com
                  </a>
                </p>
                <p className="text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">Technical Support: </span>
                  <a
                    href="mailto:technicalsupport@softwaresolutionstechnology.com"
                    className="text-blue-700 font-mono hover:underline"
                  >
                    technicalsupport@softwaresolutionstechnology.com
                  </a>
                </p>
                <p className="text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">General Inquiry: </span>
                  <a
                    href="mailto:Rekha@softwaresolutionstechnology.com"
                    className="text-blue-700 font-mono hover:underline"
                  >
                    Rekha@softwaresolutionstechnology.com
                  </a>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => goPage('terms')}
                className="px-4 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-800 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                Terms & Conditions
              </button>
              <button
                type="button"
                onClick={() => goPage('contact')}
                className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Contact Enterprise Desk
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <p className="text-sm font-bold text-slate-900">Kalkaji, New Delhi Map Location</p>
                <p className="text-xs text-slate-500">
                  SOFTWARE SOLUTIONS TECHNOLOGY · Virtual Office
                </p>
              </div>
              <span className="text-xs font-mono text-slate-600">UDYAM-DL-08-0125659</span>
            </div>
            <KalkajiOfficeMap />
          </div>
        </div>
      </section>
    </div>
  );
}

function PricingSection({
  compact = false,
  goPage,
}: {
  compact?: boolean;
  goPage: (slug: PublicPageSlug) => void;
}) {
  const [segment, setSegment] = useState<'office' | 'school'>('office');
  const [cycle, setCycle] = useState<BillingCycle>('annual');
  const [headcount, setHeadcount] = useState<number>(120);
  const [branches, setBranches] = useState<number>(2);

  const cycleMultiplier: Record<BillingCycle, number> = {
    monthly: 1,
    quarterly: 0.95,
    'half-yearly': 0.9,
    annual: 0.82,
    trial: 0,
  };

  const filteredPlans = PRICING_TIERS.filter((t) => t.segment === segment);
  const estimatedMonthly = useMemo(() => {
    const base = segment === 'office' ? 2499 : 3499;
    const rate = segment === 'office' ? 65 : 15;
    const branchAdd = Math.max(0, branches - 1) * 750;
    return Math.round((base + headcount * rate + branchAdd) * (cycleMultiplier[cycle] || 1));
  }, [segment, headcount, branches, cycle]);

  const gstAmount = Math.round(estimatedMonthly * 0.18);

  return (
    <section className="max-w-7xl mx-auto px-6 py-16 red-bold-zone">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-semibold text-blue-700 mb-2">SaaS Subscription & GST Billing</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Transparent Pricing Scaled to Headcount & Branches
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setSegment('office');
                setHeadcount(120);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                segment === 'office' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Office HRMS Plans
            </button>
            <button
              type="button"
              onClick={() => {
                setSegment('school');
                setHeadcount(650);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                segment === 'school' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              School ERP Plans
            </button>
          </div>

          <select
            value={cycle}
            onChange={(e) => setCycle(e.target.value as BillingCycle)}
            aria-label="Billing cycle"
            className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-800"
          >
            <option value="monthly">Monthly Billing</option>
            <option value="quarterly">Quarterly (5% Off)</option>
            <option value="half-yearly">Half-Yearly (10% Off)</option>
            <option value="annual">Annual (18% Off)</option>
          </select>
        </div>
      </div>

      {/* Interactive Calculator */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 mb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-4">
          <label className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
            <span>{segment === 'office' ? 'Employees' : 'Students'} Count</span>
            <span className="font-mono tabular-nums text-blue-700">{headcount}</span>
          </label>
          <input
            type="range"
            min={25}
            max={segment === 'office' ? 2000 : 5000}
            step={25}
            value={headcount}
            onChange={(e) => setHeadcount(Number(e.target.value))}
            className="w-full accent-blue-700"
          />
        </div>
        <div className="lg:col-span-3">
          <label className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
            <span>Branches / Campuses</span>
            <span className="font-mono tabular-nums text-blue-700">{branches}</span>
          </label>
          <input
            type="range"
            min={1}
            max={20}
            value={branches}
            onChange={(e) => setBranches(Number(e.target.value))}
            className="w-full accent-blue-700"
          />
        </div>
        <div className="lg:col-span-5 flex flex-wrap items-center justify-between gap-4 lg:pl-6 lg:border-l lg:border-slate-200">
          <div>
            <p className="text-xs text-slate-500">Estimated {cycle} plan + 18% GST</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-blue-800 pricing-amount">
              {formatINR(estimatedMonthly)}
              <span className="text-xs font-normal text-slate-500"> / mo + {formatINR(gstAmount)} GST</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => goPage('free-trial')}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            Start 90-Day Trial
          </button>
        </div>
      </div>

      <div className={`grid grid-cols-1 ${filteredPlans.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-6`}>
        {filteredPlans.map((tier) => (
          <div
            key={tier.name}
            className={`bg-white rounded-xl p-7 flex flex-col justify-between border ${
              tier.featured ? 'border-blue-700 ring-1 ring-blue-700' : 'border-slate-200'
            }`}
          >
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <h3 className="text-lg font-bold text-slate-900">{tier.name}</h3>
                {tier.featured && (
                  <span className="text-xs font-semibold text-blue-700">Most Popular</span>
                )}
              </div>
              <p className="text-xs text-slate-600 mb-5">{tier.audience}</p>
              <div className="pb-5 mb-5 border-b border-slate-100">
                <p className="text-3xl font-bold font-mono tabular-nums text-blue-800 pricing-amount">
                  {formatINR(Math.round(tier.monthlyINR * (cycleMultiplier[cycle] || 1)))}
                  <span className="text-xs font-normal text-slate-500"> / base mo</span>
                </p>
                <p className="text-xs font-mono text-slate-500 mt-1">
                  + {formatINR(tier.perUnitINR)} {tier.unitLabel}
                </p>
              </div>
              <p className="text-xs font-medium text-slate-700 mb-4">{tier.limits}</p>
              <ul className="space-y-2.5 text-sm text-slate-700 mb-7">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => goPage('free-trial')}
              className={`w-full py-2.5 px-4 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                tier.featured
                  ? 'bg-blue-700 text-white hover:bg-blue-800'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              Activate 90-Day Trial ({tier.name})
            </button>
          </div>
        ))}
      </div>

      {!compact && (
        <div className="mt-10 bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CreditCard className="w-5 h-5 text-blue-700 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Supports Razorpay, Cashfree & Stripe Automated Billing
              </p>
              <p className="text-xs text-slate-600">
                Instant GST invoices, renewal alerts, and mid-cycle plan upgrades inside Customer Admin.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => goPage('request-demo')}
            className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            Request Custom Enterprise Quote
          </button>
        </div>
      )}
    </section>
  );
}

function PricingPageView({ goPage }: { goPage: (slug: PublicPageSlug) => void }) {
  return <PricingSection goPage={goPage} />;
}

function TrialOnboardingView({
  goPage,
  onProvision,
}: {
  goPage: (slug: PublicPageSlug) => void;
  onProvision: (payload: {
    name: string;
    type: OrgType;
    plan: SubscriptionPlan;
    billingCycle: BillingCycle;
    ownerEmail: string;
    employeeLimit: number;
    studentLimit: number;
    customDomain?: string;
    biometricRequired?: boolean;
  }) => Promise<void>;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [type, setType] = useState<OrgType>('office');
  const [name, setName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [plan, setPlan] = useState<SubscriptionPlan>('Professional');
  const [employeeLimit, setEmployeeLimit] = useState(100);
  const [studentLimit, setStudentLimit] = useState(500);
  const [customDomain, setCustomDomain] = useState('');
  const [biometricRequired, setBiometricRequired] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !ownerEmail.trim()) return;
    setSubmitting(true);
    try {
      await onProvision({
        name: name.trim(),
        type,
        plan,
        billingCycle: 'trial',
        ownerEmail: ownerEmail.trim(),
        employeeLimit,
        studentLimit: type === 'school' ? studentLimit : 0,
        customDomain,
        biometricRequired,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-3xl mx-auto px-6 py-16 red-bold-zone">
      <div className="mb-8">
        <p className="text-xs font-semibold text-blue-700 mb-2">Automated Customer Onboarding</p>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          Activate Your 90-Day Smart HRMS Free Trial
        </h1>
        <p className="text-sm text-slate-600">
          Creates an isolated organization account, subdomain, and deployment pipeline automatically.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-8 space-y-6">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 pb-4 border-b border-slate-100">
          <span className={step >= 1 ? 'text-blue-700 font-semibold' : ''}>01. Product Type</span>
          <span>/</span>
          <span className={step >= 2 ? 'text-blue-700 font-semibold' : ''}>02. Organization Profile</span>
          <span>/</span>
          <span className={step >= 3 ? 'text-blue-700 font-semibold' : ''}>03. Provision Tenant</span>
        </div>

        {step === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  setType('office');
                  setPlan('Professional');
                }}
                className={`p-5 rounded-xl border text-left cursor-pointer transition-colors ${
                  type === 'office'
                    ? 'border-blue-700 bg-blue-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <Building2 className="w-6 h-6 text-blue-700 mb-3" />
                <p className="text-sm font-bold text-slate-900">Corporate Office HRMS</p>
                <p className="text-xs text-slate-600 mt-1">
                  Employees, shifts, biometric attendance, leaves & Indian payroll.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setType('school');
                  setPlan('School Professional');
                }}
                className={`p-5 rounded-xl border text-left cursor-pointer transition-colors ${
                  type === 'school'
                    ? 'border-blue-700 bg-blue-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <GraduationCap className="w-6 h-6 text-blue-700 mb-3" />
                <p className="text-sm font-bold text-slate-900">School Management HRMS</p>
                <p className="text-xs text-slate-600 mt-1">
                  Students, class attendance, parent WhatsApp alerts, fees & teacher HR.
                </p>
              </button>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 text-sm font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Continue to Organization Details
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {type === 'office' ? 'Company / Organization Name' : 'School / Institution Name'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={type === 'office' ? 'Horizon Tech Solutions Pvt Ltd' : 'Modern Public Academy'}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Admin Email</label>
                <input
                  type="email"
                  required
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="admin@organization.in"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Subscription Tier</label>
                <select
                  value={plan}
                  onChange={(e) => setPlan(e.target.value as SubscriptionPlan)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                >
                  {type === 'office' ? (
                    <>
                      <option value="Starter">Starter</option>
                      <option value="Professional">Professional</option>
                      <option value="Enterprise">Enterprise</option>
                    </>
                  ) : (
                    <>
                      <option value="School Basic">School Basic</option>
                      <option value="School Professional">School Professional</option>
                    </>
                  )}
                </select>
              </div>
            </div>
            <div className="flex items-center justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (name.trim() && ownerEmail.trim()) setStep(3);
                }}
                className="px-5 py-2.5 text-sm font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
              >
                Continue to Capacity & Integrations
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Staff / Employee Capacity
                </label>
                <input
                  type="number"
                  min={5}
                  value={employeeLimit}
                  onChange={(e) => setEmployeeLimit(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              {type === 'school' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Student Capacity
                  </label>
                  <input
                    type="number"
                    min={20}
                    value={studentLimit}
                    onChange={(e) => setStudentLimit(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Optional Custom Domain (e.g. hrms.yourcompany.com)
              </label>
              <input
                type="text"
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
                placeholder="Leave blank to use *.softwaresolutiontechnology.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <label className="flex items-center gap-2.5 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={biometricRequired}
                onChange={(e) => setBiometricRequired(e.target.checked)}
                className="rounded border-slate-300 accent-blue-700"
              />
              <span>Enable biometric terminal cloud push integration during deployment</span>
            </label>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 text-sm font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Provisioning Tenant...' : 'Activate 90-Day Trial & Launch Dashboard'}
              </button>
            </div>
          </div>
        )}
      </form>

      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={() => goPage('login')}
          className="text-xs font-medium text-slate-600 hover:text-blue-700 cursor-pointer"
        >
          Already registered? Sign in with Google to access your cloud tenant.
        </button>
      </div>
    </section>
  );
}

function ProductDemoView({ goPage }: { goPage: (slug: PublicPageSlug) => void }) {
  const { navigate } = usePlatform();

  return (
    <section className="max-w-7xl mx-auto px-6 py-16 red-bold-zone">
      <div className="max-w-3xl mb-12">
        <p className="text-xs font-semibold text-blue-700 mb-2">Interactive Sandbox Tour</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
          Experience Every Smart HRMS Dashboard Live
        </h1>
        <p className="text-base text-slate-600">
          Select any of the four connected SaaS interfaces below to test employee registration,
          payroll rules, student fee collection, and the 10-stage customer deployment pipeline.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          {
            title: 'Super Admin Console',
            desc: 'Central SaaS owner view: customer organizations, MRR/ARR analytics, subscriptions, support tickets, and Hostinger deployment guide.',
            portal: 'super-admin' as const,
            icon: ShieldCheck,
          },
          {
            title: 'Deployment Management Console',
            desc: 'Track every customer installation from New Request through DB, SSL, Biometric, WhatsApp setup, and Live sign-off.',
            portal: 'deployments' as const,
            icon: Server,
          },
          {
            title: 'Office HRMS Dashboard',
            desc: 'Manage employees, daily biometric/geo check-ins, shift rosters, leave approvals, configurable payroll, and Employee Self-Service.',
            portal: 'office-hrms' as const,
            icon: Users,
          },
          {
            title: 'School Management HRMS',
            desc: 'Manage students, class attendance with parent WhatsApp alerts, Razorpay/Cashfree fee receipts, exams, and Parent Portal.',
            portal: 'school-hrms' as const,
            icon: GraduationCap,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between">
              <div>
                <Icon className="w-7 h-7 text-blue-700 mb-4" />
                <h2 className="text-xl font-bold text-slate-900 mb-2">{card.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">{card.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate(card.portal)}
                className="px-4 py-2.5 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 inline-flex items-center gap-2 self-start cursor-pointer"
              >
                <span>Open {card.title}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-10 bg-slate-900 text-white rounded-xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold mb-1">Want a Dedicated Organization Environment?</h3>
          <p className="text-sm text-slate-300">
            Start a 90-day trial and auto-provision your subdomain immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={() => goPage('free-trial')}
          className="px-5 py-2.5 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-500 cursor-pointer whitespace-nowrap shrink-0"
        >
          Provision 90-Day Trial
        </button>
      </div>
    </section>
  );
}

function TestimonialsView({ goPage }: { goPage: (slug: PublicPageSlug) => void }) {
  const stories = [
    {
      org: 'Crestline Infotech Systems Pvt Ltd',
      type: 'Corporate IT · 420 Employees',
      person: 'Nikhil Subramanian, Head of People',
      result: 'Cut monthly payroll prep from 3 days to 25 minutes across Pune & Bengaluru.',
    },
    {
      org: 'Vidya Bharati International School',
      type: 'K-12 Institution · 1,800 Students',
      person: 'Dr. Sunanda Deshpande, Principal',
      result: '96.4% timely tuition collection with automated parent WhatsApp reminders.',
    },
    {
      org: 'Apex Precision Engineering Works',
      type: 'Manufacturing · 3 Shifts',
      person: 'Vikramaditya Kulkarni, VP Operations',
      result: 'Zero biometric punch discrepancies across 240 floor operators.',
    },
    {
      org: "St. Xavier's Modern Academy",
      type: 'Educational Trust · 750 Students',
      person: 'Fr. Thomas Mathew, Administrator',
      result: 'Eliminated paper attendance registers and unified teacher payroll.',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-6 py-16 red-bold-zone">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold text-blue-700 mb-2">Verified Customer Outcomes</p>
        <h1 className="text-3xl font-bold text-slate-900 mb-3">
          How Offices & Schools Scale with Software Solutions Technology
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        {stories.map((s) => (
          <div key={s.org} className="bg-white border border-slate-200 rounded-xl p-7">
            <p className="text-xs text-slate-500 mb-2">
              {s.org} · {s.type}
            </p>
            <p className="text-base font-semibold text-slate-900 mb-3">{s.result}</p>
            <p className="text-xs text-slate-600">{s.person}</p>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => goPage('request-demo')}
        className="px-5 py-2.5 text-sm font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
      >
        Schedule Your Organization Demo
      </button>
    </section>
  );
}

function ContactAndDemoView({
  mode,
  onSubmit,
}: {
  mode: 'contact' | 'request-demo';
  onSubmit: (input: {
    name: string;
    email: string;
    phone: string;
    company: string;
    segment: OrgType;
    inquiryType: 'demo' | 'contact' | 'trial';
    message: string;
  }) => Promise<void>;
}) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    segment: 'office' as OrgType,
    message: '',
  });
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    await onSubmit({
      ...form,
      inquiryType: mode === 'request-demo' ? 'demo' : 'contact',
    });
    setDone(true);
  };

  return (
    <section className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
      <div className="lg:col-span-5 space-y-6">
        <div className="red-bold-zone space-y-4">
          <p className="text-xs font-semibold text-blue-700">
            {mode === 'request-demo' ? 'Schedule Product Demonstration' : 'Contact Software Solutions Technology'}
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            {mode === 'request-demo'
              ? 'Book a Live Smart HRMS Architecture Walkthrough'
              : 'Speak with Our SaaS & Deployment Engineering Team'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Whether you are onboarding a 50-person corporate office, a multi-shift manufacturing plant,
            or a 3,000-student campus on softwaresolutiontechnology.com, our team configures your
            tenant end-to-end.
          </p>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-200 text-sm text-slate-700">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5">
            <p className="text-xs font-bold text-slate-900">
              NAME OF ENTERPRISE: SOFTWARE SOLUTIONS TECHNOLOGY
            </p>
            <p className="text-xs font-mono text-blue-700">
              UDYAM REGISTRATION NUMBER: UDYAM-DL-08-0125659
            </p>
            <p className="text-xs text-slate-700">
              Enterprise Licensing & RFP Desk · New Delhi, Mumbai & Bangalore Operations
            </p>
            <p className="text-xs text-slate-700 inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" />
              <span>Location: Virtual Office — Kalkaji, New Delhi</span>
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-slate-900">Procurement · For Quotations</p>
                <a
                  href="mailto:sales@softwaresolutionstechnology.com"
                  className="text-xs font-mono text-blue-700 hover:underline"
                >
                  sales@softwaresolutionstechnology.com
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-slate-900">Technical Support</p>
                <a
                  href="mailto:technicalsupport@softwaresolutionstechnology.com"
                  className="text-xs font-mono text-blue-700 hover:underline"
                >
                  technicalsupport@softwaresolutionstechnology.com
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-slate-900">General Inquiry</p>
                <a
                  href="mailto:Rekha@softwaresolutionstechnology.com"
                  className="text-xs font-mono text-blue-700 hover:underline"
                >
                  Rekha@softwaresolutionstechnology.com
                </a>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Globe className="w-4 h-4 text-blue-700 shrink-0" />
              <span className="text-xs font-mono">softwaresolutiontechnology.com</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-blue-700 shrink-0" />
              <span className="text-xs">+91 98200 00000 (India & International Desk)</span>
            </div>
          </div>

          <a
            href="https://wa.me/919820000000?text=Hello%20Software%20Solutions%20Technology%2C%20I%20would%20like%20to%20discuss%20Smart%20HRMS."
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:bg-emerald-800"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat on WhatsApp Now</span>
          </a>

          <div className="pt-4 border-t border-slate-200">
            <p className="text-xs font-semibold text-slate-900 mb-2">
              Kalkaji, New Delhi Office Location
            </p>
            <KalkajiOfficeMap />
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-8 red-bold-zone">
        {done ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-lg font-bold text-slate-900">Inquiry Saved Successfully</p>
            <p className="text-sm text-slate-600">
              Thank you, {form.name}. Our solutions architect will contact you on {form.email}.
            </p>
            <button
              type="button"
              onClick={() => setDone(false)}
              className="px-4 py-2 text-xs font-semibold bg-blue-700 text-white rounded-lg cursor-pointer"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Organization Type</label>
                <select
                  value={form.segment}
                  onChange={(e) => setForm({ ...form, segment: e.target.value as OrgType })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                >
                  <option value="office">Corporate / Office / Factory</option>
                  <option value="school">School / College / Institute</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Organization Name</label>
              <input
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Requirements</label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us about employee/student count, biometric terminals, or custom domain needs..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 text-sm font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 cursor-pointer"
            >
              {mode === 'request-demo' ? 'Confirm Demo Slot' : 'Send Enquiry'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

function LoginPortalView({
  userEmail,
  orgCount,
  depCount,
  onGoogleLogin,
  onLogout,
  onGoPortal,
  goPage,
}: {
  userEmail: string | null;
  orgCount: number;
  depCount: number;
  onGoogleLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  onGoPortal: (portal: 'super-admin' | 'deployments' | 'office-hrms' | 'school-hrms') => void;
  goPage: (slug: PublicPageSlug) => void;
}) {
  return (
    <section className="max-w-4xl mx-auto px-6 py-16 red-bold-zone">
      <div className="bg-white border border-slate-200 rounded-xl p-8 lg:p-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-blue-700 mb-1">
              Smart HRMS Multi-Tenant Access
            </p>
            <h1 className="text-2xl font-bold text-slate-900">
              {userEmail ? 'Connected to Cloud Workspace' : 'Sign In or Explore Sandbox Portals'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {userEmail
                ? `Signed in as ${userEmail} · ${orgCount} organizations · ${depCount} deployments`
                : 'Authenticate with Google to persist multi-tenant data in Firebase Firestore, or launch any portal immediately in Interactive Sandbox Mode.'}
            </p>
          </div>
          {userEmail ? (
            <button
              type="button"
              onClick={onLogout}
              className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoogleLogin}
              className="px-5 py-2.5 text-sm font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Lock className="w-4 h-4" />
              <span>Sign In with Google</span>
            </button>
          )}
        </div>

        <div className="pt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              portal: 'super-admin' as const,
              title: 'Super Admin Dashboard',
              desc: 'Customers, subscriptions, MRR/ARR revenue, support tickets & Hostinger setup.',
            },
            {
              portal: 'deployments' as const,
              title: 'Deployment Management Console',
              desc: '10-stage provisioning pipeline, SSL/DB/biometric checklists & completion reports.',
            },
            {
              portal: 'office-hrms' as const,
              title: 'Office HRMS & Employee ESS',
              desc: 'Employees, biometric attendance, shifts, leaves, configurable Indian payroll.',
            },
            {
              portal: 'school-hrms' as const,
              title: 'School Management & Parent Portal',
              desc: 'Students, class attendance, fee receipts, academic exams & Parent Portal.',
            },
          ].map((item) => (
            <button
              key={item.portal}
              type="button"
              onClick={() => onGoPortal(item.portal)}
              className="p-5 rounded-xl border border-slate-200 hover:border-blue-700 hover:bg-blue-50/30 text-left transition-colors cursor-pointer"
            >
              <p className="text-sm font-bold text-slate-900 mb-1 flex items-center justify-between">
                <span>{item.title}</span>
                <ArrowRight className="w-4 h-4 text-blue-700" />
              </p>
              <p className="text-xs text-slate-600">{item.desc}</p>
            </button>
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>New customer organization?</span>
          <button
            type="button"
            onClick={() => goPage('free-trial')}
            className="font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            Start 90-Day Automated Trial
          </button>
        </div>
      </div>
    </section>
  );
}

function LegalDocumentView({ slug }: { slug: 'privacy-policy' | 'terms' }) {
  const isPrivacy = slug === 'privacy-policy';
  return (
    <section className="max-w-4xl mx-auto px-6 py-16 red-bold-zone">
      <div className="bg-white border border-slate-200 rounded-xl p-8 lg:p-10 space-y-6">
        <div className="border-b border-slate-200 pb-5">
          <p className="text-xs font-semibold text-blue-700 mb-1">
            Legal & Compliance · SOFTWARE SOLUTIONS TECHNOLOGY
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            {isPrivacy
              ? 'Privacy Policy & DPDP Act Data Protection'
              : 'Terms & Conditions of SaaS Service'}
          </h1>
          <p className="text-xs font-mono text-slate-600 mt-2">
            NAME OF ENTERPRISE: SOFTWARE SOLUTIONS TECHNOLOGY · UDYAM REGISTRATION NUMBER:
            UDYAM-DL-08-0125659
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Location: Virtual Office, Kalkaji, New Delhi · Operations: New Delhi, Mumbai &
            Bangalore · Enterprise Licensing & RFP Desk
          </p>
        </div>

        {isPrivacy ? (
          <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
            <p>
              <strong>SOFTWARE SOLUTIONS TECHNOLOGY</strong> (UDYAM Registration No.:{' '}
              <span className="font-mono">UDYAM-DL-08-0125659</span>) processes organizational
              employee, student, biometric attendance, and payroll records strictly as a Data
              Processor on behalf of each subscribing tenant organization in alignment with India’s
              Digital Personal Data Protection (DPDP) Act.
            </p>
            <p>
              <strong>1. Tenant Data Isolation & Retention:</strong> Each customer organization
              operates in an isolated tenant partition protected by verified authentication and
              strict ownership security rules. Customer administrators may export records in CSV or
              printable formats at any time.
            </p>
            <p>
              <strong>2. Security & Encryption:</strong> All dashboard and portal traffic uses
              HTTPS transport encryption, verified authentication tokens, and role-scoped access
              controls.
            </p>
            <p>
              <strong>3. Google Maps Platform Integration:</strong> Location map displays on our
              website utilize Google Maps Platform APIs and are subject to the{' '}
              <a
                href="https://maps.google.com/help/terms_maps/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-700 underline"
              >
                Google Maps / Google Earth Additional Terms of Service
              </a>{' '}
              and{' '}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-700 underline"
              >
                Google Privacy Policy
              </a>
              .
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
            <p>
              These Terms & Conditions govern access to and commercial subscription of{' '}
              <strong>Smart HRMS – Workforce & School Management System</strong> operated by{' '}
              <strong>SOFTWARE SOLUTIONS TECHNOLOGY</strong> (UDYAM Registration Number:{' '}
              <span className="font-mono font-semibold">UDYAM-DL-08-0125659</span>), operating out
              of Virtual Office, Kalkaji, New Delhi, with operations across New Delhi, Mumbai &
              Bangalore.
            </p>
            <p>
              <strong>1. Multi-Tenant SaaS License & Subdomains:</strong> Each subscribing corporate
              enterprise or educational institution receives an isolated tenant workspace,
              configurable role-based portals (Office HRMS, Employee Self-Service, School
              Management & Parent Portal), and optional subdomain provisioning on{' '}
              <span className="font-mono">softwaresolutiontechnology.com</span> or a customer-owned
              domain.
            </p>
            <p>
              <strong>2. Procurement, Quotations & Billing Terms:</strong> Official commercial
              proposals, enterprise RFP quotes, and annual/monthly subscription invoices are issued
              exclusively through our Enterprise Licensing & RFP Desk at{' '}
              <a
                href="mailto:sales@softwaresolutionstechnology.com"
                className="text-blue-700 font-mono underline"
              >
                sales@softwaresolutionstechnology.com
              </a>
              . Subscriptions follow agreed active headcount/student limits, applicable GST rules,
              and 90-day trial conversion terms where applicable.
            </p>
            <p>
              <strong>3. Customer Data Ownership & Export Rights:</strong> All organizational records
              (employee master data, attendance logs, statutory PF/ESI/PT/TDS rules, payroll
              registers, student admissions, and fee receipts) remain the exclusive property of the
              subscribing customer. Administrators may export their records in CSV or printable
              formats at any time.
            </p>
            <p>
              <strong>4. Technical Support & SLA:</strong> Production support, biometric terminal
              sync troubleshooting, and onboarding engineering assistance are handled through{' '}
              <a
                href="mailto:technicalsupport@softwaresolutionstechnology.com"
                className="text-blue-700 font-mono underline"
              >
                technicalsupport@softwaresolutionstechnology.com
              </a>{' '}
              according to the tenant’s active subscription tier.
            </p>
            <p>
              <strong>5. Acceptable Use & Security Boundaries:</strong> Customers must maintain
              confidentiality of administrator credentials and use the platform solely for lawful
              HR, payroll, attendance, and educational administration. Automated scraping, reverse
              engineering, or unauthorized cross-tenant access attempts are strictly prohibited.
            </p>
            <p>
              <strong>6. Mapping & Location Services Disclosure:</strong> Interactive office location
              maps embedded on this site integrate Google Maps Platform features and are subject to
              the Google Maps / Google Earth Additional Terms of Service and Google Privacy Policy.
            </p>
            <p>
              <strong>7. Governing Law & Jurisdiction:</strong> These Terms & Conditions are governed
              by the laws of India. Any disputes arising out of or in connection with Smart HRMS
              licensing or services shall be subject to the exclusive jurisdiction of the competent
              courts in New Delhi, India.
            </p>
            <p>
              <strong>8. Copyright, Anti-Cloning & Search Crawler Policy:</strong> All content,
              source code, UI architecture, brand materials, and visual media on this website are
              copyrighted intellectual property of <strong>SOFTWARE SOLUTIONS TECHNOLOGY</strong>{' '}
              (UDYAM-DL-08-0125659). Unauthorized cloning, bulk copying, or commercial mirroring is
              prohibited under the Indian Copyright Act, 1957. Legitimate search engines and social
              preview crawlers (Googlebot, Bingbot, and standard indexing bots) are explicitly
              permitted to crawl and index public pages via{' '}
              <span className="font-mono">/robots.txt</span> and{' '}
              <span className="font-mono">/sitemap.xml</span>.
            </p>
          </div>
        )}

        <div className="pt-5 border-t border-slate-200 bg-slate-50 rounded-lg p-4 text-xs text-slate-700 space-y-1.5">
          <p className="font-semibold text-slate-900">
            Official Legal & Enterprise Contact Desk — SOFTWARE SOLUTIONS TECHNOLOGY
          </p>
          <p>
            Location: Virtual Office, Kalkaji, New Delhi · New Delhi, Mumbai & Bangalore Operations
          </p>
          <p>
            Procurement (For Quotations):{' '}
            <a
              href="mailto:sales@softwaresolutionstechnology.com"
              className="text-blue-700 font-mono hover:underline"
            >
              sales@softwaresolutionstechnology.com
            </a>{' '}
            · Technical Support:{' '}
            <a
              href="mailto:technicalsupport@softwaresolutionstechnology.com"
              className="text-blue-700 font-mono hover:underline"
            >
              technicalsupport@softwaresolutionstechnology.com
            </a>{' '}
            · General Inquiry:{' '}
            <a
              href="mailto:Rekha@softwaresolutionstechnology.com"
              className="text-blue-700 font-mono hover:underline"
            >
              Rekha@softwaresolutionstechnology.com
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

function GenericSubPageView({
  spec,
  goPage,
}: {
  spec: NonNullable<(typeof SUB_PAGE_SPECS)[PublicPageSlug]>;
  goPage: (slug: PublicPageSlug) => void;
}) {
  const { navigate } = usePlatform();

  return (
    <section className="max-w-7xl mx-auto px-6 py-16 red-bold-zone">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mb-14">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-semibold text-blue-700 mb-2">{spec.kicker}</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance mb-4">
            {spec.title}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed mb-7">{spec.summary}</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate(spec.targetPortal)}
              className="px-5 py-2.5 text-sm font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{spec.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => goPage('free-trial')}
              className="px-5 py-2.5 text-sm font-semibold bg-slate-100 text-slate-800 rounded-lg hover:bg-slate-200 cursor-pointer"
            >
              Start 90-Day Trial
            </button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            <ImageFrame
              src={spec.image || '/src/assets/images/deployment_cloud_infra_1796724354040.jpg'}
              alt={spec.title}
              fallbackTitle={spec.title}
              className="w-full h-full lg:h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {spec.highlights.map((h) => (
          <div key={h.heading} className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-slate-900 mb-2">{h.heading}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{h.detail}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-semibold text-blue-700 mb-2">Included Capabilities</p>
          <ul className="space-y-2 text-sm text-slate-700">
            {spec.checklist.map((c) => (
              <li key={c} className="flex items-center gap-2">
                <Check className="w-4 h-4 text-blue-700 shrink-0" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Layers className="w-5 h-5 text-slate-400" />
          <Clock className="w-5 h-5 text-slate-400" />
          <button
            type="button"
            onClick={() => goPage('pricing')}
            className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            View Plans & Pricing
          </button>
        </div>
      </div>
    </section>
  );
}
