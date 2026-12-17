const express = require('express');
const router = express.Router();
const Reward = require('../models/rewards');
const User = require('../models/User');
const { authMiddleware, allowRoles } = require('../middleware/auth_middleware');
const { checkImageFormat, uploadSize, uploadRateLimit } = require('../middleware/media_middleware');
const { uploadImage } = require('../media_upload');
const { find_in_db } = require('../global_functions');

// active rewards that are not expired yet (today < expiration_date)
// or without expiration_date (lifetime rewards)
router.get('/list/', authMiddleware, async (req, res) => {
    try {
        const rewards = await Reward.find({
            active: true,
            $or: [
                { expiration_date: { $gt: new Date() } },
                { expiration_date: null }
            ]
        });

        return res.status(200).json(rewards);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

// points and name of the logged user (id comes from the token)
router.get('/user-points/', authMiddleware, async (req, res) => {
    try {
        //getting user id from middleware
        const id = req.user.user_id || req.user.id;

        //finding user existence in db
        const user = await find_in_db(User, id, res, 'User not Found');
        if (!user) return;

        return res.status(200).json({
            name: user.name,
            points: user.points
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

// admin adds a new reward (photo is optional)
router.post('/add/',
    authMiddleware,
    allowRoles('admin'),
    uploadRateLimit,
    uploadSize.fields([{ name: 'photo', maxCount: 1 }]),
    checkImageFormat,
    async (req, res) => {
        try {
            const { name, min_points, description, active, expiration_date } = req.body;

            if (!name || !description || min_points === undefined) {
                return res.status(400).json({ message: 'name, description and min_points are required' });
            }

            // new Reward() gives us the _id before saving, used as photo name in cloudinary
            const reward = new Reward({ name, min_points, description, active, expiration_date });

            if (req.files?.photo) {
                const uploadResult = await uploadImage(`fringo/rewards/${reward._id}`, req.files.photo[0].buffer, 'fringo/rewards');

                if (!uploadResult) {
                    return res.status(400).json({ message: 'Image upload failed' });
                }

                reward.photo = uploadResult.url;
            }

            await reward.save();

            return res.status(201).json({ message: 'Reward created', reward });
        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
);

// admin edits a reward (only the fields sent in body are changed)
router.patch('/edit/:rewardID/',
    authMiddleware,
    allowRoles('admin'),
    uploadRateLimit,
    uploadSize.fields([{ name: 'photo', maxCount: 1 }]),
    checkImageFormat,
    async (req, res) => {
        try {
            const { rewardID } = req.params;
            const { name, min_points, description, active, expiration_date } = req.body;
            let photo;

            //finding reward existence in db
            const exists = await find_in_db(Reward, rewardID, res, 'Reward not Found');
            if (!exists) return;

            // new photo replaces the old one in cloudinary (same public id)
            if (req.files?.photo) {
                const uploadResult = await uploadImage(`fringo/rewards/${rewardID}`, req.files.photo[0].buffer, 'fringo/rewards');

                if (!uploadResult) {
                    return res.status(400).json({ message: 'Image upload failed' });
                }

                photo = uploadResult.url;
            }

            const reward = await Reward.findByIdAndUpdate(
                rewardID,
                { name, min_points, description, active, expiration_date, photo },
                { new: true, runValidators: true }
            );

            return res.status(200).json({ message: 'Reward updated', reward });
        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
);

module.exports = router;
