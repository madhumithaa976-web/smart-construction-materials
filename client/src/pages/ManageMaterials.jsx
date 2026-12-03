
import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';

export default function ManageMaterials() {
    const [materials, setMaterials] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [editingId, setEditingId] = useState(null);

    const initialForm = {
        category_id: '',
        brand: '',
        product_name: '',
        price: '',
        unit: 'Piece',
        image_url: '',
        stock_quantity: ''
    };

    const [form, setForm] = useState(initialForm);

    // Fetch categories
    const fetchCategories = async () => {
        try {
            const response = await api.get('/categories');

            const categoryList = response.data?.categories;

            setCategories(
                Array.isArray(categoryList) ? categoryList : []
            );

        } catch (err) {
            console.error('Fetch categories error:', err);
            setCategories([]);
            setError('Unable to load categories. Check the categories API.');
        }
    };

    // Fetch materials
    const fetchMaterials = async () => {
        setLoading(true);

        try {
            const response = await api.get('/materials');

            const data = response.data;

            const materialList = Array.isArray(data)
                ? data
                : Array.isArray(data?.products)
                    ? data.products
                    : Array.isArray(data?.materials)
                        ? data.materials
                        : [];

            setMaterials(materialList);

        } catch (err) {
            console.error('Fetch materials error:', err);
            setMaterials([]);
            setError('Unable to load materials.');
        } finally {
            setLoading(false);
        }
    };

    // Load data
    useEffect(() => {
        fetchCategories();
        fetchMaterials();
    }, []);

    // Input change
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Reset form
    const resetForm = () => {
        setForm(initialForm);
        setEditingId(null);
    };

    // Add or update material
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (!form.category_id) {
            setError('Please select a category.');
            return;
        }

        if (
            !form.brand.trim() ||
            !form.product_name.trim() ||
            form.price === '' ||
            form.stock_quantity === ''
        ) {
            setError('Please fill in all required fields.');
            return;
        }

        if (
            Number(form.price) < 0 ||
            Number(form.stock_quantity) < 0
        ) {
            setError('Price and stock cannot be negative.');
            return;
        }

        setSaving(true);

        const payload = {
            category_id: Number(form.category_id),
            brand: form.brand.trim(),
            product_name: form.product_name.trim(),
            price: Number(form.price),
            unit: form.unit,
            image_url: form.image_url.trim(),
            stock_quantity: Number(form.stock_quantity)
        };

        try {
            if (editingId) {
                await api.put(`/materials/${editingId}`, payload);
                setSuccess('Material updated successfully!');
            } else {
                await api.post('/materials', payload);
                setSuccess('Material added successfully!');
            }

            resetForm();
            await fetchMaterials();

        } catch (err) {
            console.error('Save material error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to save material. Check your backend API.'
            );
        } finally {
            setSaving(false);
        }
    };

    // Edit material
    const handleEdit = (material) => {
        setEditingId(material.id);

        setForm({
            category_id: String(
                material.category_id ?? ''
            ),
            brand: material.brand || '',
            product_name: material.product_name || '',
            price: material.price ?? '',
            unit: material.unit || 'Piece',
            image_url: material.image_url || '',
            stock_quantity: material.stock_quantity ?? ''
        });

        setError('');
        setSuccess('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // Delete material
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this material?'
        );

        if (!confirmed) return;

        setError('');
        setSuccess('');

        try {
            await api.delete(`/materials/${id}`);

            setSuccess('Material deleted successfully!');

            if (editingId === id) {
                resetForm();
            }

            await fetchMaterials();

        } catch (err) {
            console.error('Delete material error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to delete material.'
            );
        }
    };

    // Filter materials
    const filteredMaterials = useMemo(() => {
        const list = Array.isArray(materials) ? materials : [];

        return list.filter((material) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                (material.product_name || '')
                    .toLowerCase()
                    .includes(searchText) ||
                (material.brand || '')
                    .toLowerCase()
                    .includes(searchText);

            const matchesCategory =
                selectedCategory === 'all' ||
                String(material.category_id) === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [materials, search, selectedCategory]);

    // Find category name
    const getCategoryName = (material) => {
        if (material.category_name) {
            return material.category_name;
        }

        if (material.category) {
            return material.category;
        }

        const category = categories.find(
            (item) =>
                String(item.id) === String(material.category_id)
        );

        return category?.name || 'Not assigned';
    };

    return (
        <div className="manage-materials-page">

            {/* Header */}
            <div className="manage-materials-header">
                <div>
                    <h1>Manage Materials</h1>
                    <p>Add, update, search and manage construction materials.</p>
                </div>

                <div className="material-total">
                    Total Materials: {materials.length}
                </div>
            </div>

            {/* Messages */}
            {error && (
                <div className="manage-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="manage-success">
                    {success}
                </div>
            )}

            {/* Material Form */}
            <div className="manage-material-form">

                <h2>
                    {editingId ? 'Update Material' : 'Add New Material'}
                </h2>

                <form onSubmit={handleSubmit}>

                    <div className="form-grid">

                        {/* Category */}
                        <div>
                            <label>Category *</label>

                            <select
                                name="category_id"
                                value={form.category_id}
                                onChange={handleChange}
                                required
                            >
                                <option value="">
                                    Select Category
                                </option>

                                {categories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>

                            {categories.length === 0 && (
                                <small>
                                    No categories available. Check /api/categories.
                                </small>
                            )}
                        </div>

                        {/* Brand */}
                        <div>
                            <label>Brand *</label>

                            <input
                                type="text"
                                name="brand"
                                placeholder="Enter brand name"
                                value={form.brand}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Product Name */}
                        <div>
                            <label>Product Name *</label>

                            <input
                                type="text"
                                name="product_name"
                                placeholder="Enter product name"
                                value={form.product_name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Price */}
                        <div>
                            <label>Price (₹) *</label>

                            <input
                                type="number"
                                name="price"
                                placeholder="Enter price"
                                min="0"
                                step="0.01"
                                value={form.price}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Unit */}
                        <div>
                            <label>Unit *</label>

                            <select
                                name="unit"
                                value={form.unit}
                                onChange={handleChange}
                                required
                            >
                                <option value="Piece">Piece</option>
                                <option value="Bag">Bag</option>
                                <option value="Kg">Kg</option>
                                <option value="Ton">Ton</option>
                                <option value="CFT">CFT</option>
                                <option value="Box">Box</option>
                                <option value="Liter">Liter</option>
                                <option value="Bundle">Bundle</option>
                            </select>
                        </div>

                        {/* Stock */}
                        <div>
                            <label>Stock Quantity *</label>

                            <input
                                type="number"
                                name="stock_quantity"
                                placeholder="Enter stock quantity"
                                min="0"
                                value={form.stock_quantity}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Image URL */}
                        <div className="full-width">
                            <label>Product Image URL</label>

                            <input
                                type="text"
                                name="image_url"
                                placeholder="Enter product image URL"
                                value={form.image_url}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    <div className="form-buttons">

                        <button
                            type="submit"
                            disabled={saving || categories.length === 0}
                        >
                            {saving
                                ? 'Saving...'
                                : editingId
                                    ? 'Update Material'
                                    : 'Add Material'}
                        </button>

                        <button
                            type="button"
                            className="cancel-btn"
                            onClick={resetForm}
                        >
                            Clear
                        </button>

                    </div>

                </form>
            </div>

            {/* Materials List */}
            <div className="manage-materials-list">

                <div className="manage-materials-filter">

                    <h2>Materials List</h2>

                    <div className="filter-controls">

                        <input
                            type="text"
                            placeholder="Search by name or brand..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <select
                            value={selectedCategory}
                            onChange={(e) =>
                                setSelectedCategory(e.target.value)
                            }
                        >
                            <option value="all">
                                All Categories
                            </option>

                            {categories.map((category) => (
                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                </option>
                            ))}
                        </select>

                    </div>
                </div>

                {loading ? (
                    <p className="loading-message">
                        Loading materials...
                    </p>
                ) : filteredMaterials.length === 0 ? (
                    <p className="empty-message">
                        No materials found.
                    </p>
                ) : (

                    <div className="table-responsive">

                        <table className="manage-materials-table">

                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th>Brand</th>
                                    <th>Price</th>
                                    <th>Unit</th>
                                    <th>Stock</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredMaterials.map((material) => (
                                    <tr key={material.id}>

                                        <td>{material.id}</td>

                                        <td>
                                            <div className="material-product-cell">

                                                {material.image_url && (
                                                    <img
                                                        src={material.image_url}
                                                        alt={material.product_name}
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = 'none';
                                                        }}
                                                    />
                                                )}

                                                <span>
                                                    {material.product_name}
                                                </span>

                                            </div>
                                        </td>

                                        <td>
                                            {getCategoryName(material)}
                                        </td>

                                        <td>{material.brand}</td>

                                        <td>
                                            ₹{Number(material.price || 0).toFixed(2)}
                                        </td>

                                        <td>{material.unit}</td>

                                        <td>{material.stock_quantity}</td>

                                        <td>
                                            <div className="table-actions">

                                                <button
                                                    type="button"
                                                    className="edit-btn"
                                                    onClick={() => handleEdit(material)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="delete-btn"
                                                    onClick={() => handleDelete(material.id)}
                                                >
                                                    Delete
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </div>
    );
}
