import { useEffect, useRef, useState } from 'react';
import { Camera, FileVideo, Image, Loader2, UploadCloud, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { acceptedTypes } from '../hooks/useSupabase.js';

const propertyTypes = ['Apartment', 'Villa', 'Townhouse', 'Penthouse', 'Office', 'Retail'];

export default function UploadScanner({ onSubmit, currentUser }) {
  const firstRef = useRef(null);
  const fileRef = useRef(null);
  const cameraRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [files, setFiles] = useState([]);
  const [form, setForm] = useState({
    name: '',
    location: '',
    propertyType: 'Apartment',
    sizeSqft: '',
    rooms: '',
    age: '',
    notes: ''
  });

  useEffect(() => {
    firstRef.current?.focus();
  }, []);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const addFiles = (list, camera = false) => {
    const incoming = Array.from(list || []);
    const invalid = incoming.find((file) => !acceptedTypes.includes(file.type));
    if (invalid) {
      toast.error(camera ? 'Camera capture could not be added.' : 'Unsupported file type. Please upload property photos or videos.');
      return;
    }
    const mapped = incoming.map((file) => ({
      file,
      name: file.name,
      type: file.type,
      size: file.size,
      previewUrl: URL.createObjectURL(file),
      kind: file.type.startsWith('video') ? 'video' : 'image'
    }));
    if (mapped.some((file) => file.size > 50 * 1024 * 1024)) {
      toast('Files above 50MB are displayed as demo metadata only.');
    }
    setFiles((current) => [...current, ...mapped]);
    setErrors((current) => ({ ...current, files: undefined }));
  };

  const removeFile = (name) => {
    setFiles((current) => current.filter((file) => file.name !== name));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Property name is required.';
    if (!form.location.trim()) next.location = 'Location is required.';
    if (!form.propertyType) next.propertyType = 'Property type is required.';
    if (Number(form.sizeSqft) <= 0) next.sizeSqft = 'Size must be greater than 0.';
    if (Number(form.rooms) < 0 || form.rooms === '') next.rooms = 'Rooms must be 0 or greater.';
    if (files.length < 1) next.files = 'Upload at least one property photo or video.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) {
      toast.error('Please complete required property details and upload at least one supported file.');
      return;
    }
    setLoading(true);
    try {
      await onSubmit({ ...form, files, userId: currentUser?.id });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <div className="rounded-[1.5rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <p className="mb-5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#14B8A6]">Property details</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className="text-sm font-bold text-[#102033]">Property name</span>
            <input ref={firstRef} value={form.name} onChange={(event) => update('name', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none transition focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" placeholder="Marina Gate Penthouse" />
            {errors.name && <span className="mt-1 block text-sm text-[#DC2626]">{errors.name}</span>}
          </label>
          <label>
            <span className="text-sm font-bold text-[#102033]">Location</span>
            <input value={form.location} onChange={(event) => update('location', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none transition focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" placeholder="Dubai Marina" />
            {errors.location && <span className="mt-1 block text-sm text-[#DC2626]">{errors.location}</span>}
          </label>
          <label>
            <span className="text-sm font-bold text-[#102033]">Property type</span>
            <select value={form.propertyType} onChange={(event) => update('propertyType', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] bg-white px-4 outline-none transition focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15">
              {propertyTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
          <label>
            <span className="text-sm font-bold text-[#102033]">Size in square feet</span>
            <input type="number" value={form.sizeSqft} onChange={(event) => update('sizeSqft', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none transition focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
            {errors.sizeSqft && <span className="mt-1 block text-sm text-[#DC2626]">{errors.sizeSqft}</span>}
          </label>
          <label>
            <span className="text-sm font-bold text-[#102033]">Number of rooms</span>
            <input type="number" value={form.rooms} onChange={(event) => update('rooms', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none transition focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
            {errors.rooms && <span className="mt-1 block text-sm text-[#DC2626]">{errors.rooms}</span>}
          </label>
          <label>
            <span className="text-sm font-bold text-[#102033]">Property age</span>
            <input type="number" value={form.age} onChange={(event) => update('age', event.target.value)} className="mt-2 min-h-12 w-full rounded-2xl border border-[#DDE8EC] px-4 outline-none transition focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" />
          </label>
          <label className="sm:col-span-2">
            <span className="text-sm font-bold text-[#102033]">Inspection notes</span>
            <textarea value={form.notes} onChange={(event) => update('notes', event.target.value)} className="mt-2 min-h-28 w-full rounded-2xl border border-[#DDE8EC] px-4 py-3 outline-none transition focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15" placeholder="Add rooms, observed concerns, tenancy context, or buyer questions." />
          </label>
        </div>
      </div>

      <div className="rounded-[1.5rem] border border-[#DDE8EC] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <p className="mb-5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#14B8A6]">Upload photos and videos</p>
        <motion.div
          onDragOver={(event) => {
            event.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDrag(false);
            addFiles(event.dataTransfer.files);
          }}
          animate={drag ? { scale: 1.01 } : { scale: 1 }}
          className={`rounded-[1.5rem] border-2 border-dashed p-7 text-center transition ${drag ? 'border-[#14B8A6] bg-[#EAF7F6]' : 'border-[#DDE8EC] bg-[#F8FBFC]'}`}
        >
          <UploadCloud className="mx-auto text-[#14B8A6]" size={42} />
          <h3 className="mt-3 font-heading text-xl font-extrabold text-[#0B1F3A]">Drag property media here</h3>
          <p className="mt-2 text-sm text-[#64748B]">Supports JPEG, PNG, WebP, MP4, WebM, and QuickTime demo uploads.</p>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
              <UploadCloud size={18} />
              Upload Files
            </button>
            <button type="button" onClick={() => cameraRef.current?.click()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-[#0B1F3A] bg-white px-5 py-3 font-bold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
              <Camera size={18} />
              Capture from Camera
            </button>
          </div>
          <input ref={fileRef} type="file" multiple accept={acceptedTypes.join(',')} className="hidden" onChange={(event) => addFiles(event.target.files)} />
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(event) => addFiles(event.target.files, true)} />
        </motion.div>
        {errors.files && <div className="mt-4 rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm font-semibold text-[#991B1B]">{errors.files}</div>}

        <div className="mt-5 grid gap-3">
          {files.map((file) => (
            <div key={file.name} className="flex items-center gap-3 rounded-2xl border border-[#DDE8EC] bg-white p-3">
              <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#EAF7F6] text-[#0B1F3A]">
                {file.kind === 'video' ? <FileVideo size={22} /> : <img src={file.previewUrl} alt={file.name} className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#102033]">{file.name}</p>
                <p className="text-xs text-[#64748B]">{file.type}</p>
              </div>
              <button type="button" onClick={() => removeFile(file.name)} className="grid h-10 w-10 place-items-center rounded-xl border border-[#DDE8EC] text-[#64748B] transition hover:border-[#DC2626] hover:text-[#DC2626] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20">
                <X size={17} />
              </button>
            </div>
          ))}
          {files.length === 0 && (
            <div className="rounded-2xl border border-[#DDE8EC] bg-[#F6F9FB] p-4 text-sm text-[#64748B]">
              <Image className="mb-2 text-[#14B8A6]" size={22} />
              No media selected yet. Add at least one supported image or video.
            </div>
          )}
        </div>

        <button type="submit" disabled={loading} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0B1F3A] px-5 py-3 font-bold text-white transition duration-200 hover:shadow-[0_14px_35px_rgba(20,184,166,0.24)] focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/20 disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? <Loader2 size={18} className="animate-spin" /> : <UploadCloud size={18} />}
          Analyse My Property
        </button>
      </div>
    </form>
  );
}
