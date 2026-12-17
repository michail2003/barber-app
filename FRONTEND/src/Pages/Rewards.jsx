import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Gift, Star, CalendarClock, Lock } from "lucide-react";
import { rewards_list, user_points } from "../Api/Rewards";

const Rewards = () => {
    const [rewards, setRewards] = useState([]);
    const [user, setUser] = useState({ name: '', points: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    async function fetch_rewards() {
        try {
            const user_data = await user_points();
            const rewards_data = await rewards_list();
            setUser(user_data);
            setRewards(rewards_data);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not load rewards');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetch_rewards();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
                <p className="text-sm font-semibold text-gray-400">Loading rewards...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 max-w-md">
                    <p className="text-sm font-semibold text-gray-700 mb-4">{error}</p>
                    <Link
                        to="/login/user"
                        className="inline-block px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 pb-28 md:pb-8 font-sans">

            {/* User points */}
            <div className="bg-indigo-700 p-6 md:p-8 rounded-3xl shadow-lg mb-8 flex items-center justify-between gap-4">
                <div>
                    <p className="text-[10px] font-bold text-indigo-200 uppercase">Your points</p>
                    <h3 className="text-4xl md:text-5xl font-black text-white">{user.points}</h3>
                    <p className="text-sm font-semibold text-indigo-200 mt-1">{user.name}</p>
                </div>
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                    <Star className="w-7 h-7 md:w-8 md:h-8 text-white" fill="currentColor" />
                </div>
            </div>

            {/* Title */}
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-800 text-xl">Available Rewards</h2>
                <span className="text-[11px] font-bold uppercase tracking-wide text-gray-400">
                    {rewards.length} rewards
                </span>
            </div>

            {/* Rewards */}
            {rewards.length === 0 ? (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-sm font-semibold text-gray-400">
                    No rewards available right now.
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {rewards.map((reward) => {
                        const unlocked = user.points >= reward.min_points;
                        const percent = unlocked ? 100 : (user.points / reward.min_points) * 100;

                        return (
                            <div
                                key={reward._id}
                                className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden"
                            >
                                {/* Cover: photo or gift icon */}
                                <div className="relative h-40 bg-indigo-50 flex items-center justify-center">
                                    {reward.photo ? (
                                        <img src={reward.photo} alt={reward.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <Gift className="w-10 h-10 text-indigo-300" />
                                    )}
                                    <span className="absolute top-3 right-3 px-3 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wide bg-white/90 text-indigo-700 shadow-sm">
                                        {reward.min_points} pts
                                    </span>
                                </div>

                                <div className="p-5 flex flex-col flex-1">
                                    <h3 className="font-bold text-gray-800 text-lg">{reward.name}</h3>
                                    <p className="text-sm text-gray-500 mt-1 mb-4">{reward.description}</p>

                                    <div className="mt-auto">
                                        {/* Progress */}
                                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                                            <div
                                                className="h-full bg-indigo-600 rounded-full transition-all"
                                                style={{ width: `${percent}%` }}
                                            />
                                        </div>

                                        <div className="flex items-center justify-between text-xs">
                                            {unlocked ? (
                                                <span className="font-bold text-indigo-600">Unlocked</span>
                                            ) : (
                                                <span className="flex items-center gap-1 font-semibold text-gray-400">
                                                    <Lock className="w-3 h-3" />
                                                    {reward.min_points - user.points} more points
                                                </span>
                                            )}

                                            <span className="flex items-center gap-1 font-semibold text-gray-400">
                                                <CalendarClock className="w-3 h-3" />
                                                {reward.expiration_date
                                                    ? new Date(reward.expiration_date).toLocaleDateString()
                                                    : 'Lifetime'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Rewards;
