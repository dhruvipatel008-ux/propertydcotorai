import { useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import UploadScanner from '../components/UploadScanner.jsx';
import { useApp } from '../hooks/AppContext.js';

function ScanBanner() {
  return (
    <section className="relative mb-6 overflow-hidden rounded-[2rem] border border-[#DDE8EC] bg-gradient-to-r from-[#F8FBFC] via-[#EAF7F6] to-[#F3F7FA] p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] sm:p-8">
      <svg className="absolute inset-x-0 top-5 h-24 w-full opacity-20" viewBox="0 0 900 140" preserveAspectRatio="none">
        <path d="M0 80 L90 80 L120 45 L145 105 L178 30 L210 80 L320 80 L350 58 L380 100 L420 80 L520 80 L550 45 L575 104 L610 35 L646 80 L900 80" fill="none" stroke="#14B8A6" strokeWidth="5" strokeLinecap="round">
          <animate attributeName="stroke-dasharray" from="0 900" to="900 0" dur="1.4s" fill="freeze" />
        </path>
      </svg>
      <div className="relative max-w-3xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#14B8A6]">AI Property Scanner</p>
        <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-[#0B1F3A]">Scan a new property</h1>
        <p className="mt-3 text-[#496174]">Upload photos or videos, enter Dubai property details, and generate a labelled demonstration inspection workflow.</p>
      </div>
    </section>
  );
}

export default function ScanPage() {
  const { currentUser, dataLayer, setProperties, setInspections, setSelectedInspectionId } = useApp();
  const navigate = useNavigate();

  const submit = async (payload) => {
    const result = await dataLayer.createInspection(payload);
    setProperties(result.portfolio.properties);
    setInspections(result.portfolio.inspections);
    setSelectedInspectionId(result.inspection.id);
    navigate('/inspection');
  };

  return (
    <div>
      <ScanBanner />
      <div className="mb-6 flex gap-3 rounded-[1.5rem] border border-[#F59E0B]/30 bg-[#FFF7E6] p-4 text-sm font-semibold text-[#92400E]">
        <AlertTriangle className="shrink-0" size={20} />
        Demonstration Mode — simulated AI results for product preview only. External image analysis is not connected.
      </div>
      <UploadScanner onSubmit={submit} currentUser={currentUser} />
    </div>
  );
}
