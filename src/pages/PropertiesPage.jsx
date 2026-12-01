import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import Drawer from '../components/Drawer.jsx';
import { PropertyCard } from '../components/Card.jsx';
import { ConditionScoreOrb } from '../components/Charts.jsx';
import { useApp } from '../hooks/AppContext.js';

export default function PropertiesPage() {
  const { properties, inspections } = useApp();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [active, setActive] = useState(null);

  const filtered = useMemo(() => properties.filter((property) => {
    const text = `${property.name} ${property.location} ${property.type} ${property.status}`.toLowerCase();
    const matchesQuery = text.includes(query.toLowerCase());
    const matchesStatus = status === 'All' || property.status === status;
    return matchesQuery && matchesStatus;
  }), [properties, query, status]);

  const activeInspections = inspections.filter((inspection) => inspection.propertyId === active?.id);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#14B8A6]">My Properties</p>
        <h1 className="mt-2 font-heading text-4xl font-extrabold text-[#0B1F3A]">Property portfolio records</h1>
        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
          <div className="relative">
            <Search className="absolute left-4 top-3.5 text-[#64748B]" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by property name, location, type, severity, or status" className="min-h-12 w-full rounded-2xl border border-[#DDE8EC] bg-white pl-11 pr-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
          </div>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="min-h-12 rounded-2xl border border-[#DDE8EC] bg-white px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15">
            {['All', 'Healthy', 'Monitoring', 'Repair planned'].map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((property) => <PropertyCard key={property.id} property={property} onClick={() => setActive(property)} />)}
      </section>

      {filtered.length === 0 && (
        <div className="rounded-[1.5rem] border border-[#DDE8EC] bg-white p-8 text-center text-[#64748B]">No property records match the current filters.</div>
      )}

      <Drawer open={!!active} title={active?.name || 'Property details'} eyebrow="Portfolio detail" size="lg" onClose={() => setActive(null)}>
        {active && (
          <div className="space-y-5">
            <img src={active.image} alt={active.name} className="h-64 w-full rounded-[1.5rem] object-cover" />
            <ConditionScoreOrb score={active.latestConditionScore} label={active.status} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Info label="Location" value={active.location} />
              <Info label="Type" value={active.type} />
              <Info label="Size" value={`${active.sizeSqft} sqft`} />
              <Info label="Rooms" value={active.rooms} />
            </div>
            <div className="rounded-[1.25rem] border border-[#DDE8EC] p-4">
              <p className="font-heading text-lg font-extrabold text-[#0B1F3A]">Selected-property history access</p>
              <div className="mt-3 space-y-2">
                {activeInspections.map((inspection) => (
                  <div key={inspection.id} className="rounded-2xl bg-[#F6F9FB] p-3">
                    <p className="font-bold text-[#102033]">{new Date(inspection.createdAt).toLocaleDateString()} · score {inspection.conditionScore}</p>
                    <p className="text-sm text-[#64748B]">{inspection.defects.length} defects · {inspection.status}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}

function Info({ label, value }) {
  return <div className="rounded-2xl bg-[#F6F9FB] p-4"><p className="text-sm text-[#64748B]">{label}</p><p className="font-heading text-xl font-extrabold text-[#0B1F3A]">{value}</p></div>;
}
