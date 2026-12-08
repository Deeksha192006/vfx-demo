import { useState } from 'react';
import { Columns2, SlidersHorizontal } from 'lucide-react';

export function BeforeAfterCompare({ beforePhoto, afterPhoto }) {
  const [mode, setMode] = useState('side-by-side'); // 'side-by-side' | 'slider'
  const [sliderPos, setSliderPos] = useState(50);

  if (!beforePhoto && !afterPhoto) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">
            Before &amp; After Photo Comparison
          </h4>
          <p className="text-xs text-slate-500">
            Visual verification of reported issue vs completed work proof
          </p>
        </div>
        {beforePhoto && afterPhoto && (
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setMode('side-by-side')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                mode === 'side-by-side'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              Side-by-Side
            </button>
            <button
              type="button"
              onClick={() => setMode('slider')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                mode === 'slider'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Drag Slider
            </button>
          </div>
        )}
      </div>

      {mode === 'side-by-side' || !beforePhoto || !afterPhoto ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 bg-red-50/70 px-3 py-1.5">
              <span className="text-xs font-semibold text-red-700">BEFORE (Reported Issue)</span>
            </div>
            {beforePhoto ? (
              <img
                src={beforePhoto}
                alt="Original issue before work"
                className="h-48 w-full object-cover sm:h-52"
              />
            ) : (
              <div className="flex h-48 items-center justify-center bg-slate-100 text-xs text-slate-400">
                No initial photo attached
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 bg-emerald-50/70 px-3 py-1.5">
              <span className="text-xs font-semibold text-emerald-700">
                AFTER (Completion Proof)
              </span>
            </div>
            {afterPhoto ? (
              <img
                src={afterPhoto}
                alt="Completed work proof"
                className="h-48 w-full object-cover sm:h-52"
              />
            ) : (
              <div className="flex h-48 items-center justify-center bg-slate-100 text-xs text-slate-400">
                Pending completion photo
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="relative h-60 w-full overflow-hidden rounded-lg border border-slate-300 bg-slate-900 select-none sm:h-72">
            <img
              src={afterPhoto}
              alt="After completion"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <img
                src={beforePhoto}
                alt="Before issue"
                className="h-full w-full object-cover"
              />
            </div>
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.6)]"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute top-1/2 left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-white shadow-md">
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </div>
            </div>
            <span className="absolute top-2.5 left-2.5 rounded-md bg-red-600/90 px-2 py-0.5 text-[11px] font-semibold text-white">
              BEFORE
            </span>
            <span className="absolute top-2.5 right-2.5 rounded-md bg-emerald-600/90 px-2 py-0.5 text-[11px] font-semibold text-white">
              AFTER
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={sliderPos}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            aria-label="Before and after comparison slider"
            className="w-full accent-blue-600 cursor-ew-resize"
          />
        </div>
      )}
    </div>
  );
}
