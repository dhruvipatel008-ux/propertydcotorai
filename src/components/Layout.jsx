import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BarChart3, Building2, ClipboardCheck, CreditCard, FileSearch, FileText, History, Home, LogOut, Menu, ScanLine, Settings, Stethoscope, Wrench } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../hooks/AppContext.js';

const icons = {
  dashboard: BarChart3,
  scan: ScanLine,
  inspection: Stethoscope,
  reports: FileText,
  estimator: Wrench,
  appraisal: FileSearch,
  history: History,
  properties: Building2,
  billing: CreditCard,
  settings: Settings
};

export default function Layout() {
  const { currentUser, navigation, dataLayer, setCurrentUser } = useApp();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const signOut = async () => {
    await dataLayer.signOut();
    setCurrentUser(null);
    navigate('/');
  };

  const navContent = (
    <>
      <div className="mb-7 flex items-center gap-3 px-2">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#0B1F3A] text-white shadow-[0_14px_35px_rgba(20,184,166,0.24)]">
          <Stethoscope size={23} />
        </div>
        <div>
          <p className="font-heading text-lg font-extrabold leading-tight text-[#0B1F3A]">Property Doctor</p>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#14B8A6]">AI command</p>
        </div>
      </div>
      <nav className="space-y-1">
        {navigation.map((item) => {
          const Icon = icons[item.key] || Home;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold transition duration-200 focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20 ${isActive ? 'bg-[#0B1F3A] text-white shadow-[0_14px_35px_rgba(11,31,58,0.18)]' : 'text-[#496174] hover:bg-[#EAF7F6] hover:text-[#0B1F3A]'}`}
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="mt-auto rounded-[1.25rem] border border-[#DDE8EC] bg-[#F8FBFC] p-4">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#14B8A6]">Session</p>
        <p className="mt-1 truncate font-heading text-base font-extrabold text-[#0B1F3A]">{currentUser?.displayName || 'Guest user'}</p>
        <p className="truncate text-xs font-semibold text-[#64748B]">{currentUser?.accountType || 'Not authenticated'}</p>
        {currentUser && (
          <button type="button" onClick={signOut} className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#DDE8EC] bg-white px-3 py-2 text-sm font-bold text-[#0B1F3A] transition hover:border-[#DC2626] hover:text-[#DC2626] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
            <LogOut size={16} />
            Sign out
          </button>
        )}
      </div>
    </>
  );

  return (
    <motion.div className="min-h-screen bg-[#F6F9FB] text-[#102033]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.28 }}>
      <aside className="fixed bottom-4 left-4 top-4 hidden w-72 flex-col rounded-[2rem] border border-[#DDE8EC] bg-white/90 p-4 shadow-[0_24px_70px_rgba(15,23,42,0.08)] backdrop-blur xl:flex">
        {navContent}
      </aside>

      <header className="sticky top-0 z-40 border-b border-[#DDE8EC] bg-white/80 px-4 py-3 backdrop-blur xl:hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#0B1F3A] text-white"><Stethoscope size={20} /></div>
            <div>
              <p className="font-heading font-extrabold text-[#0B1F3A]">Property Doctor AI</p>
              <p className="text-xs text-[#64748B]">{currentUser?.displayName || 'Guest'}</p>
            </div>
          </div>
          <button type="button" onClick={() => setOpen((value) => !value)} className="grid h-11 w-11 place-items-center rounded-2xl border border-[#DDE8EC] bg-white text-[#0B1F3A] transition hover:border-[#14B8A6] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
            <Menu size={20} />
          </button>
        </div>
        {open && <div className="mt-4 flex max-h-[70vh] flex-col overflow-y-auto rounded-[1.5rem] border border-[#DDE8EC] bg-white p-4">{navContent}</div>}
      </header>

      <main className="px-4 py-5 sm:px-6 xl:ml-72 xl:px-8 xl:py-8">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>

      <div className="fixed bottom-4 right-4 z-30 hidden rounded-full border border-[#DDE8EC] bg-white/80 px-4 py-2 text-xs font-bold text-[#0B1F3A] shadow-lg backdrop-blur md:block">
        <ClipboardCheck className="mr-2 inline text-[#14B8A6]" size={15} />
        Demonstration Mode — simulated AI results
      </div>
    </motion.div>
  );
}
