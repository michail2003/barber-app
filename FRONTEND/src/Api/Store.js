import axios from 'axios';
const API_Store = 'http://localhost:5000/store';

// products in stock of a shop (public)
async function shop_products(shopID) {
    try {
        const response = await axios.get(`${API_Store}/products/${shopID}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching shop products:', error);
        throw error;
    }
}

// all products of the logged barber admin's shop, out of stock included
async function my_products() {
    try {
        const response = await axios.get(`${API_Store}/my-products`);
        return response.data;
    } catch (error) {
        console.error('Error fetching my products:', error);
        throw error;
    }
}

async function add_product(product_data) {
    try {
        const response = await axios.post(`${API_Store}/add`, product_data);
        return response.data;
    } catch (error) {
        console.error('Error adding product:', error);
        throw error;
    }
}

async function edit_product(productID, product_data) {
    try {
        const response = await axios.patch(`${API_Store}/edit/${productID}`, product_data);
        return response.data;
    } catch (error) {
        console.error('Error editing product:', error);
        throw error;
    }
}

export { shop_products, my_products, add_product, edit_product };
