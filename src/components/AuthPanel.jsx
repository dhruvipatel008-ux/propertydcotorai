import { useState } from 'react';
import { motion } from 'framer-motion';
import { LockKeyhole, Mail, UserPlus } from 'lucide-react';
import { useApp } from '../hooks/AppContext.js';

export default function AuthPanel() {
  const { dataLayer, setCurrentUser, accountTypes } = useApp();
  const [mode, setMode] = useState('signin');
  const [form, setForm] = useState({
    email: 'manager@propertydoctor.ai',
    password: 'demo123',
    displayName: 'Omar Haddad',
    accountType: 'manager'
  });
  const [errors, setErrors] = useState({});

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (!form.password || form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters.';
    if (mode === 'signup' && !form.displayName) nextErrors.displayName = 'Display name is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      const user = mode === 'signup' ? await dataLayer.signUp(form) : await dataLayer.signIn(form);
      setCurrentUser(user);
    } catch (error) {
      setErrors({ form: error.message });
    }
  };

  return (
    <motion.section
      className="rounded-[2rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_24px_70px_rgba(15,23,42,0.10)]"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mb-6 flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#EAF7F6] text-[#0B1F3A]">
          <LockKeyhole size={22} />
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#14B8A6]">Secure demo access</p>
          <h2 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Sign in to Property Doctor AI</h2>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 rounded-2xl bg-[#F6F9FB] p-1">
        <button type="button" onClick={() => setMode('signin')} className={`min-h-11 rounded-xl font-bold transition duration-200 ${mode === 'signin' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-[#64748B] hover:text-[#0B1F3A]'}`}>Sign in</button>
        <button type="button" onClick={() => setMode('signup')} className={`min-h-11 rounded-xl font-bold transition duration-200 ${mode === 'signup' ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-[#64748B] hover:text-[#0B1F3A]'}`}>Create demo account</button>
      </div>

      {errors.form && <div className="mb-4 rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm font-semibold text-[#991B1B]">{errors.form}</div>}

      <form onSubmit={submit} className="space-y-4">
        {mode === 'signup' && (
          <label className="block">
            <span className="text-sm font-bold text-[#102033]">Display name</span>
            <input value={form.displayName} onChange={(event) => update('displayName', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] bg-white px-4 outline-none transition focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
            {errors.displayName && <span className="mt-1 block text-sm text-[#DC2626]">{errors.displayName}</span>}
          </label>
        )}

        <label className="block">
          <span className="text-sm font-bold text-[#102033]">Email address</span>
          <div className="relative mt-2">
            <Mail className="absolute left-4 top-3.5 text-[#64748B]" size={18} />
            <input value={form.email} onChange={(event) => update('email', event.target.value)} className="min-h-12 w-full rounded-2xl border border-[#DDE8EC] bg-white pl-11 pr-4 outline-none transition focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
          </div>
          {errors.email && <span className="mt-1 block text-sm text-[#DC2626]">{errors.email}</span>}
        </label>

        <label className="block">
          <span className="text-sm font-bold text-[#102033]">Password</span>
          <input type="password" value={form.password} onChange={(event) => update('password', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] bg-white px-4 outline-none transition focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
          {errors.password && <span className="mt-1 block text-sm text-[#DC2626]">{errors.password}</span>}
        </label>

        {mode === 'signup' && (
          <label className="block">
            <span className="text-sm font-bold text-[#102033]">Account type</span>
            <select value={form.accountType} onChange={(event) => update('accountType', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] bg-white px-4 outline-none transition focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15">
              {accountTypes.map((type) => <option key={type.id} value={type.id}>{type.label}</option>)}
            </select>
          </label>
        )}

        <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition duration-200 hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
          <UserPlus size={18} />
          {mode === 'signup' ? 'Create Demo Account' : 'Sign In'}
        </button>
      </form>
    </motion.section>
  );
}
