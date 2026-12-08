import { useRef, useState } from 'react';
import { Camera, Sparkles, Trash2, Upload } from 'lucide-react';
import { compressImageFile, getCategorySamplePhotos } from '../utils/imageHelpers';

export function PhotoUploadControl({
  label = 'Upload Photo',
  value,
  onChange,
  category = 'General Maintenance',
  sampleMode = 'before', // 'before' | 'after'
  required = false,
  helperText,
}) {
  const uploadInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const compressed = await compressImageFile(file);
      onChange(compressed);
    } catch {
      setError('Could not process image. Please choose a valid PNG/JPG.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleUseDemoSample = () => {
    const photos = getCategorySamplePhotos(category);
    onChange(sampleMode === 'after' ? photos.after : photos.before);
    setError('');
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          {label} {required && <span className="text-red-600">*</span>}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        )}
      </div>

      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <img src={value} alt={label} className="h-44 w-full object-cover sm:h-52" />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2">
            <span className="text-xs font-medium text-emerald-700">Photo ready for submission</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Replace
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-4 text-center transition hover:border-blue-400 hover:bg-blue-50/30">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => uploadInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
            >
              <Upload className="h-3.5 w-3.5" />
              {busy ? 'Processing...' : 'Upload Image'}
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              <Camera className="h-3.5 w-3.5 text-blue-600" />
              Capture Camera
            </button>

            <button
              type="button"
              onClick={handleUseDemoSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
              title="Insert realistic studio demo photo instantly"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Use Demo {sampleMode === 'after' ? 'After' : 'Issue'} Photo
            </button>
          </div>
          {helperText && <p className="mt-2 text-xs text-slate-500">{helperText}</p>}
        </div>
      )}

      {error && <p className="text-xs font-medium text-red-600">{error}</p>}

      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
        className="hidden"
      />
    </div>
  );
}
