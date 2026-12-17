const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Store = require('../models/store');
const Shop = require('../models/Shop');
const { authMiddleware, allowRoles } = require('../middleware/auth_middleware');
const { checkImageFormat, uploadSize, uploadRateLimit } = require('../middleware/media_middleware');
const { uploadImage } = require('../media_upload');
const { find_in_db } = require('../global_functions');

// form-data sends every field as a string, so numbers are checked by hand
// (only the fields that were sent are checked)
function checkNumbers(quantity, price) {
    if (quantity !== undefined) {
        const q = Number(quantity);
        if (String(quantity).trim() === '' || !Number.isInteger(q) || q < 0) {
            return 'quantity must be a whole number, 0 or more';
        }
    }
    if (price !== undefined) {
        const p = Number(price);
        if (String(price).trim() === '' || Number.isNaN(p) || p < 0) {
            return 'price must be a number, 0 or more';
        }
    }
    return null;
}

// products of a shop for everyone (no login needed, same as the shop page)
// only products in stock (quantity >= 1) are shown
router.get('/products/:shopID/', async (req, res) => {
    try {
        const { shopID } = req.params;

        if (!mongoose.Types.ObjectId.isValid(shopID)) {
            return res.status(400).json({ message: 'Invalid id' });
        }

        const products = await Store.find({
            barbershop: shopID,
            quantity: { $gte: 1 }
        });

        return res.status(200).json(products);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

// all products of the logged barber admin's shop, out of stock ones too (quantity 0),
// so the admin can still find them and restock them
router.get('/my-products/', authMiddleware, allowRoles('barber_admin'), async (req, res) => {
    try {
        const products = await Store.find({ barbershop: req.user.shop }).sort({ quantity: -1 });

        return res.status(200).json(products);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

// barber admin adds a product to their own shop (photo is optional)
// shop id comes from the token (the same value the frontend keeps in localStorage 'shop'),
// so the frontend does not send it and an admin cannot add products to another shop
router.post('/add/',
    authMiddleware,
    allowRoles('barber_admin'),
    uploadRateLimit,
    uploadSize.fields([{ name: 'photo', maxCount: 1 }]),
    checkImageFormat,
    async (req, res) => {
        try {
            const { Product_name, quantity, description, price } = req.body;

            if (!Product_name || quantity === undefined || price === undefined) {
                return res.status(400).json({ message: 'Product_name, quantity and price are required' });
            }

            const numberError = checkNumbers(quantity, price);
            if (numberError) {
                return res.status(400).json({ message: numberError });
            }

            //finding shop existence in db
            const shop = await find_in_db(Shop, req.user.shop, res, 'Shop not Found');
            if (!shop) return;

            // new Store() gives us the _id before saving, used as photo name in cloudinary
            const product = new Store({
                barbershop: shop._id,
                Product_name,
                quantity,
                description,
                price
            });

            if (req.files?.photo) {
                const uploadResult = await uploadImage(`fringo/${shop._id}/store/${product._id}`, req.files.photo[0].buffer, `fringo/shops/${shop._id}/store`);

                if (!uploadResult) {
                    return res.status(400).json({ message: 'Image upload failed' });
                }

                product.photo = uploadResult.url;
            }

            await product.save();

            return res.status(201).json({ message: 'Product created', product });
        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
);

// barber admin edits a product of their own shop (only the fields sent in body are changed)
// setting quantity to 0 hides the product from the shop page
router.patch('/edit/:productID/',
    authMiddleware,
    allowRoles('barber_admin'),
    uploadRateLimit,
    uploadSize.fields([{ name: 'photo', maxCount: 1 }]),
    checkImageFormat,
    async (req, res) => {
        try {
            const { productID } = req.params;
            const { Product_name, quantity, description, price } = req.body;
            let photo;

            if (Product_name !== undefined && !String(Product_name).trim()) {
                return res.status(400).json({ message: 'Product_name cannot be empty' });
            }

            const numberError = checkNumbers(quantity, price);
            if (numberError) {
                return res.status(400).json({ message: numberError });
            }

            //finding product existence in db
            const exists = await find_in_db(Store, productID, res, 'Product not Found');
            if (!exists) return;

            // the product must belong to the shop of the logged barber admin
            if (exists.barbershop.toString() !== String(req.user.shop)) {
                return res.status(403).json({ message: 'This product does not belong to your shop' });
            }

            // new photo replaces the old one in cloudinary (same public id)
            if (req.files?.photo) {
                const uploadResult = await uploadImage(`fringo/${exists.barbershop}/store/${productID}`, req.files.photo[0].buffer, `fringo/shops/${exists.barbershop}/store`);

                if (!uploadResult) {
                    return res.status(400).json({ message: 'Image upload failed' });
                }

                photo = uploadResult.url;
            }

            // barbershop is never taken from the body, so a product cannot be moved to another shop
            const product = await Store.findByIdAndUpdate(
                productID,
                { Product_name, quantity, description, price, photo },
                { new: true, runValidators: true }
            );

            return res.status(200).json({ message: 'Product updated', product });
        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
);

module.exports = router;
