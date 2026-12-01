import { useState } from 'react';
import { Download, Printer, Share2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { ConditionScoreOrb, SeverityBar } from './Charts.jsx';

export default function ReportView({ inspection, onDownload, onPrint, onShare }) {
  const [busy, setBusy] = useState('');

  if (!inspection) {
    return (
      <div className="rounded-[1.5rem] border border-[#DDE8EC] bg-white p-8 text-center shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <h2 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">No report selected</h2>
        <p className="mt-2 text-[#64748B]">Run a scan or select an inspection to generate a professional report.</p>
      </div>
    );
  }

  const totalMin = inspection.defects.reduce((sum, defect) => sum + Number(defect.estimate?.minTotal || 0), 0);
  const totalMax = inspection.defects.reduce((sum, defect) => sum + Number(defect.estimate?.maxTotal || 0), 0);

  const action = async (key, fn) => {
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy('');
    }
  };

  return (
    <article className="report-print blueprint-grid overflow-hidden rounded-[2rem] border border-[#DDE8EC] bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
      <header className="border-b border-[#DDE8EC] bg-[#F8FBFC]/90 p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#14B8A6]">Property Doctor AI inspection report</p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-4xl">{inspection.propertyName}</h1>
            <p className="mt-2 text-[#64748B]">{inspection.location} · {inspection.propertyType} · {new Date(inspection.createdAt).toLocaleString()}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {['Dubai-first visual inspection workflow', 'AED repair budgeting', 'AI visual-condition score', 'RERA valuation disclaimer'].map((item) => (
                <span key={item} className="rounded-full border border-[#DDE8EC] bg-white/80 px-3 py-2 text-xs font-bold text-[#0B1F3A] backdrop-blur">{item}</span>
              ))}
            </div>
          </div>
          <ConditionScoreOrb score={inspection.conditionScore} label="Report health" />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => action('download', onDownload)} className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
            <Download size={18} />
            {busy === 'download' ? 'Preparing' : 'Download Report'}
          </button>
          <button type="button" onClick={() => action('print', onPrint)} className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-[#0B1F3A] bg-white px-5 py-3 font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
            <Printer size={18} />
            Print Report
          </button>
          <button type="button" onClick={onShare} className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-[#DDE8EC] bg-white px-5 py-3 font-bold text-[#0B1F3A] transition hover:border-[#14B8A6] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
            <Share2 size={18} />
            Share Report
          </button>
        </div>
      </header>

      <div className="space-y-6 p-6 sm:p-8">
        <ReportSection number="01" title="Property metadata">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ['Property type', inspection.propertyType],
              ['Location', inspection.location],
              ['Size', `${inspection.sizeSqft} sqft`],
              ['Rooms', inspection.rooms],
              ['Age', `${inspection.age} years`]
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-[#DDE8EC] bg-white/80 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#64748B]">{label}</p>
                <p className="mt-1 font-heading text-lg font-extrabold text-[#0B1F3A]">{value}</p>
              </div>
            ))}
          </div>
        </ReportSection>

        <ReportSection number="02" title="Uploaded property photographs">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {inspection.files.filter((file) => file.kind === 'image').map((file) => (
              <div key={file.id} className="overflow-hidden rounded-[1.25rem] border border-[#DDE8EC] bg-white">
                <img src={file.url} alt={file.name} className="h-44 w-full object-cover" />
                <p className="p-3 text-sm font-semibold text-[#102033]">{file.name}</p>
              </div>
            ))}
          </div>
        </ReportSection>

        <ReportSection number="03" title="Severity classification">
          <SeverityBar defects={inspection.defects} />
        </ReportSection>

        <ReportSection number="04" title="Detected visible defects and repair recommendations">
          <div className="space-y-4">
            {inspection.defects.map((defect) => (
              <div key={defect.id} className="rounded-[1.25rem] border border-[#DDE8EC] bg-white p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#14B8A6]">{defect.severity} severity · {defect.confidence}% confidence</p>
                    <h3 className="mt-1 font-heading text-xl font-extrabold text-[#0B1F3A]">{defect.name}</h3>
                    <p className="mt-1 text-sm font-semibold text-[#102033]">{defect.location}</p>
                  </div>
                  <p className="rounded-full bg-[#F6F9FB] px-3 py-2 text-sm font-bold text-[#0B1F3A]">{defect.repairStatus}</p>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  <p className="text-sm text-[#64748B]"><strong className="text-[#102033]">Cause:</strong> {defect.possibleCause}</p>
                  <p className="text-sm text-[#64748B]"><strong className="text-[#102033]">Action:</strong> {defect.recommendedAction}</p>
                  <p className="text-sm text-[#64748B]"><strong className="text-[#102033]">Budget:</strong> AED {defect.estimate.minTotal.toLocaleString()} – {defect.estimate.maxTotal.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </ReportSection>

        <ReportSection number="05" title="Budget summary and inspection conclusion">
          <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="rounded-[1.25rem] border border-[#DDE8EC] bg-[#F8FBFC] p-5">
              <p className="text-sm font-semibold text-[#64748B]">Estimated repair range</p>
              <p className="mt-2 font-heading text-3xl font-extrabold text-[#0B1F3A]">AED {totalMin.toLocaleString()} – {totalMax.toLocaleString()}</p>
            </div>
            <div className="rounded-[1.25rem] border border-[#DDE8EC] bg-white p-5">
              <p className="text-sm font-semibold text-[#64748B]">Inspection summary</p>
              <p className="mt-2 text-[#102033]">{inspection.summary}</p>
              <p className="mt-3 rounded-2xl bg-[#FFF7E6] px-4 py-3 text-sm font-semibold text-[#92400E]">Demonstration Mode — simulated AI results for product preview only. This report is not a certified building inspection.</p>
            </div>
          </div>
        </ReportSection>
      </div>
    </article>
  );
}

function ReportSection({ number, title, children }) {
  return (
    <motion.section initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }} className="rounded-[1.5rem] border border-[#DDE8EC] bg-white/90 p-5">
      <div className="mb-5 flex items-center gap-4 border-b border-[#DDE8EC] pb-4">
        <span className="font-heading text-2xl font-extrabold text-[#0B1F3A]">{number}</span>
        <h2 className="font-heading text-xl font-extrabold text-[#0B1F3A]">{title}</h2>
      </div>
      {children}
    </motion.section>
  );
}
