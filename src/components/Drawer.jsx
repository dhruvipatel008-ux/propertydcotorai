import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export default function Drawer({ open, title, eyebrow, children, footer, onClose, size = 'md' }) {
  const width = size === 'lg' ? 'max-w-2xl' : 'max-w-md';

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.button
            type="button"
            aria-label="Close drawer backdrop"
            className="absolute inset-0 bg-[#0B1F3A]/35 backdrop-blur-[2px]"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            className={`absolute right-0 top-0 flex h-full w-full ${width} flex-col overflow-hidden bg-white shadow-[-30px_0_80px_rgba(15,23,42,0.18)]`}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="sticky top-0 z-10 border-b border-[#DDE8EC] bg-white/95 px-6 py-5 backdrop-blur">
              <div className="flex items-start justify-between gap-4">
                <div>
                  {eyebrow && <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#14B8A6]">{eyebrow}</p>}
                  <h2 className="mt-1 font-heading text-2xl font-extrabold text-[#0B1F3A]">{title}</h2>
                </div>
                <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-2xl border border-[#DDE8EC] text-[#0B1F3A] transition duration-200 hover:border-[#14B8A6] hover:bg-[#EAF7F6] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
                  <X size={20} />
                </button>
              </div>
            </header>
            <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
            {footer && <footer className="sticky bottom-0 border-t border-[#DDE8EC] bg-white/95 px-6 py-4 backdrop-blur">{footer}</footer>}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
