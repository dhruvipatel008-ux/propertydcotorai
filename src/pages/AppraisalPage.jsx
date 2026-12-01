import { useState } from 'react';
import { Calculator, FileSearch } from 'lucide-react';
import { Card } from '../components/Card.jsx';
import { useApp } from '../hooks/AppContext.js';

export default function AppraisalPage() {
  const { dataLayer, setAppraisalResults } = useApp();
  const [form, setForm] = useState({
    location: '',
    propertyType: 'Apartment',
    bedrooms: '',
    sizeSqft: '',
    age: '',
    condition: 'Good',
    marketInfo: ''
  });
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!form.location) next.location = 'Location is required.';
    if (!form.propertyType) next.propertyType = 'Property type is required.';
    if (Number(form.bedrooms) < 0 || form.bedrooms === '') next.bedrooms = 'Bedrooms must be 0 or greater.';
    if (Number(form.sizeSqft) <= 0) next.sizeSqft = 'Size must be greater than 0.';
    if (Number(form.age) < 0 || form.age === '') next.age = 'Property age must be 0 or greater.';
    if (!form.condition) next.condition = 'Condition is required.';
    setErrors(next);
    if (Object.keys(next).length) return;
    const response = await dataLayer.saveAppraisal(form);
    setResult(response.result);
    setAppraisalResults(response.portfolio.appraisalResults);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#14B8A6]">AI Property Appraisal Assistant</p>
        <h1 className="mt-2 font-heading text-4xl font-extrabold text-[#0B1F3A]">Indicative Dubai value range</h1>
        <p className="mt-2 max-w-3xl text-[#64748B]">Collect location, property type, size, age, condition, and market information to generate a demonstration appraisal with RERA disclaimer.</p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card className="p-6" hover={false}>
          <form onSubmit={submit} className="space-y-4">
            {[
              ['location', 'Property location', 'Dubai Marina'],
              ['bedrooms', 'Bedrooms', '2'],
              ['sizeSqft', 'Size in square feet', '1260'],
              ['age', 'Property age', '8']
            ].map(([field, label, placeholder]) => (
              <label key={field} className="block">
                <span className="text-sm font-bold text-[#102033]">{label}</span>
                <input type={field === 'location' ? 'text' : 'number'} value={form[field]} onChange={(event) => update(field, event.target.value)} placeholder={placeholder} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
                {errors[field] && <span className="mt-1 block text-sm text-[#DC2626]">{errors[field]}</span>}
              </label>
            ))}
            <label className="block">
              <span className="text-sm font-bold text-[#102033]">Property type</span>
              <select value={form.propertyType} onChange={(event) => update('propertyType', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] bg-white px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15">
                {['Apartment', 'Villa', 'Townhouse', 'Penthouse'].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-bold text-[#102033]">Current property condition</span>
              <select value={form.condition} onChange={(event) => update('condition', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] bg-white px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15">
                {['Excellent', 'Good', 'Needs repair', 'Poor'].map((item) => <option key={item}>{item}</option>)}
              </select>
              {errors.condition && <span className="mt-1 block text-sm text-[#DC2626]">{errors.condition}</span>}
            </label>
            <label className="block">
              <span className="text-sm font-bold text-[#102033]">Available market information</span>
              <textarea value={form.marketInfo} onChange={(event) => update('marketInfo', event.target.value)} className="mt-2 min-h-24 w-full rounded-2xl border border-[#DDE8EC] px-4 py-3 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
            </label>
            <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
              <Calculator size={18} />
              Run Appraisal Estimate
            </button>
          </form>
        </Card>

        <Card className="p-6" hover={false}>
          {!result ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
              <FileSearch className="text-[#14B8A6]" size={50} />
              <h2 className="mt-4 font-heading text-2xl font-extrabold text-[#0B1F3A]">Awaiting appraisal inputs</h2>
              <p className="mt-2 max-w-sm text-[#64748B]">Your indicative AI estimate will appear here after validation.</p>
            </div>
          ) : (
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#14B8A6]">Indicative AI estimate</p>
              <h2 className="mt-2 font-heading text-4xl font-extrabold text-[#0B1F3A]">AED {result.minValue.toLocaleString()} – {result.maxValue.toLocaleString()}</h2>
              <p className="mt-2 text-[#64748B]">Estimated AED {result.pricePerSqft.toLocaleString()} per square foot</p>
              <div className="mt-6 grid gap-3">
                <div className="rounded-2xl bg-[#F6F9FB] p-4">
                  <p className="text-sm font-bold text-[#102033]">Comparable property information</p>
                  <p className="mt-1 text-sm text-[#64748B]">{result.comparable.comparable}</p>
                  <p className="mt-1 text-sm text-[#64748B]">{result.comparable.marketSignal}</p>
                </div>
                <div className="rounded-2xl bg-[#EAF7F6] p-4">
                  <p className="text-sm font-bold text-[#102033]">Condition-related value consideration</p>
                  <p className="mt-1 text-sm text-[#64748B]">{result.renovationImpact}</p>
                </div>
                <div className="rounded-2xl bg-[#FFF7E6] p-4 text-sm font-semibold text-[#92400E]">{result.disclaimer}</div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
