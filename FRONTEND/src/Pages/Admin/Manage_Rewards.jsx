import { useState, useEffect } from "react";
import { Gift, Pencil, ImagePlus } from "lucide-react";
import { rewards_list, add_reward, edit_reward } from "../../Api/Rewards";

const empty_form = { name: '', description: '', min_points: '', expiration_date: '', active: true, photo: null };

const label_style = "block text-[11px] font-bold uppercase tracking-wide text-gray-400 mb-1.5";
const input_style = "w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all";

const Manage_Rewards = () => {
    const [rewards, setRewards] = useState([]);
    const [form, setForm] = useState(empty_form);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState(null);
    const [preview, setPreview] = useState(null);

    function load_rewards() {
        rewards_list()
            .then(setRewards)
            .catch(() => setMessage({ text: 'Could not load rewards', ok: false }));
    }

    useEffect(() => {
        load_rewards();
    }, []);

    function handle_change(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    function handle_photo(e) {
        const file = e.target.files[0];
        if (!file) return;
        setForm({ ...form, photo: file });
        setPreview(URL.createObjectURL(file));
        e.target.value = ''; // lets the admin pick the same file again
    }

    function start_edit(reward) {
        setEditingId(reward._id);
        setForm({
            name: reward.name,
            description: reward.description,
            min_points: reward.min_points,
            expiration_date: reward.expiration_date ? reward.expiration_date.slice(0, 10) : '',
            active: reward.active,
            photo: null
        });
        setPreview(reward.photo || null);
        setMessage(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function reset_form() {
        setEditingId(null);
        setForm(empty_form);
        setPreview(null);
    }

    async function handle_submit(e) {
        e.preventDefault();

        // FormData so the photo file can be sent; empty date = lifetime reward
        const data = new FormData();
        Object.entries(form).forEach(([key, value]) => {
            if (value !== null) data.append(key, value); // photo is null when no new photo is chosen
        });

        try {
            if (editingId) {
                await edit_reward(editingId, data);
                setMessage({ text: 'Reward updated', ok: true });
            } else {
                await add_reward(data);
                setMessage({ text: 'Reward added', ok: true });
            }
            reset_form();
            load_rewards();
        } catch (err) {
            setMessage({ text: err.response?.data?.message || 'Something went wrong', ok: false });
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 pb-28 md:pb-8 font-sans">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 md:gap-8">

                {/* Form */}
                <form
                    onSubmit={handle_submit}
                    className="lg:col-span-2 lg:sticky lg:top-24 self-start bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-5"
                >
                    <div>
                        <h2 className="font-bold text-gray-800 text-xl">{editingId ? 'Edit Reward' : 'New Reward'}</h2>
                        <p className="text-sm text-gray-400 mt-1">
                            {editingId ? 'Change the details and save.' : 'Create a reward users can unlock with points.'}
                        </p>
                    </div>

                    {/* Photo (optional) */}
                    <label className="block cursor-pointer">
                        <span className={label_style}>Photo (optional)</span>
                        <div className="h-36 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 hover:border-indigo-300 transition-colors flex items-center justify-center overflow-hidden">
                            {preview ? (
                                <img src={preview} alt="Reward" className="w-full h-full object-cover" />
                            ) : (
                                <span className="flex flex-col items-center gap-1 text-xs font-semibold text-gray-400">
                                    <ImagePlus className="w-6 h-6" />
                                    Upload a photo
                                </span>
                            )}
                        </div>
                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handle_photo} className="hidden" />
                    </label>

                    <div>
                        <label className={label_style}>Name</label>
                        <input name="name" value={form.name} onChange={handle_change} placeholder="Free haircut" className={input_style} required />
                    </div>

                    <div>
                        <label className={label_style}>Description</label>
                        <textarea name="description" value={form.description} onChange={handle_change} rows={3} placeholder="One free haircut at any shop" className={`${input_style} resize-none`} required />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={label_style}>Min points</label>
                            <input type="number" min="0" name="min_points" value={form.min_points} onChange={handle_change} placeholder="100" className={input_style} required />
                        </div>
                        <div>
                            <label className={label_style}>Expires</label>
                            <input type="date" name="expiration_date" value={form.expiration_date} onChange={handle_change} className={input_style} />
                        </div>
                    </div>
                    <p className="text-xs text-gray-400 -mt-3">Leave the date empty for a lifetime reward.</p>

                    {/* Active switch */}
                    <div className="flex items-center justify-between bg-gray-50 px-4 py-3 rounded-xl">
                        <span className="text-sm font-semibold text-gray-700">Active</span>
                        <button
                            type="button"
                            onClick={() => setForm({ ...form, active: !form.active })}
                            className={`w-11 h-6 p-0.5 rounded-full transition-colors cursor-pointer ${form.active ? 'bg-indigo-600' : 'bg-gray-300'}`}
                        >
                            <span className={`block w-5 h-5 bg-white rounded-full shadow transition-transform ${form.active ? 'translate-x-5' : ''}`} />
                        </button>
                    </div>

                    {message && (
                        <p className={`text-sm font-semibold ${message.ok ? 'text-indigo-600' : 'text-red-500'}`}>{message.text}</p>
                    )}

                    <div className="flex gap-3">
                        <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer">
                            {editingId ? 'Save changes' : 'Add reward'}
                        </button>
                        {editingId && (
                            <button type="button" onClick={reset_form} className="px-5 py-3 bg-gray-100 text-gray-600 text-sm font-semibold rounded-xl hover:bg-gray-200 transition-colors cursor-pointer">
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                {/* Rewards list */}
                <div className="lg:col-span-3">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-bold text-gray-800 text-xl">Rewards</h2>
                        <span className="text-[11px] font-bold uppercase tracking-wide text-gray-400">{rewards.length} rewards</span>
                    </div>

                    {rewards.length === 0 ? (
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-sm font-semibold text-gray-400">
                            No rewards yet.
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100 overflow-hidden">
                            {rewards.map((reward) => (
                                <div
                                    key={reward._id}
                                    className={`flex items-center gap-4 p-4 transition-colors ${editingId === reward._id ? 'bg-indigo-50' : ''}`}
                                >
                                    {reward.photo ? (
                                        <img src={reward.photo} alt={reward.name} className="w-10 h-10 rounded-xl object-cover shrink-0" />
                                    ) : (
                                        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                            <Gift className="w-5 h-5" />
                                        </div>
                                    )}

                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-gray-800 truncate">{reward.name}</h3>
                                        <p className="text-xs font-semibold text-gray-400">
                                            {reward.min_points} pts · {reward.expiration_date
                                                ? new Date(reward.expiration_date).toLocaleDateString()
                                                : 'Lifetime'}
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => start_edit(reward)}
                                        className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer"
                                        title="Edit reward"
                                    >
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Manage_Rewards;
