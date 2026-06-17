import React, { useEffect, useState } from 'react';
import { getMoods, createMood, updateMood, deleteMood } from '../services/mood';

const MOODS = ['😀 Great', '🙂 Good', '😐 Okay', '😕 Meh', '😞 Bad'];

function Mood() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ id: null, mood: MOODS[1], energy: 5, stress: 5, sleep: 5, notes: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMoods();
  }, []);

  const loadMoods = async () => {
    try {
      setLoading(true);
      const moods = await getMoods();
      setItems(moods);
    } catch (error) {
      console.error('Failed to load moods:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => setForm({ id: null, mood: MOODS[1], energy: 5, stress: 5, sleep: 5, notes: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (form.id) {
        await updateMood(form.id, {
          mood: form.mood,
          energy: form.energy,
          stress: form.stress,
          sleep: form.sleep,
          notes: form.notes,
          date: new Date().toISOString().split('T')[0]
        });
      } else {
        await createMood({
          mood: form.mood,
          energy: form.energy,
          stress: form.stress,
          sleep: form.sleep,
          notes: form.notes,
          date: new Date().toISOString().split('T')[0]
        });
      }
      await loadMoods();
      resetForm();
    } catch (error) {
      console.error('Failed to save mood:', error);
    }
  };

  const editItem = (it) => setForm({ id: it.id, mood: it.mood, energy: it.energy, stress: it.stress, sleep: it.sleep, notes: it.notes || '' });
  const removeItem = async (id) => {
    try {
      await deleteMood(id);
      await loadMoods();
    } catch (error) {
      console.error('Failed to delete mood:', error);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="glass-card p-5">
          <h2 className="text-xl font-semibold gradient-text mb-4">Mood</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-black dark:text-white/80 mb-1">Mood</label>
              <select value={form.mood} onChange={(e)=>setForm(f=>({ ...f, mood: e.target.value }))} className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-3 py-2 text-black dark:text-white">
                {MOODS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-black dark:text-white/80 mb-1">Energy (1-10)</label>
              <input type="number" min="1" max="10" value={form.energy} onChange={(e)=>setForm(f=>({ ...f, energy: Number(e.target.value) }))} className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-3 py-2 text-black dark:text-white" />
            </div>
            <div>
              <label className="block text-black dark:text-white/80 mb-1">Stress (1-10)</label>
              <input type="number" min="1" max="10" value={form.stress} onChange={(e)=>setForm(f=>({ ...f, stress: Number(e.target.value) }))} className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-3 py-2 text-black dark:text-white" />
            </div>
            <div>
              <label className="block text-black dark:text-white/80 mb-1">Sleep (1-10)</label>
              <input type="number" min="1" max="10" value={form.sleep} onChange={(e)=>setForm(f=>({ ...f, sleep: Number(e.target.value) }))} className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-3 py-2 text-black dark:text-white" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-black dark:text-white/80 mb-1">Notes</label>
              <input value={form.notes} onChange={(e)=>setForm(f=>({ ...f, notes: e.target.value }))} className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-3 py-2 text-black dark:text-white" />
            </div>
            <div className="md:col-span-4">
              <button className="btn-primary w-full">{form.id ? 'Update Entry' : 'Add Entry'}</button>
            </div>
          </form>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-lg font-semibold gradient-text mb-3">Journal</h3>
          <div className="space-y-3">
            {loading && <div className="text-black dark:text-white/70">Loading mood entries...</div>}
            {!loading && items.length === 0 && <div className="text-black dark:text-white/70">No entries yet.</div>}
            {!loading && items.map(it => (
              <div key={it.id} className="flex flex-col md:flex-row md:items-center md:justify-between bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-3 gap-2">
                <div className="text-black dark:text-white/90">
                  <div className="font-semibold">{it.mood} · Energy: {it.energy}/10 · Stress: {it.stress}/10 · Sleep: {it.sleep}/10</div>
                  <div className="text-black/70 dark:text-white/70 text-sm">{new Date(it.date).toLocaleString()} {it.notes ? `· ${it.notes}` : ''}</div>
                </div>
                <div className="flex gap-2">
                  <button className="btn-secondary" onClick={()=>editItem(it)}>Edit</button>
                  <button className="btn-secondary" onClick={()=>removeItem(it.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Mood;


