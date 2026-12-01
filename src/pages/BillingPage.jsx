import { useState } from 'react';
import Drawer from '../components/Drawer.jsx';
import { PricingCard } from '../components/Card.jsx';
import { useApp } from '../hooks/AppContext.js';

export default function BillingPage() {
  const { currentUser, pricingPlans, setPricingPlans, dataLayer, setCurrentUser } = useApp();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [editPlan, setEditPlan] = useState(null);
  const [featuresText, setFeaturesText] = useState('');

  const openEdit = (plan) => {
    setEditPlan({ ...plan });
    setFeaturesText(plan.features.join('\n'));
  };

  const savePricing = async () => {
    const plans = await dataLayer.updatePricingPlan({ ...editPlan, features: featuresText.split('\n').filter(Boolean) });
    setPricingPlans(plans);
    setEditPlan(null);
  };

  const confirmPlan = async () => {
    const user = await dataLayer.selectPlan(selectedPlan.id);
    setCurrentUser(user);
    setSelectedPlan(null);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#14B8A6]">Subscription & Billing</p>
        <h1 className="mt-2 font-heading text-4xl font-extrabold text-[#0B1F3A]">Pricing packages</h1>
        <p className="mt-2 text-[#64748B]">Future payment integration pending. Plan selection is stored on your demo account profile.</p>
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        {pricingPlans.map((plan) => (
          <PricingCard key={plan.id} plan={plan} selected={currentUser?.subscription === plan.id} onSelect={() => setSelectedPlan(plan)} onEdit={() => openEdit(plan)} canEdit={currentUser?.isAdmin} />
        ))}
      </section>

      {currentUser?.isAdmin && (
        <section className="rounded-[1.5rem] border border-[#DDE8EC] bg-white p-5 text-sm font-semibold text-[#64748B]">
          Administrator pricing management is enabled. Use Edit on any package to modify package names, prices, billing periods, and included features locally.
        </section>
      )}

      <Drawer open={!!selectedPlan} title="Confirm billing plan" eyebrow="Billing Confirmation Drawer" onClose={() => setSelectedPlan(null)} footer={(
        <button type="button" onClick={confirmPlan} className="min-h-12 w-full rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">Confirm Plan</button>
      )}>
        {selectedPlan && (
          <div className="space-y-5">
            <div className="rounded-[1.25rem] border border-[#DDE8EC] bg-[#F8FBFC] p-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#14B8A6]">{selectedPlan.name}</p>
              <p className="mt-2 font-heading text-4xl font-extrabold text-[#0B1F3A]">AED {selectedPlan.price}</p>
              <p className="text-[#64748B]">{selectedPlan.period}</p>
            </div>
            <ul className="space-y-2">{selectedPlan.features.map((feature) => <li key={feature} className="rounded-2xl bg-[#F6F9FB] p-3 text-sm font-semibold text-[#102033]">{feature}</li>)}</ul>
            <p className="rounded-2xl bg-[#FFF7E6] p-4 text-sm font-semibold text-[#92400E]">Future payment integration notice: this MVP saves billing intent locally and does not process payments.</p>
            <button type="button" onClick={() => setSelectedPlan(null)} className="min-h-11 w-full rounded-2xl border border-[#DDE8EC] px-4 py-3 font-bold text-[#0B1F3A] transition hover:border-[#14B8A6]">Cancel</button>
          </div>
        )}
      </Drawer>

      <Drawer open={!!editPlan} title="Edit pricing" eyebrow="Pricing Editor Drawer" onClose={() => setEditPlan(null)} footer={(
        <button type="button" onClick={savePricing} className="min-h-12 w-full rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">Save Pricing</button>
      )}>
        {editPlan && (
          <div className="space-y-4">
            <label className="block"><span className="text-sm font-bold text-[#102033]">Package name</span><input value={editPlan.name} onChange={(event) => setEditPlan((plan) => ({ ...plan, name: event.target.value }))} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" /></label>
            <label className="block"><span className="text-sm font-bold text-[#102033]">AED price</span><input type="number" value={editPlan.price} onChange={(event) => setEditPlan((plan) => ({ ...plan, price: event.target.value }))} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" /></label>
            <label className="block"><span className="text-sm font-bold text-[#102033]">Billing period</span><input value={editPlan.period} onChange={(event) => setEditPlan((plan) => ({ ...plan, period: event.target.value }))} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" /></label>
            <label className="block"><span className="text-sm font-bold text-[#102033]">Feature list</span><textarea value={featuresText} onChange={(event) => setFeaturesText(event.target.value)} className="mt-2 min-h-40 w-full rounded-2xl border border-[#DDE8EC] px-4 py-3 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" /></label>
            <button type="button" onClick={() => setEditPlan(null)} className="min-h-11 w-full rounded-2xl border border-[#DDE8EC] px-4 py-3 font-bold text-[#0B1F3A] transition hover:border-[#14B8A6]">Cancel</button>
          </div>
        )}
      </Drawer>
    </div>
  );
}
