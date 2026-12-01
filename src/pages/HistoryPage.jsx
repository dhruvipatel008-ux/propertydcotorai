import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { GitCompareArrows, History } from 'lucide-react';
import Drawer from '../components/Drawer.jsx';
import { Card } from '../components/Card.jsx';
import { ConditionScoreOrb, ScoreTimeline } from '../components/Charts.jsx';
import { useApp } from '../hooks/AppContext.js';

export default function HistoryPage() {
  const { properties, inspections } = useApp();
  const [compareOpen, setCompareOpen] = useState(false);
  const [previousId, setPreviousId] = useState('');
  const [currentId, setCurrentId] = useState('');
  const [comparison, setComparison] = useState(null);

  const propertyGroups = useMemo(() => properties.map((property) => ({
    property,
    inspections: inspections.filter((inspection) => inspection.propertyId === property.id)
  })), [properties, inspections]);

  const runCompare = () => {
    const previous = inspections.find((inspection) => inspection.id === previousId);
    const current = inspections.find((inspection) => inspection.id === currentId);
    if (!previous || !current || previous.propertyId !== current.propertyId || previous.id === current.id) {
      toast.error('Select two inspections for the same property.');
      return;
    }
    setComparison({ previous, current });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#14B8A6]">Property History & Monitoring</p>
        <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-heading text-4xl font-extrabold text-[#0B1F3A]">Inspection timeline</h1>
            <p className="mt-2 text-[#64748B]">Compare previous and current inspections, monitor repair status, and track property health.</p>
          </div>
          <button type="button" onClick={() => setCompareOpen(true)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
            <GitCompareArrows size={18} />
            Compare Inspections
          </button>
        </div>
      </section>

      {propertyGroups.map(({ property, inspections: list }) => (
        <Card key={property.id} className="p-6" hover={false}>
          <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
            <ConditionScoreOrb score={property.latestConditionScore} label={property.status} size={132} />
            <div>
              <h2 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">{property.name}</h2>
              <p className="mt-1 text-[#64748B]">{property.location} · {list.length} inspections</p>
              <div className="mt-5"><ScoreTimeline inspections={list} /></div>
              <div className="mt-5 space-y-3">
                {list.map((inspection, index) => (
                  <div key={inspection.id} className="flex flex-col gap-3 rounded-2xl border border-[#DDE8EC] bg-[#F8FBFC] p-4 sm:flex-row sm:items-center">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF7F6] text-[#0B1F3A]"><History size={18} /></div>
                    <div className="flex-1">
                      <p className="font-bold text-[#102033]">Timeline marker {index + 1} · {new Date(inspection.createdAt).toLocaleDateString()}</p>
                      <p className="text-sm text-[#64748B]">{inspection.defects.length} defects · score {inspection.conditionScore}</p>
                    </div>
                    <span className="rounded-full bg-white px-3 py-2 text-sm font-bold text-[#0B1F3A]">{inspection.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      ))}

      <Drawer open={compareOpen} title="Compare inspections" eyebrow="Property Comparison Panel" size="lg" onClose={() => setCompareOpen(false)}>
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="text-sm font-bold text-[#102033]">Previous inspection</span>
              <select value={previousId} onChange={(event) => setPreviousId(event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] bg-white px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15">
                <option value="">Select previous</option>
                {inspections.map((inspection) => <option key={inspection.id} value={inspection.id}>{inspection.propertyName} · {new Date(inspection.createdAt).toLocaleDateString()}</option>)}
              </select>
            </label>
            <label>
              <span className="text-sm font-bold text-[#102033]">Current inspection</span>
              <select value={currentId} onChange={(event) => setCurrentId(event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] bg-white px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15">
                <option value="">Select current</option>
                {inspections.map((inspection) => <option key={inspection.id} value={inspection.id}>{inspection.propertyName} · {new Date(inspection.createdAt).toLocaleDateString()}</option>)}
              </select>
            </label>
          </div>
          <button type="button" onClick={runCompare} className="min-h-12 w-full rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">Compare</button>
          {comparison && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <img src={comparison.previous.files[0]?.url} alt={comparison.previous.propertyName} className="h-48 w-full rounded-2xl object-cover" />
                <img src={comparison.current.files[0]?.url} alt={comparison.current.propertyName} className="h-48 w-full rounded-2xl object-cover" />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-[#F6F9FB] p-4"><p className="text-sm text-[#64748B]">Score change</p><p className="font-heading text-2xl font-extrabold text-[#0B1F3A]">{comparison.current.conditionScore - comparison.previous.conditionScore}</p></div>
                <div className="rounded-2xl bg-[#F6F9FB] p-4"><p className="text-sm text-[#64748B]">Defect count change</p><p className="font-heading text-2xl font-extrabold text-[#0B1F3A]">{comparison.current.defects.length - comparison.previous.defects.length}</p></div>
                <div className="rounded-2xl bg-[#EAF7F6] p-4"><p className="text-sm text-[#64748B]">Repair status</p><p className="font-heading text-lg font-extrabold text-[#0B1F3A]">Improved / monitored</p></div>
              </div>
            </div>
          )}
        </div>
      </Drawer>
    </div>
  );
}
