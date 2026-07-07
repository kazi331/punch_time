import { AlertCircle, Calculator, Clock, History, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "preact/hooks";


interface TimeSlot {
  id: string;
  start: string;
  end: string;
}

export default function App() {
  const [slots, setSlots] = useState<TimeSlot[]>([
    { id: crypto.randomUUID(), start: '09:00', end: '17:00' }
  ]);

  const addSlot = () => {
    const lastSlot = slots[slots.length - 1];
    let nextStart = '09:00';
    let nextEnd = '17:00';

    if (lastSlot && lastSlot.end) {
      // Suggest a start time 1 hour after the last end time
      const [hours, minutes] = lastSlot.end.split(':').map(Number);
      const nextH = (hours + 1) % 24;
      nextStart = `${nextH.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
      const nextEH = (nextH + 1) % 24;
      nextEnd = `${nextEH.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }

    setSlots([...slots, { id: crypto.randomUUID(), start: nextStart, end: nextEnd }]);
  };

  const removeSlot = (id: string) => {
    if (slots.length > 1) {
      setSlots(slots.filter(slot => slot.id !== id));
    }
  };

  const updateSlot = (id: string, field: 'start' | 'end', value: string) => {
    setSlots(slots.map(slot => slot.id === id ? { ...slot, [field]: value } : slot));
  };

  const timeToMinutes = (time: string) => {
    if (!time) return 0;
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const formatDuration = (totalMinutes: number) => {
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return `${h}h ${m}m`;
  };

  const calculations = useMemo(() => {
    let totalWorkMinutes = 0;
    const sortedSlots = [...slots].sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    sortedSlots.forEach(slot => {
      const start = timeToMinutes(slot.start);
      const end = timeToMinutes(slot.end);
      if (end > start) {
        totalWorkMinutes += (end - start);
      } else if (slot.end && slot.start) {
        // Handle overnight shifts if needed, but for now assume same day
        // totalWorkMinutes += (1440 - start) + end;
      }
    });

    let totalBreakMinutes = 0;
    for (let i = 0; i < sortedSlots.length - 1; i++) {
      const currentEnd = timeToMinutes(sortedSlots[i].end);
      const nextStart = timeToMinutes(sortedSlots[i + 1].start);
      if (nextStart > currentEnd) {
        totalBreakMinutes += (nextStart - currentEnd);
      }
    }

    const firstStart = sortedSlots.length > 0 ? timeToMinutes(sortedSlots[0].start) : 0;
    const lastEnd = sortedSlots.length > 0 ? timeToMinutes(sortedSlots[sortedSlots.length - 1].end) : 0;
    const totalSpan = lastEnd > firstStart ? lastEnd - firstStart : 0;

    return {
      work: totalWorkMinutes,
      break: totalBreakMinutes,
      span: totalSpan
    };
  }, [slots]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-200">
              <Clock size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">PunchTime</h1>
          </div>
          <div className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <div className="grid gap-8">

          {/* Summary Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Work Duration</p>
              <p className="text-3xl font-black text-indigo-600">{formatDuration(calculations.work)}</p>
              <div className="mt-4 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 transition-all duration-500"
                  style={{ width: `${Math.min(100, (calculations.work / 480) * 100)}%` }}
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Break Time</p>
              <p className="text-3xl font-black text-amber-500">{formatDuration(calculations.break)}</p>
              <div className="mt-4 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-500"
                  style={{ width: `${Math.min(100, (calculations.break / 60) * 100)}%` }}
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Total Span</p>
              <p className="text-3xl font-black text-slate-700">{formatDuration(calculations.span)}</p>
              <p className="text-[10px] text-slate-400 mt-2 italic">First punch to last punch</p>
            </motion.div>
          </section>

          {/* Slots Section */}
          <section className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <History size={18} className="text-slate-400" />
                <h2 className="font-bold text-slate-700">Punch Intervals</h2>
              </div>
              <button
                onClick={addSlot}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition-all active:scale-95 shadow-lg shadow-indigo-100"
              >
                <Plus size={16} />
                Add Slot
              </button>
            </div>

            <div className="p-8">
              <div className="space-y-4">
                <AnimatePresence initial={false}>
                  {slots.map((slot, index) => {
                    const isInvalid = slot.start && slot.end && timeToMinutes(slot.end) <= timeToMinutes(slot.start);

                    return (
                      <motion.div
                        key={slot.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className={`group flex flex-col md:flex-row items-center gap-4 p-4 rounded-2xl transition-all ${isInvalid
                          ? 'bg-rose-50 border border-rose-200'
                          : 'bg-slate-50 border border-slate-100 hover:border-indigo-200 hover:bg-white'
                          }`}
                      >
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${isInvalid ? 'bg-rose-200 text-rose-600' : 'bg-slate-200 text-slate-500'
                          }`}>
                          {index + 1}
                        </div>

                        <div className="flex-1 grid grid-cols-2 gap-4 w-full">
                          <div className="space-y-1">
                            <label className={`text-[10px] font-bold uppercase tracking-widest ml-1 ${isInvalid ? 'text-rose-400' : 'text-slate-400'
                              }`}>Sign In</label>
                            <input
                              type="time"
                              value={slot.start}
                              onChange={(e) => updateSlot(slot.id, 'start', e.target.value)}
                              className={`w-full bg-white border rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 transition-all ${isInvalid
                                ? 'border-rose-200 focus:ring-rose-500/20 focus:border-rose-500'
                                : 'border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500'
                                }`}
                            />
                          </div>
                          <div className="space-y-1">
                            <label className={`text-[10px] font-bold uppercase tracking-widest ml-1 ${isInvalid ? 'text-rose-400' : 'text-slate-400'
                              }`}>Sign Out</label>
                            <input
                              type="time"
                              value={slot.end}
                              onChange={(e) => updateSlot(slot.id, 'end', e.target.value)}
                              className={`w-full bg-white border rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 transition-all ${isInvalid
                                ? 'border-rose-200 focus:ring-rose-500/20 focus:border-rose-500'
                                : 'border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500'
                                }`}
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
                          <div className={`px-3 py-1 rounded-lg text-xs font-bold min-w-[70px] text-center ${isInvalid ? 'bg-rose-100 text-rose-600' : 'bg-indigo-50 text-indigo-600'
                            }`}>
                            {isInvalid ? 'Invalid' : formatDuration(Math.max(0, timeToMinutes(slot.end) - timeToMinutes(slot.start)))}
                          </div>
                          <button
                            onClick={() => removeSlot(slot.id)}
                            disabled={slots.length === 1}
                            className={`p-2.5 rounded-xl transition-all disabled:opacity-30 disabled:hover:bg-transparent ${isInvalid ? 'text-rose-400 hover:text-rose-600 hover:bg-rose-100' : 'text-slate-400 hover:text-rose-500 hover:bg-rose-50'
                              }`}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {slots.some(s => s.start && s.end && timeToMinutes(s.end) <= timeToMinutes(s.start)) && (
                <div className="mt-6 flex items-center gap-3 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600">
                  <AlertCircle size={20} />
                  <p className="text-sm font-medium">Check your timestamps. Sign-out must be after sign-in.</p>
                </div>
              )}
            </div>
          </section>

          {/* Detailed Results */}
          <section className="bg-slate-900 rounded-[2rem] p-8 text-white shadow-2xl shadow-indigo-200/20">
            <div className="flex items-center gap-3 mb-8">
              <Calculator size={20} className="text-indigo-400" />
              <h2 className="text-lg font-bold">Detailed Analysis</h2>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between items-end border-b border-slate-800 pb-4">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Productive Time</p>
                  <p className="text-slate-300 text-sm">Actual hours spent working</p>
                </div>
                <p className="text-2xl font-black text-white">{formatDuration(calculations.work)}</p>
              </div>

              <div className="flex justify-between items-end border-b border-slate-800 pb-4">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Unproductive Time</p>
                  <p className="text-slate-300 text-sm">Total duration of breaks</p>
                </div>
                <p className="text-2xl font-black text-amber-400">{formatDuration(calculations.break)}</p>
              </div>

              <div className="flex justify-between items-end pt-2">
                <div>
                  <p className="text-indigo-400 text-xs font-bold uppercase tracking-widest mb-1">Efficiency Ratio</p>
                  <p className="text-slate-300 text-sm">Work vs Total Span</p>
                </div>
                <p className="text-2xl font-black text-indigo-400">
                  {calculations.span > 0 ? Math.round((calculations.work / calculations.span) * 100) : 0}%
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="max-w-3xl mx-auto px-6 py-12 text-center">
        <p className="text-slate-400 text-xs font-medium">
          Designed for precision. Built for productivity by <a target="_blank" href="https://github.com/kazi331">Shariful I.</a>
        </p>
      </footer>
    </div>
  );
}
