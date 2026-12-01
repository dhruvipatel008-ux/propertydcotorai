import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function ConditionScoreOrb({ score = 0, label = 'Condition', size = 148 }) {
  const [shown, setShown] = useState(0);
  const reduce = useReducedMotion();
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(100, score));

  useEffect(() => {
    if (reduce) {
      setShown(progress);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const animate = (time) => {
      const elapsed = Math.min(1, (time - start) / 900);
      setShown(Math.round(progress * elapsed));
      if (elapsed < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [progress, reduce]);

  const dash = circumference * (shown / 100);

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width={size} height={size} viewBox="0 0 120 120" className="drop-shadow-sm">
        <circle cx="60" cy="60" r={radius} fill="#FFFFFF" stroke="#DDE8EC" strokeWidth="10" />
        <motion.circle
          cx="60"
          cy="60"
          r={radius}
          fill="transparent"
          stroke="#14B8A6"
          strokeWidth="10"
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
          strokeDasharray={`${dash} ${circumference}`}
          initial={{ strokeDasharray: `0 ${circumference}` }}
          animate={{ strokeDasharray: `${dash} ${circumference}` }}
          transition={{ duration: reduce ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        <text x="60" y="58" textAnchor="middle" className="fill-[#0B1F3A] font-heading text-[24px] font-extrabold">{shown}</text>
        <text x="60" y="76" textAnchor="middle" className="fill-[#64748B] text-[9px] font-bold tracking-[0.2em]">SCORE</text>
      </svg>
      <p className="mt-1 text-sm font-semibold text-[#102033]">{label}</p>
    </div>
  );
}

export function SeverityBar({ defects = [] }) {
  const totals = useMemo(() => {
    const base = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    defects.forEach((defect) => {
      base[defect.severity] = (base[defect.severity] || 0) + 1;
    });
    return base;
  }, [defects]);
  const colors = { Low: '#38BDF8', Medium: '#F59E0B', High: '#F97316', Critical: '#DC2626' };
  const sum = Math.max(1, Object.values(totals).reduce((a, b) => a + b, 0));

  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-[#EAF1F4]">
        {Object.entries(totals).map(([key, value]) => (
          <motion.div
            key={key}
            initial={{ width: 0 }}
            whileInView={{ width: `${(value / sum) * 100}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{ background: colors[key] }}
          />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        {Object.entries(totals).map(([key, value]) => (
          <div key={key} className="flex items-center gap-2 rounded-full border border-[#DDE8EC] bg-white px-3 py-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: colors[key] }} />
            <span className="font-semibold text-[#102033]">{key}</span>
            <span className="ml-auto text-[#64748B]">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LineChart({ data = [], valueKey = 'revenue', labelKey = 'label', color = '#14B8A6', height = 180 }) {
  const points = useMemo(() => {
    const values = data.map((item) => Number(item[valueKey] || 0));
    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    return data.map((item, index) => {
      const x = data.length === 1 ? 20 : 20 + (index * 260) / (data.length - 1);
      const y = 145 - ((Number(item[valueKey] || 0) - min) / Math.max(1, max - min)) * 105;
      return { x, y, item };
    });
  }, [data, valueKey]);
  const d = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');

  return (
    <div className="w-full overflow-hidden rounded-[1.25rem] border border-[#DDE8EC] bg-white p-4">
      <svg viewBox="0 0 300 170" className="h-full w-full" style={{ minHeight: height }}>
        <defs>
          <linearGradient id={`line-fill-${valueKey}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.26" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${d} L 280 160 L 20 160 Z`} fill={`url(#line-fill-${valueKey})`} />
        <motion.path d={d} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
        {points.map((point) => (
          <g key={point.item[labelKey]}>
            <circle cx={point.x} cy={point.y} r="4" fill="#FFFFFF" stroke={color} strokeWidth="3" />
            <text x={point.x} y="166" textAnchor="middle" className="fill-[#64748B] text-[9px] font-semibold">{point.item[labelKey]}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function BarChart({ data = [], color = '#0B1F3A' }) {
  const max = Math.max(...data.map((item) => Number(item.value || item.reports || 0)), 1);
  return (
    <div className="space-y-3">
      {data.map((item, index) => {
        const value = Number(item.value || item.reports || 0);
        return (
          <motion.div key={item.label || item.name} className="grid grid-cols-[120px_1fr_48px] items-center gap-3 text-sm" initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.04, duration: 0.22 }}>
            <span className="truncate font-medium text-[#102033]">{item.label || item.name}</span>
            <div className="h-3 overflow-hidden rounded-full bg-[#EAF1F4]">
              <motion.div className="h-full rounded-full" style={{ background: index % 2 ? '#14B8A6' : color }} initial={{ width: 0 }} whileInView={{ width: `${(value / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.45 }} />
            </div>
            <span className="text-right font-bold text-[#0B1F3A]">{value}</span>
          </motion.div>
        );
      })}
    </div>
  );
}

export function RepairBreakdown({ defects = [] }) {
  const totalLabour = defects.reduce((sum, defect) => sum + Number(defect.estimate?.labourCost || 0), 0);
  const totalMaterials = defects.reduce((sum, defect) => sum + Number(defect.estimate?.materialCost || 0), 0);
  const total = Math.max(1, totalLabour + totalMaterials);
  return (
    <div className="rounded-[1.5rem] border border-[#DDE8EC] bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="font-heading text-lg font-bold text-[#0B1F3A]">Repair budget mix</p>
        <p className="text-sm font-semibold text-[#64748B]">AED {total.toLocaleString()}</p>
      </div>
      <div className="flex h-5 overflow-hidden rounded-full bg-[#EAF1F4]">
        <motion.div className="bg-[#0B1F3A]" initial={{ width: 0 }} whileInView={{ width: `${(totalLabour / total) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.5 }} />
        <motion.div className="bg-[#14B8A6]" initial={{ width: 0 }} whileInView={{ width: `${(totalMaterials / total) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.08 }} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-[#F6F9FB] p-3">
          <p className="text-[#64748B]">Labour</p>
          <p className="font-heading text-xl font-bold text-[#0B1F3A]">AED {totalLabour.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl bg-[#EAF7F6] p-3">
          <p className="text-[#64748B]">Materials</p>
          <p className="font-heading text-xl font-bold text-[#0B1F3A]">AED {totalMaterials.toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}

export function ScoreTimeline({ inspections = [] }) {
  const sorted = [...inspections].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  return <LineChart data={sorted.map((inspection, index) => ({ label: `I${index + 1}`, score: inspection.conditionScore }))} valueKey="score" color="#14B8A6" height={160} />;
}
