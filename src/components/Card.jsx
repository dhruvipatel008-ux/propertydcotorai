import { motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Clock, Eye, Home, ShieldAlert } from 'lucide-react';
import { ConditionScoreOrb } from './Charts.jsx';

const severityColors = {
  Low: '#38BDF8',
  Medium: '#F59E0B',
  High: '#F97316',
  Critical: '#DC2626'
};

export function Card({ children, className = '', hover = true }) {
  return (
    <motion.div
      whileHover={hover ? { y: -4, boxShadow: '0 24px 60px rgba(15, 23, 42, 0.10)' } : undefined}
      transition={{ duration: 0.18 }}
      className={`rounded-[1.5rem] border border-[#DDE8EC] bg-white shadow-[0_18px_50px_rgba(15,23,42,0.06)] ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function KpiCard({ icon: Icon = ArrowUpRight, label, value, detail, tone = 'navy' }) {
  const tones = {
    navy: 'bg-[#0B1F3A] text-white',
    teal: 'bg-[#EAF7F6] text-[#0B1F3A]',
    amber: 'bg-[#FFF7E6] text-[#92400E]',
    red: 'bg-[#FEE2E2] text-[#991B1B]'
  };
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#64748B]">{label}</p>
          <p className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#0B1F3A]">{value}</p>
          <p className="mt-2 text-sm text-[#64748B]">{detail}</p>
        </div>
        <div className={`grid h-12 w-12 place-items-center rounded-2xl ${tones[tone]}`}>
          <Icon size={22} />
        </div>
      </div>
    </Card>
  );
}

export function DefectCard({ defect, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.18 }}
      className="group relative w-full overflow-hidden rounded-[1.5rem] border border-[#DDE8EC] bg-white p-0 text-left shadow-[0_18px_45px_rgba(15,23,42,0.08)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20"
    >
      <div className="absolute bottom-0 left-0 top-0 w-1.5" style={{ background: severityColors[defect.severity] }} />
      <div className="grid gap-4 p-5 sm:grid-cols-[140px_1fr_auto]">
        <div className="relative h-32 overflow-hidden rounded-[1rem] bg-[#EAF1F4]">
          <img src={defect.image} alt={defect.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
          <div className="absolute left-[38%] top-[34%] h-12 w-16 rounded-full border-2 border-[#DC2626] bg-[#DC2626]/10 shadow-[0_0_0_8px_rgba(220,38,38,0.10)]" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: severityColors[defect.severity] }}>{defect.severity}</span>
            <span className="rounded-full bg-[#F6F9FB] px-3 py-1 text-xs font-bold text-[#0B1F3A]">{defect.confidence}% confidence</span>
            <span className="rounded-full border border-[#DDE8EC] px-3 py-1 text-xs font-semibold text-[#64748B]">{defect.repairStatus}</span>
          </div>
          <h3 className="mt-3 font-heading text-xl font-extrabold text-[#0B1F3A]">{defect.name}</h3>
          <p className="mt-1 text-sm font-semibold text-[#102033]">{defect.location}</p>
          <p className="mt-2 line-clamp-2 text-sm text-[#64748B]">{defect.recommendedAction}</p>
        </div>
        <div className="flex items-center gap-2 text-sm font-bold text-[#14B8A6]">
          <Eye size={18} />
          View details
        </div>
      </div>
    </motion.button>
  );
}

export function PropertyCard({ property, onClick }) {
  return (
    <Card className="overflow-hidden">
      <div className="relative h-44">
        <img src={property.image} alt={property.name} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/70 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#BFEFED]">{property.location}</p>
            <h3 className="font-heading text-xl font-extrabold text-white">{property.name}</h3>
          </div>
          <div className="rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-[#0B1F3A]">{property.latestConditionScore}</div>
        </div>
      </div>
      <div className="p-5">
        <div className="grid grid-cols-3 gap-2 text-sm">
          <div className="rounded-2xl bg-[#F6F9FB] p-3"><p className="text-[#64748B]">Type</p><p className="font-bold text-[#102033]">{property.type}</p></div>
          <div className="rounded-2xl bg-[#F6F9FB] p-3"><p className="text-[#64748B]">Size</p><p className="font-bold text-[#102033]">{property.sizeSqft}</p></div>
          <div className="rounded-2xl bg-[#F6F9FB] p-3"><p className="text-[#64748B]">Rooms</p><p className="font-bold text-[#102033]">{property.rooms}</p></div>
        </div>
        <button type="button" onClick={onClick} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-[#0B1F3A] bg-white px-4 py-3 font-bold text-[#0B1F3A] transition duration-200 hover:bg-[#0B1F3A] hover:text-white focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
          <Home size={18} />
          View property history
        </button>
      </div>
    </Card>
  );
}

export function PricingCard({ plan, selected, onSelect, onEdit, canEdit }) {
  return (
    <motion.div whileHover={{ scale: 1.015 }} transition={{ duration: 0.18 }} className={`rounded-[1.5rem] border bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] ${selected ? 'border-[#14B8A6] ring-4 ring-[#14B8A6]/10' : 'border-[#DDE8EC]'}`}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#14B8A6]">{plan.name}</p>
          <p className="mt-3 font-heading text-4xl font-extrabold text-[#0B1F3A]">AED {plan.price}</p>
          <p className="text-sm font-semibold text-[#64748B]">{plan.period}</p>
        </div>
        {selected ? <CheckCircle2 className="text-[#10B981]" /> : <ShieldAlert className="text-[#DDE8EC]" />}
      </div>
      <ul className="space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-2 text-sm text-[#102033]">
            <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#14B8A6]" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex gap-2">
        <button type="button" onClick={onSelect} className="min-h-11 flex-1 rounded-2xl bg-[#0B1F3A] px-4 py-3 font-bold text-white transition duration-200 hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
          Select plan
        </button>
        {canEdit && (
          <button type="button" onClick={onEdit} className="min-h-11 rounded-2xl border border-[#DDE8EC] px-4 py-3 font-bold text-[#0B1F3A] transition duration-200 hover:border-[#14B8A6] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
            Edit
          </button>
        )}
      </div>
    </motion.div>
  );
}

export function InspectionCard({ inspection, onOpen }) {
  return (
    <Card className="grid gap-4 p-5 sm:grid-cols-[auto_1fr_auto]" hover>
      <ConditionScoreOrb score={inspection.conditionScore} label="Visual health" size={108} />
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#14B8A6]">Demonstration Mode</p>
        <h3 className="mt-1 font-heading text-xl font-extrabold text-[#0B1F3A]">{inspection.propertyName}</h3>
        <p className="mt-1 text-sm text-[#64748B]">{inspection.location} · {inspection.propertyType} · {new Date(inspection.createdAt).toLocaleDateString()}</p>
        <p className="mt-3 line-clamp-2 text-sm text-[#102033]">{inspection.summary}</p>
      </div>
      <button type="button" onClick={onOpen} className="inline-flex min-h-11 items-center justify-center gap-2 self-center rounded-2xl bg-[#0B1F3A] px-4 py-3 font-bold text-white transition duration-200 hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
        <Clock size={18} />
        Open
      </button>
    </Card>
  );
}
