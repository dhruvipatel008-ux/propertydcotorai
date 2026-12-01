import { useState } from 'react';
import { Save } from 'lucide-react';
import { Card } from '../components/Card.jsx';
import { useApp } from '../hooks/AppContext.js';

export default function SettingsPage() {
  const { currentUser, accountTypes, dataLayer, setCurrentUser } = useApp();
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    displayName: currentUser?.displayName || '',
    email: currentUser?.email || '',
    accountType: currentUser?.accountType || 'owner',
    companyName: currentUser?.companyName || '',
    notifications: true,
    teamMembers: currentUser?.teamMembers || [{ name: 'Leasing coordinator', email: 'coordinator@propertydoctor.ai' }]
  });

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const updateMember = (index, field, value) => {
    setForm((current) => ({
      ...current,
      teamMembers: current.teamMembers.map((member, idx) => idx === index ? { ...member, [field]: value } : member)
    }));
  };

  const addMember = () => update('teamMembers', [...form.teamMembers, { name: '', email: '' }]);

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!form.displayName) next.displayName = 'Display name is required.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    form.teamMembers.forEach((member, index) => {
      if (member.email && !/^\S+@\S+\.\S+$/.test(member.email)) next[`team-${index}`] = 'Enter a valid team email.';
    });
    setErrors(next);
    if (Object.keys(next).length) return;
    const user = await dataLayer.updateUserSettings(form);
    setCurrentUser(user);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#14B8A6]">Settings</p>
        <h1 className="mt-2 font-heading text-4xl font-extrabold text-[#0B1F3A]">Account profile and team</h1>
        <p className="mt-2 text-[#64748B]">Update account type, display name, company, team member entries, and notification preferences.</p>
      </section>

      <Card className="p-6" hover={false}>
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-bold text-[#102033]">Display name</span>
              <input value={form.displayName} onChange={(event) => update('displayName', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
              {errors.displayName && <span className="mt-1 block text-sm text-[#DC2626]">{errors.displayName}</span>}
            </label>
            <label className="block">
              <span className="text-sm font-bold text-[#102033]">Email</span>
              <input value={form.email} onChange={(event) => update('email', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
              {errors.email && <span className="mt-1 block text-sm text-[#DC2626]">{errors.email}</span>}
            </label>
            <label className="block">
              <span className="text-sm font-bold text-[#102033]">Account type</span>
              <select value={form.accountType} onChange={(event) => update('accountType', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] bg-white px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15">
                {accountTypes.map((type) => <option key={type.id} value={type.id}>{type.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-bold text-[#102033]">Company name</span>
              <input value={form.companyName} onChange={(event) => update('companyName', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
            </label>
          </div>

          <div className="rounded-[1.5rem] border border-[#DDE8EC] p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-heading text-xl font-extrabold text-[#0B1F3A]">Team-member entries</h2>
                <p className="text-sm text-[#64748B]">Business-style accounts can manage multiple team records in the MVP.</p>
              </div>
              <button type="button" onClick={addMember} className="min-h-11 rounded-2xl border border-[#DDE8EC] px-4 py-2 font-bold text-[#0B1F3A] transition hover:border-[#14B8A6] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">Add member</button>
            </div>
            <div className="mt-4 space-y-3">
              {form.teamMembers.map((member, index) => (
                <div key={`${index}-${member.email}`} className="grid gap-3 sm:grid-cols-2">
                  <input value={member.name} onChange={(event) => updateMember(index, 'name', event.target.value)} placeholder="Member name" className="min-h-12 rounded-2xl border border-[#DDE8EC] px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
                  <div>
                    <input value={member.email} onChange={(event) => updateMember(index, 'email', event.target.value)} placeholder="member@example.com" className="min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
                    {errors[`team-${index}`] && <span className="mt-1 block text-sm text-[#DC2626]">{errors[`team-${index}`]}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-3 rounded-2xl bg-[#F6F9FB] p-4">
            <input type="checkbox" checked={form.notifications} onChange={(event) => update('notifications', event.target.checked)} className="h-5 w-5 rounded border-[#DDE8EC] text-[#14B8A6]" />
            <span className="font-semibold text-[#102033]">Notification preferences placeholder enabled</span>
          </label>

          <button type="submit" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
            <Save size={18} />
            Save Settings
          </button>
        </form>
      </Card>
    </div>
  );
}
