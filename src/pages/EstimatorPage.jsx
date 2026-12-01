import { Download, Wrench } from 'lucide-react';
import { RepairBreakdown } from '../components/Charts.jsx';
import { Card } from '../components/Card.jsx';
import { useApp } from '../hooks/AppContext.js';

export default function EstimatorPage() {
  const { inspections, selectedInspectionId, dataLayer } = useApp();
  const inspection = inspections.find((item) => item.id === selectedInspectionId) || inspections[0];
  const defects = inspection?.defects || [];
  const totalMin = defects.reduce((sum, defect) => sum + Number(defect.estimate?.minTotal || 0), 0);
  const totalMax = defects.reduce((sum, defect) => sum + Number(defect.estimate?.maxTotal || 0), 0);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#14B8A6]">AI Repair Cost Estimator</p>
        <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-heading text-4xl font-extrabold text-[#0B1F3A]">AED repair-budget ranges</h1>
            <p className="mt-2 text-[#64748B]">{inspection?.propertyName || 'No inspection selected'}</p>
          </div>
          <button type="button" onClick={() => dataLayer.exportEstimate(inspection)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
            <Download size={18} />
            Export Repair Estimate
          </button>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <RepairBreakdown defects={defects} />
        <Card className="p-6" hover={false}>
          <p className="text-sm font-semibold text-[#64748B]">Total repair budget</p>
          <p className="mt-2 font-heading text-4xl font-extrabold text-[#0B1F3A]">AED {totalMin.toLocaleString()} – {totalMax.toLocaleString()}</p>
          <p className="mt-3 text-sm text-[#64748B]">Includes labour cost, material cost, total range, materials required, and repair priority for every detected defect.</p>
        </Card>
      </div>

      <section className="grid gap-4">
        {defects.map((defect) => (
          <Card key={defect.id} className="p-5" hover>
            <div className="grid gap-4 lg:grid-cols-[auto_1fr_auto] lg:items-center">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#EAF7F6] text-[#0B1F3A]">
                <Wrench size={24} />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#14B8A6]">{defect.estimate.priority} priority</p>
                <h2 className="font-heading text-xl font-extrabold text-[#0B1F3A]">{defect.name}</h2>
                <p className="mt-1 text-sm text-[#64748B]">{defect.estimate.repairType}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {defect.estimate.materials.map((material) => <span key={material} className="rounded-full bg-[#F6F9FB] px-3 py-1 text-xs font-bold text-[#102033]">{material}</span>)}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-sm lg:min-w-[320px]">
                <div className="rounded-2xl bg-[#F6F9FB] p-3"><p className="text-[#64748B]">Labour</p><p className="font-bold text-[#0B1F3A]">AED {defect.estimate.labourCost}</p></div>
                <div className="rounded-2xl bg-[#F6F9FB] p-3"><p className="text-[#64748B]">Materials</p><p className="font-bold text-[#0B1F3A]">AED {defect.estimate.materialCost}</p></div>
                <div className="rounded-2xl bg-[#EAF7F6] p-3"><p className="text-[#64748B]">Range</p><p className="font-bold text-[#0B1F3A]">{defect.estimate.minTotal}–{defect.estimate.maxTotal}</p></div>
              </div>
            </div>
          </Card>
        ))}
      </section>
    </div>
  );
}
