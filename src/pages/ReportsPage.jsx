import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Drawer from '../components/Drawer.jsx';
import ReportView from '../components/ReportView.jsx';
import { useApp } from '../hooks/AppContext.js';

export default function ReportsPage() {
  const { inspections, selectedInspectionId, setSelectedInspectionId, dataLayer } = useApp();
  const [shareOpen, setShareOpen] = useState(false);
  const [email, setEmail] = useState('');
  const inspection = inspections.find((item) => item.id === selectedInspectionId) || inspections[0];

  useEffect(() => {
    if (!selectedInspectionId && inspections[0]) {
      setSelectedInspectionId(inspections[0].id);
      toast('Showing most recent report.');
    }
  }, [selectedInspectionId, inspections, setSelectedInspectionId]);

  const download = async () => {
    try {
      const blob = new Blob([JSON.stringify(inspection, null, 2)], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${inspection.propertyName.replace(/\s+/g, '-')}-inspection-report.json`;
      link.click();
      URL.revokeObjectURL(link.href);
      toast.success('Report ready for PDF export');
    } catch {
      toast.error('Unable to prepare report. Please try again.');
    }
  };

  const print = async () => {
    try {
      window.print();
      toast.success('Print dialog opened');
    } catch {
      toast.error('Print dialog could not be opened.');
    }
  };

  const share = async () => {
    await dataLayer.shareReport({ email });
    setShareOpen(false);
    setEmail('');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#14B8A6]">Property Reports</p>
        <h1 className="mt-2 font-heading text-4xl font-extrabold text-[#0B1F3A]">Professional inspection sheet</h1>
        <div className="mt-5 flex flex-wrap gap-3">
          {inspections.map((item) => (
            <button key={item.id} type="button" onClick={async () => {
              const next = await dataLayer.selectInspection(item.id);
              setSelectedInspectionId(next.selectedInspectionId);
            }} className={`rounded-2xl px-4 py-3 text-sm font-bold transition focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20 ${inspection?.id === item.id ? 'bg-[#0B1F3A] text-white' : 'border border-[#DDE8EC] bg-white text-[#0B1F3A] hover:border-[#14B8A6]'}`}>
              {item.propertyName}
            </button>
          ))}
        </div>
      </div>

      <ReportView inspection={inspection} onDownload={download} onPrint={print} onShare={() => setShareOpen(true)} />

      <Drawer open={shareOpen} title="Share report" eyebrow="Report Share Drawer" onClose={() => setShareOpen(false)} footer={(
        <button type="button" onClick={share} className="min-h-12 w-full rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">Save Share Note</button>
      )}>
        <div className="space-y-5">
          <div className="rounded-[1.25rem] border border-[#DDE8EC] bg-[#F8FBFC] p-4">
            <p className="text-sm font-semibold text-[#64748B]">Report title</p>
            <p className="mt-1 font-heading text-xl font-extrabold text-[#0B1F3A]">{inspection?.propertyName}</p>
            <p className="mt-1 text-sm text-[#64748B]">{inspection?.location}</p>
          </div>
          <label className="block">
            <span className="text-sm font-bold text-[#102033]">Recipient email</span>
            <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="recipient@example.com" className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
          </label>
          <button type="button" onClick={share} className="min-h-11 w-full rounded-2xl border border-[#0B1F3A] bg-white px-4 py-3 font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">Copy Link</button>
          <p className="rounded-2xl bg-[#FFF7E6] p-4 text-sm font-semibold text-[#92400E]">Demonstration share flow copies a local report link placeholder. External email delivery is pending integration.</p>
        </div>
      </Drawer>
    </div>
  );
}
