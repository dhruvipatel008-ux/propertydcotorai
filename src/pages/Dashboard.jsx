import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, FileText, ScanLine, ShieldCheck, Users, WalletCards } from 'lucide-react';
import AuthPanel from '../components/AuthPanel.jsx';
import { BarChart, ConditionScoreOrb, LineChart, SeverityBar } from '../components/Charts.jsx';
import { InspectionCard, KpiCard } from '../components/Card.jsx';
import { useApp } from '../hooks/AppContext.js';
import seedData from '../data/app-data.json';

function DiagnosticBanner() {
  return (
    <motion.section className="relative overflow-hidden rounded-[2rem] border border-[#DDE8EC] bg-gradient-to-r from-[#F8FBFC] via-[#EAF7F6] to-[#F3F7FA] p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] sm:p-8" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
      <svg className="absolute inset-x-0 top-7 h-28 w-full opacity-20" viewBox="0 0 900 140" preserveAspectRatio="none">
        <motion.path d="M0 80 L90 80 L120 45 L145 105 L178 30 L210 80 L320 80 L350 58 L380 100 L420 80 L520 80 L550 45 L575 104 L610 35 L646 80 L900 80" fill="none" stroke="#14B8A6" strokeWidth="5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
      </svg>
      <div className="relative grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#14B8A6]">Clinical PropTech Command Center</p>
          <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-5xl">Your Property. Our AI. Complete Clarity.</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#496174]">Scan Any Property. Detect Problems. Estimate Repairs. Make Smarter Property Decisions for Dubai real estate portfolios.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/scan" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
              <ScanLine size={18} />
              Scan a New Property
            </Link>
            <Link to="/reports" className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-[#0B1F3A] bg-white px-5 py-3 font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
              <FileText size={18} />
              Generate Report
            </Link>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-[1.5rem] border border-white/60 bg-[#0B1F3A] shadow-[0_24px_70px_rgba(15,23,42,0.16)]">
          <img src={seedData.images.dubaiApartment} alt="Dubai luxury apartment interior" className="h-72 w-full object-cover opacity-85" />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#0B1F3A]/80 via-[#0B1F3A]/20 to-[#14B8A6]/30" />
          <div className="absolute bottom-4 left-4 right-4 grid grid-cols-2 gap-3">
            {['AI visual-condition score', 'AED repair budgeting'].map((item) => (
              <span key={item} className="rounded-2xl border border-white/20 bg-white/15 px-3 py-3 text-xs font-bold text-white backdrop-blur">{item}</span>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}

function TrustRibbon() {
  return (
    <div className="flex flex-wrap gap-2">
      {['Dubai-first visual inspection workflow', 'AED repair budgeting', 'AI visual-condition score', 'RERA valuation disclaimer'].map((item) => (
        <span key={item} className="rounded-full border border-[#DDE8EC] bg-white/80 px-3 py-2 text-xs font-bold text-[#0B1F3A] backdrop-blur">{item}</span>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { currentUser, inspections, properties, adminMetrics, dataLayer, setSelectedInspectionId } = useApp();
  const navigate = useNavigate();
  const selected = inspections[0];
  const userInspections = inspections.slice(0, 4);

  const openInspection = async (inspectionId) => {
    const next = await dataLayer.selectInspection(inspectionId);
    setSelectedInspectionId(next.selectedInspectionId);
    navigate('/inspection');
  };

  if (!currentUser) {
    return (
      <div className="grid min-h-[calc(100vh-4rem)] items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <DiagnosticBanner />
        <AuthPanel />
      </div>
    );
  }

  if (currentUser.isAdmin) {
    return (
      <div className="space-y-6">
        <DiagnosticBanner />
        <TrustRibbon />
        <motion.div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07 } } }}>
          <KpiCard icon={Users} label="Registered users" value={adminMetrics.totalUsers.toLocaleString()} detail="Demo customer base" />
          <KpiCard icon={Building2} label="Properties scanned" value={adminMetrics.totalProperties.toLocaleString()} detail="Portfolio records" tone="teal" />
          <KpiCard icon={FileText} label="Reports generated" value={adminMetrics.totalReports.toLocaleString()} detail="Inspection sheets" tone="amber" />
          <KpiCard icon={WalletCards} label="Monthly revenue" value={`AED ${adminMetrics.monthlyRevenue.toLocaleString()}`} detail="MVP analytics" tone="red" />
        </motion.div>
        <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
          <section className="blueprint-grid rounded-[1.5rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
            <h2 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Revenue analytics</h2>
            <p className="mb-4 mt-1 text-[#64748B]">Monthly growth across users, reports, and subscription revenue.</p>
            <LineChart data={adminMetrics.monthlyGrowth} valueKey="revenue" />
          </section>
          <section className="blueprint-grid rounded-[1.5rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
            <h2 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Most common defects</h2>
            <div className="mt-5"><BarChart data={adminMetrics.defectFrequency} /></div>
          </section>
        </div>
        <section className="rounded-[1.5rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
          <h2 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Most active customers</h2>
          <div className="mt-5 overflow-hidden rounded-2xl border border-[#DDE8EC]">
            {adminMetrics.activeCustomers.map((customer, index) => (
              <motion.div key={customer.name} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.04, duration: 0.22 }} className="grid gap-3 border-b border-[#DDE8EC] bg-white p-4 last:border-b-0 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center">
                <span className="font-bold text-[#102033]">{customer.name}</span>
                <span className="text-sm text-[#64748B]">{customer.reports} reports</span>
                <span className="rounded-full bg-[#EAF7F6] px-3 py-1 text-sm font-bold text-[#0B1F3A]">{customer.plan}</span>
                <span className="font-bold text-[#10B981]">{customer.trend}</span>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DiagnosticBanner />
      <TrustRibbon />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={Building2} label="Saved properties" value={properties.length} detail="Portfolio records" />
        <KpiCard icon={FileText} label="Inspection history" value={inspections.length} detail="Demo reports generated" tone="teal" />
        <KpiCard icon={ShieldCheck} label="Latest condition" value={selected?.conditionScore || 0} detail={selected?.propertyName || 'No inspection'} tone="amber" />
        <KpiCard icon={WalletCards} label="Current plan" value={currentUser.subscription || 'basic'} detail="Billing status" tone="red" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[0.75fr_1.25fr]">
        <section className="rounded-[1.5rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
          <h2 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Condition Score Orb</h2>
          <p className="mb-4 mt-1 text-[#64748B]">Primary health indicator for your latest property inspection.</p>
          <ConditionScoreOrb score={selected?.conditionScore || 0} label={selected?.propertyName || 'No scan yet'} size={190} />
        </section>
        <section className="rounded-[1.5rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
          <h2 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Severity distribution</h2>
          <p className="mb-5 mt-1 text-[#64748B]">Visible defect triage for the active inspection.</p>
          <SeverityBar defects={selected?.defects || []} />
        </section>
      </div>
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Recent inspections</h2>
            <p className="text-[#64748B]">Inspection history and quick report access.</p>
          </div>
          <Link to="/history" className="rounded-2xl border border-[#DDE8EC] bg-white px-4 py-3 font-bold text-[#0B1F3A] transition hover:border-[#14B8A6] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">View history</Link>
        </div>
        {userInspections.map((inspection) => (
          <InspectionCard key={inspection.id} inspection={inspection} onOpen={() => openInspection(inspection.id)} />
        ))}
      </section>
    </div>
  );
}
