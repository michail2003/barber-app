import axios from 'axios';
const API_Rewards = 'http://localhost:5000/rewards';

async function rewards_list() {
    try {
        const response = await axios.get(`${API_Rewards}/list`);
        return response.data;
    } catch (error) {
        console.error('Error fetching rewards:', error);
        throw error;
    }
}

async function user_points() {
    try {
        const response = await axios.get(`${API_Rewards}/user-points`);
        return response.data;
    } catch (error) {
        console.error('Error fetching user points:', error);
        throw error;
    }
}

async function add_reward(reward_data) {
    try {
        const response = await axios.post(`${API_Rewards}/add`, reward_data);
        return response.data;
    } catch (error) {
        console.error('Error adding reward:', error);
        throw error;
    }
}

async function edit_reward(rewardID, reward_data) {
    try {
        const response = await axios.patch(`${API_Rewards}/edit/${rewardID}`, reward_data);
        return response.data;
    } catch (error) {
        console.error('Error editing reward:', error);
        throw error;
    }
}

export { rewards_list, user_points, add_reward, edit_reward };
