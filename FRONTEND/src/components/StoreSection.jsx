import { useState, useEffect } from "react";
import { ShoppingBag, Plus, Minus, Pencil, ImagePlus, X, Info } from "lucide-react";
import { shop_products, my_products, add_product, edit_product } from "../Api/Store";

const empty_form = { Product_name: '', description: '', price: '', quantity: '', photo: null };

const label_style = "block text-[11px] font-bold uppercase tracking-wide text-gray-400 mb-1.5";
const input_style = "w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all";

// at or below this quantity customers see "Only N left"
const LOW_STOCK = 3;

function StockTag({ quantity, isOwner }) {
    if (quantity < 1) {
        return (
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-red-500">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                Out of stock
            </span>
        );
    }
    if (quantity <= LOW_STOCK) {
        return (
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-amber-600">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                Only {quantity} left
            </span>
        );
    }
    return (
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-emerald-600">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {isOwner ? `${quantity} in stock` : 'In stock'}
        </span>
    );
}

export default function StoreSection({ shopId }) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState(empty_form);
    const [editingId, setEditingId] = useState(null);
    const [preview, setPreview] = useState(null);
    const [message, setMessage] = useState('');
    const [saving, setSaving] = useState(false);

    // only the barber admin of this shop sees the manage buttons (the backend checks it again)
    const isOwner = localStorage.getItem('role') === 'barber_admin' && localStorage.getItem('shop') === shopId;

    // the owner gets every product (out of stock too), customers only the ones in stock
    async function load_products() {
        if (!shopId) return;
        try {
            const data = isOwner ? await my_products() : await shop_products(shopId);
            setProducts(data);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not load products');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load_products();
    }, [shopId]);

    function open_add() {
        setEditingId(null);
        setForm(empty_form);
        setPreview(null);
        setMessage('');
        setModalOpen(true);
    }

    function open_edit(product) {
        setEditingId(product._id);
        setForm({
            Product_name: product.Product_name,
            description: product.description || '',
            price: product.price,
            quantity: product.quantity,
            photo: null
        });
        setPreview(product.photo || null);
        setMessage('');
        setModalOpen(true);
    }

    function close_modal() {
        if (!saving) setModalOpen(false);
    }

    function handle_change(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    function step_quantity(step) {
        setForm(f => ({ ...f, quantity: Math.max(0, (Number(f.quantity) || 0) + step) }));
    }

    function handle_photo(e) {
        const file = e.target.files[0];
        if (!file) return;
        setForm({ ...form, photo: file });
        setPreview(URL.createObjectURL(file));
        e.target.value = ''; // lets the admin pick the same file again
    }

    async function handle_submit(e) {
        e.preventDefault();

        // FormData so the photo file can be sent; photo is null when no new photo is chosen
        const data = new FormData();
        Object.entries(form).forEach(([key, value]) => {
            if (value !== null) data.append(key, value);
        });

        setSaving(true);
        try {
            if (editingId) {
                await edit_product(editingId, data);
            } else {
                await add_product(data);
            }
            setModalOpen(false);
            load_products();
        } catch (err) {
            setMessage(err.response?.data?.message || 'Something went wrong');
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-gray-200">
                <div>
                    <span className="text-xs font-bold tracking-wider text-indigo-600 uppercase">Shop Store</span>
                    <h2 className="text-2xl font-bold tracking-tight text-gray-900 mt-1">Products</h2>
                    <p className="text-sm text-gray-500 mt-1">Grooming products available at the shop.</p>
                </div>

                <div className="flex items-center gap-3">
                    {!loading && !error && (
                        <span className="text-[11px] font-bold uppercase tracking-wide text-gray-400">
                            {products.length} {products.length === 1 ? 'product' : 'products'}
                        </span>
                    )}
                    {isOwner && (
                        <button
                            onClick={open_add}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition active:scale-95 cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            Add product
                        </button>
                    )}
                </div>
            </div>

            {/* Owner note */}
            {isOwner && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
                    <Info className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                    <p className="text-sm font-medium text-indigo-700">
                        You manage this store. Products with 0 in stock stay here for you but are hidden from customers.
                    </p>
                </div>
            )}

            {/* Products */}
            {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
                            <div className="aspect-square bg-gray-100" />
                            <div className="p-4 space-y-2">
                                <div className="h-4 w-3/4 bg-gray-100 rounded-full" />
                                <div className="h-3 w-1/2 bg-gray-100 rounded-full" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : error ? (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-sm font-semibold text-red-500">
                    {error}
                </div>
            ) : products.length === 0 ? (
                <div className="flex flex-col items-center text-center py-14 px-6 bg-white rounded-3xl border border-dashed border-gray-200">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4">
                        <ShoppingBag className="w-7 h-7 text-indigo-400" />
                    </div>
                    <h3 className="font-bold text-gray-800">No products yet</h3>
                    <p className="text-sm text-gray-400 mt-1 max-w-xs">
                        {isOwner
                            ? 'Add the products you sell so customers can see them on your page.'
                            : 'This shop has no products in stock right now. Check back soon.'}
                    </p>
                    {isOwner && (
                        <button
                            onClick={open_add}
                            className="mt-5 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition active:scale-95 cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            Add your first product
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {products.map((product) => {
                        const outOfStock = product.quantity < 1;

                        return (
                            <div
                                key={product._id}
                                className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col transition-all duration-300 hover:shadow-lg hover:shadow-indigo-100/60 hover:-translate-y-0.5"
                            >
                                {/* Photo or bag icon */}
                                <div className="relative aspect-square bg-indigo-50 flex items-center justify-center overflow-hidden">
                                    {product.photo ? (
                                        <img
                                            src={product.photo}
                                            alt={product.Product_name}
                                            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${outOfStock ? 'grayscale opacity-60' : ''}`}
                                        />
                                    ) : (
                                        <ShoppingBag className={`w-10 h-10 ${outOfStock ? 'text-gray-300' : 'text-indigo-300'}`} />
                                    )}

                                    {outOfStock && (
                                        <span className="absolute bottom-3 left-3 px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide bg-gray-900/80 text-white backdrop-blur-sm">
                                            Hidden from customers
                                        </span>
                                    )}

                                    {isOwner && (
                                        <button
                                            onClick={() => open_edit(product)}
                                            className="absolute top-3 right-3 p-2 rounded-xl bg-white/90 backdrop-blur-sm text-gray-500 hover:text-indigo-600 shadow-sm transition-all active:scale-95 cursor-pointer"
                                            title="Edit product"
                                        >
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>

                                <div className="p-4 flex flex-col flex-1">
                                    <h3 className="font-bold text-gray-800 truncate">{product.Product_name}</h3>
                                    {product.description && (
                                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{product.description}</p>
                                    )}

                                    <div className="mt-auto pt-4 flex flex-wrap items-end justify-between gap-2">
                                        <p className="text-lg font-black text-gray-900 leading-none">
                                            {product.price} <span className="text-xs font-bold text-gray-400">lekë</span>
                                        </p>
                                        <StockTag quantity={product.quantity} isOwner={isOwner} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add / edit modal (owner only) */}
            {isOwner && modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={close_modal}>
                    <form
                        onSubmit={handle_submit}
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-[2rem] p-6 md:p-8 shadow-2xl space-y-5"
                    >
                        <button
                            type="button"
                            onClick={close_modal}
                            className="absolute top-5 right-5 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div>
                            <h2 className="font-bold text-gray-800 text-xl">{editingId ? 'Edit Product' : 'New Product'}</h2>
                            <p className="text-sm text-gray-400 mt-1">
                                {editingId ? 'Change the details and save.' : 'Add a product customers can see on your page.'}
                            </p>
                        </div>

                        {/* Photo (optional) */}
                        <label className="block cursor-pointer">
                            <span className={label_style}>Photo (optional)</span>
                            <div className="h-40 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 hover:border-indigo-300 transition-colors flex items-center justify-center overflow-hidden">
                                {preview ? (
                                    <img src={preview} alt="Product" className="w-full h-full object-cover" />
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
                            <input name="Product_name" value={form.Product_name} onChange={handle_change} placeholder="Matte hair wax" className={input_style} required />
                        </div>

                        <div>
                            <label className={label_style}>Description</label>
                            <textarea name="description" value={form.description} onChange={handle_change} rows={3} placeholder="Strong hold, natural finish, 100ml" className={`${input_style} resize-none`} />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className={label_style}>Price (lekë)</label>
                                <input type="number" min="0" step="any" name="price" value={form.price} onChange={handle_change} placeholder="1200" className={input_style} required />
                            </div>
                            <div>
                                <label className={label_style}>Quantity</label>
                                <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all">
                                    <button type="button" onClick={() => step_quantity(-1)} className="px-3 py-2.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer">
                                        <Minus className="w-4 h-4" />
                                    </button>
                                    <input
                                        type="number" min="0" step="1" name="quantity" value={form.quantity} onChange={handle_change} placeholder="0" required
                                        className="w-full min-w-0 bg-transparent text-center text-sm font-semibold text-gray-800 outline-none py-2.5 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                    />
                                    <button type="button" onClick={() => step_quantity(1)} className="px-3 py-2.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer">
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                        <p className="text-xs text-gray-400 -mt-3">Set quantity to 0 to hide the product from customers.</p>

                        {message && <p className="text-sm font-semibold text-red-500">{message}</p>}

                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={saving}
                                className="flex-1 py-3 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add product'}
                            </button>
                            <button
                                type="button"
                                onClick={close_modal}
                                className="px-5 py-3 bg-gray-100 text-gray-600 text-sm font-semibold rounded-xl hover:bg-gray-200 transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
