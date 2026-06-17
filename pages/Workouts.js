import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getWorkouts, createWorkout, updateWorkout, deleteWorkout } from '../services/workouts';
import Header from '../components/Header';

function Workouts() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ id: null, type: 'Run', durationMins: 30, notes: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkouts();
  }, []);

  const loadWorkouts = async () => {
    try {
      setLoading(true);
      const workouts = await getWorkouts();
      setItems(workouts);
    } catch (error) {
      console.error('Failed to load workouts:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => setForm({ id: null, type: 'Run', durationMins: 30, notes: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (form.id) {
        await updateWorkout(form.id, {
          type: form.type,
          durationMins: form.durationMins,
          notes: form.notes,
          date: new Date().toISOString().split('T')[0]
        });
      } else {
        await createWorkout({
          type: form.type,
          durationMins: form.durationMins,
          notes: form.notes,
          date: new Date().toISOString().split('T')[0]
        });
      }
      await loadWorkouts();
      
      // Dispatch event to notify DailyTasks component that workout was added
      window.dispatchEvent(new Event('workoutAdded'));
      
      resetForm();
    } catch (error) {
      console.error('Failed to save workout:', error);
    }
  };

  const editItem = (it) => setForm({ id: it.id, type: it.type, durationMins: it.durationMins, notes: it.notes || '' });
  const removeItem = async (id) => {
    try {
      await deleteWorkout(id);
      await loadWorkouts();
    } catch (error) {
      console.error('Failed to delete workout:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <Header userData={{ name: user?.name, email: user?.email }} showBackButton={true} />
        
        <div className="glass-card p-5 mt-6">
          <h2 className="text-xl font-semibold gradient-text mb-4">Workouts</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-black dark:text-white/80 mb-1">Type</label>
              <select value={form.type} onChange={(e)=>setForm(f=>({ ...f, type: e.target.value }))} className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-3 py-2 text-black dark:text-white">
                <option>Run</option>
                <option>Walk</option>
                <option>Cycling</option>
                <option>Gym</option>
                <option>Yoga</option>
              </select>
            </div>
            <div>
              <label className="block text-black dark:text-white/80 mb-1">Duration (min)</label>
              <input type="number" value={form.durationMins} onChange={(e)=>setForm(f=>({ ...f, durationMins: Number(e.target.value) }))} className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-3 py-2 text-black dark:text-white" />
            </div>
            <div className="md:col-span-4">
              <label className="block text-black dark:text-white/80 mb-1">Notes</label>
              <input value={form.notes} onChange={(e)=>setForm(f=>({ ...f, notes: e.target.value }))} className="w-full rounded-xl bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 px-3 py-2 text-black dark:text-white" />
            </div>
            <div className="md:col-span-4">
              <button className="btn-primary w-full">{form.id ? 'Update Workout' : 'Add Workout'}</button>
            </div>
          </form>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-lg font-semibold gradient-text mb-3">History</h3>
          <div className="space-y-3">
            {loading && <div className="text-black dark:text-white/70">Loading workouts...</div>}
            {!loading && items.length === 0 && <div className="text-black dark:text-white/70">No workouts yet.</div>}
            {!loading && items.map(it => (
              <div key={it.id} className="flex flex-col md:flex-row md:items-center md:justify-between bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-3 gap-2">
                <div className="text-black dark:text-white/90">
                  <div className="font-semibold">{it.type} · {it.durationMins} min</div>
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

export default Workouts;


