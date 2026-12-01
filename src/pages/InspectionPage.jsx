import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ClipboardList, FileText, Save } from 'lucide-react';
import Drawer from '../components/Drawer.jsx';
import { DefectCard } from '../components/Card.jsx';
import { ConditionScoreOrb, SeverityBar } from '../components/Charts.jsx';
import { useApp } from '../hooks/AppContext.js';

export default function InspectionPage() {
  const { inspections, selectedInspectionId, dataLayer, setInspections } = useApp();
  const [severity, setSeverity] = useState('All');
  const [activeDefect, setActiveDefect] = useState(null);
  const [statusForm, setStatusForm] = useState({ repairStatus: '', repairNote: '', targetDate: '' });

  const inspection = inspections.find((item) => item.id === selectedInspectionId) || inspections[0];
  const defects = useMemo(() => {
    if (!inspection) return [];
    return severity === 'All' ? inspection.defects : inspection.defects.filter((defect) => defect.severity === severity);
  }, [inspection, severity]);

  const openDefect = (defect) => {
    setActiveDefect(defect);
    setStatusForm({ repairStatus: defect.repairStatus, repairNote: defect.repairNote || '', targetDate: defect.targetDate || '' });
  };

  const saveStatus = async () => {
    const next = await dataLayer.updateDefectStatus({
      inspectionId: inspection.id,
      defectId: activeDefect.id,
      repairStatus: statusForm.repairStatus,
      repairNote: statusForm.repairNote,
      targetDate: statusForm.targetDate
    });
    setInspections(next.inspections);
    setActiveDefect(null);
  };

  if (!inspection) {
    return (
      <div className="rounded-[1.5rem] border border-[#DDE8EC] bg-white p-8 text-center">
        <ClipboardList className="mx-auto text-[#14B8A6]" size={42} />
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-[#0B1F3A]">No inspection available</h1>
        <p className="mt-2 text-[#64748B]">Create a scan to see defect detection results.</p>
        <Link to="/scan" className="mt-5 inline-flex rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white">Scan Property</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-6 rounded-[2rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] lg:grid-cols-[auto_1fr_auto]">
        <ConditionScoreOrb score={inspection.conditionScore} label="AI condition score" />
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#14B8A6]">AI Defect Detection Module</p>
          <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight text-[#0B1F3A]">{inspection.propertyName}</h1>
          <p className="mt-2 text-[#64748B]">{inspection.location} · {inspection.propertyType} · {new Date(inspection.createdAt).toLocaleString()}</p>
          <div className="mt-4 flex gap-3 rounded-2xl border border-[#F59E0B]/30 bg-[#FFF7E6] p-4 text-sm font-semibold text-[#92400E]">
            <AlertTriangle size={18} className="shrink-0" />
            Demonstration Mode — simulated AI results for product preview only. Visible defects are separate from suspected underlying issues.
          </div>
        </div>
        <Link to="/reports" className="inline-flex min-h-12 items-center justify-center gap-2 self-center rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
          <FileText size={18} />
          Generate Report
        </Link>
      </section>

      <section className="rounded-[1.5rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <h2 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Defect Severity Heatline</h2>
        <p className="mb-5 mt-1 text-[#64748B]">Triage visible issues by severity and repair priority.</p>
        <SeverityBar defects={inspection.defects} />
      </section>

      <div className="flex flex-wrap gap-2">
        {['All', 'Low', 'Medium', 'High', 'Critical'].map((item) => (
          <button key={item} type="button" onClick={() => setSeverity(item)} className={`min-h-11 rounded-2xl px-4 py-2 font-bold transition focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20 ${severity === item ? 'bg-[#0B1F3A] text-white' : 'border border-[#DDE8EC] bg-white text-[#0B1F3A] hover:border-[#14B8A6]'}`}>{item}</button>
        ))}
      </div>

      <section className="space-y-4">
        {defects.map((defect) => <DefectCard key={defect.id} defect={defect} onClick={() => openDefect(defect)} />)}
      </section>

      <Drawer
        open={!!activeDefect}
        title={activeDefect?.name || 'Defect details'}
        eyebrow="Visible defect detail"
        size="lg"
        onClose={() => setActiveDefect(null)}
        footer={(
          <button type="button" onClick={saveStatus} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
            <Save size={18} />
            Save Status
          </button>
        )}
      >
        {activeDefect && (
          <div className="space-y-5">
            <div className="relative overflow-hidden rounded-[1.5rem]">
              <img src={activeDefect.image} alt={activeDefect.name} className="h-72 w-full object-cover" />
              <div className="absolute left-[38%] top-[32%] h-16 w-24 rounded-full border-2 border-[#DC2626] bg-[#DC2626]/10 shadow-[0_0_0_10px_rgba(220,38,38,0.10)]" />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#F6F9FB] p-4"><p className="text-xs text-[#64748B]">Severity</p><p className="font-bold text-[#0B1F3A]">{activeDefect.severity}</p></div>
              <div className="rounded-2xl bg-[#F6F9FB] p-4"><p className="text-xs text-[#64748B]">Confidence</p><p className="font-bold text-[#0B1F3A]">{activeDefect.confidence}%</p></div>
              <div className="rounded-2xl bg-[#F6F9FB] p-4"><p className="text-xs text-[#64748B]">Location</p><p className="font-bold text-[#0B1F3A]">{activeDefect.location}</p></div>
            </div>
            <Info label="Possible cause" value={activeDefect.possibleCause} />
            <Info label="Suspected underlying issue disclaimer" value={activeDefect.underlyingIssue} />
            <Info label="Recommended next action" value={activeDefect.recommendedAction} />
            <div className="rounded-[1.25rem] border border-[#DDE8EC] p-4">
              <p className="font-heading text-lg font-extrabold text-[#0B1F3A]">Repair estimate</p>
              <p className="mt-2 text-sm text-[#64748B]">{activeDefect.estimate.repairType}</p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-[#0B1F3A]">AED {activeDefect.estimate.minTotal.toLocaleString()} – {activeDefect.estimate.maxTotal.toLocaleString()}</p>
            </div>
            <div className="space-y-4 rounded-[1.25rem] border border-[#DDE8EC] p-4">
              <label className="block">
                <span className="text-sm font-bold text-[#102033]">Repair status</span>
                <select value={statusForm.repairStatus} onChange={(event) => setStatusForm((current) => ({ ...current, repairStatus: event.target.value }))} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] bg-white px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15">
                  {['Unresolved', 'Planned', 'In progress', 'Completed'].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-bold text-[#102033]">Repair note</span>
                <textarea value={statusForm.repairNote} onChange={(event) => setStatusForm((current) => ({ ...current, repairNote: event.target.value }))} className="mt-2 min-h-24 w-full rounded-2xl border border-[#DDE8EC] px-4 py-3 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
              </label>
              <label className="block">
                <span className="text-sm font-bold text-[#102033]">Target completion date</span>
                <input type="date" value={statusForm.targetDate} onChange={(event) => setStatusForm((current) => ({ ...current, targetDate: event.target.value }))} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
              </label>
            </div>
            <Link to="/reports" className="inline-flex min-h-11 w-full items-center justify-center rounded-2xl border border-[#0B1F3A] px-4 py-3 font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white">View Report Section</Link>
          </div>
        )}
      </Drawer>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-[1.25rem] border border-[#DDE8EC] bg-[#F8FBFC] p-4">
      <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#14B8A6]">{label}</p>
      <p className="mt-2 text-[#102033]">{value}</p>
    </div>
  );
}
