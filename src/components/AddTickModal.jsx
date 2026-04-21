import { useState } from 'react'

const SEND_TYPES = ['onsight', 'flash', 'redpoint', 'hangdog', 'attempt']

const sendTypeLabel = { onsight: 'Onsight', flash: 'Flash', redpoint: 'Redpoint', hangdog: 'Hangdog', attempt: 'Attempt' }

const sendTypeActive = {
  onsight:  'bg-teal-900 text-teal-300 border-teal-700',
  flash:    'bg-amber-900 text-amber-300 border-amber-700',
  redpoint: 'bg-rose-950 text-rose-300 border-rose-800',
  hangdog:  'bg-orange-950 text-orange-300 border-orange-800',
  attempt:  'bg-slate-700 text-slate-300 border-slate-600',
}

const inputCls = 'w-full bg-void-900 border border-void-700 rounded-xl px-3 py-2.5 text-sm text-earth-100 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-chalk-600 focus:border-chalk-600 transition-colors'

export default function AddTickModal({ route, onSave, onClose }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    grade: route?.grade ?? '',
    sendType: 'redpoint',
    notes: '',
  })

  function set(field, val) {
    setForm(prev => ({ ...prev, [field]: val }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSave({ routeId: route.id, routeName: route.name, areaId: route.areaId, ...form })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4">
      <div className="bg-void-800 border border-void-700 rounded-2xl w-full max-w-md shadow-2xl shadow-black/70">
        <div className="flex items-center justify-between px-5 py-4 border-b border-void-700">
          <div>
            <h2 className="font-semibold text-earth-100 text-base">Log Ascent</h2>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">{route?.name}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-earth-200 transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-void-700"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          <div>
            <label className="block text-[10px] font-semibold text-slate-500 mb-2.5 uppercase tracking-[0.2em]">Send Type</label>
            <div className="flex flex-wrap gap-2">
              {SEND_TYPES.map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => set('sendType', type)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-150 active:scale-95 ${
                    form.sendType === type
                      ? sendTypeActive[type]
                      : 'bg-void-900 text-slate-400 border-void-700 hover:border-slate-600 hover:text-earth-200'
                  }`}
                >
                  {sendTypeLabel[type]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 mb-1.5 uppercase tracking-[0.2em]">Date</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={e => set('date', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 mb-1.5 uppercase tracking-[0.2em]">Grade</label>
              <input
                type="text"
                value={form.grade}
                onChange={e => set('grade', e.target.value)}
                placeholder="5.10a"
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-slate-500 mb-1.5 uppercase tracking-[0.2em]">Notes</label>
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              rows={3}
              placeholder="Conditions, beta, partners..."
              className={`${inputCls} resize-none`}
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-void-700 text-slate-400 rounded-xl py-2.5 text-sm font-medium hover:bg-void-700 hover:text-earth-200 transition-colors active:scale-[0.98]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-chalk-700 hover:bg-chalk-600 text-earth-100 rounded-xl py-2.5 text-sm font-semibold transition-colors active:scale-[0.98] shadow-lg shadow-black/40"
            >
              Log Ascent
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
