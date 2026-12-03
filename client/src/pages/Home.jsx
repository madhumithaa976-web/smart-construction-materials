
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { imgUrl } from '../services/api';

const defaultCategories = [
    { name: 'Cement', icon: '🏗️' },
    { name: 'Steel', icon: '🔩' },
    { name: 'Bricks', icon: '🧱' },
    { name: 'Sand', icon: '🏖️' },
    { name: 'Tiles', icon: '◻️' },
    { name: 'Paint', icon: '🎨' },
    { name: 'Aggregates', icon: '🪨' },
    { name: 'Plumbing', icon: '🚰' },
    { name: 'Electrical', icon: '💡' },
    { name: 'Plywood', icon: '🪵' },
    { name: 'Roofing', icon: '🏠' },
    { name: 'Hardware', icon: '🔧' }
];

const categoryIcons = {
    cement: '🏗️',
    steel: '🔩',
    bricks: '🧱',
    sand: '🏖️',
    tiles: '◻️',
    paint: '🎨',
    aggregates: '🪨',
    plumbing: '🚰',
    electrical: '💡',
    plywood: '🪵',
    roofing: '🏠',
    hardware: '🔧'
};

// Extract arrays from different API response formats
const getArray = (responseData, keys) => {
    if (Array.isArray(responseData)) {
        return responseData;
    }

    if (!responseData || typeof responseData !== 'object') {
        return [];
    }

    for (const key of keys) {
        if (Array.isArray(responseData[key])) {
            return responseData[key];
        }
    }

    if (responseData.data) {
        return getArray(responseData.data, keys);
    }

    return [];
};

export default function Home() {
    const [selectedCategory, setSelectedCategory] =
        useState('All Categories');

    const [materials, setMaterials] = useState([]);
    const [categories, setCategories] = useState(defaultCategories);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchHomeData();
    }, []);

    const fetchHomeData = async () => {
        try {
            setLoading(true);
            setError('');

            const results = await Promise.allSettled([
                api.get('/materials'),
                api.get('/categories')
            ]);

            // MATERIALS API
            if (results[0].status === 'fulfilled') {
                const materialData = results[0].value.data;

                const materialList = getArray(
                    materialData,
                    ['materials', 'products', 'items', 'rows']
                );

                setMaterials(materialList);
            } else {
                console.error(
                    'Materials API error:',
                    results[0].reason
                );

                setError(
                    'Unable to load materials. Please check your backend.'
                );
            }

            // CATEGORIES API
            if (results[1].status === 'fulfilled') {
                const categoryData = results[1].value.data;

                const categoryList = getArray(
                    categoryData,
                    ['categories', 'items', 'rows']
                );

                if (categoryList.length > 0) {
                    const updatedCategories = categoryList.map(
                        (category) => ({
                            ...category,
                            name: category.name,
                            icon:
                                categoryIcons[
                                    String(category.name).toLowerCase()
                                ] || '🏗️'
                        })
                    );

                    setCategories(updatedCategories);
                }
            } else {
                console.error(
                    'Categories API error:',
                    results[1].reason
                );
            }

        } catch (err) {
            console.error('Home page error:', err);
            setError('Something went wrong while loading the home page.');
        } finally {
            setLoading(false);
        }
    };

    // Match product category_id with category table id
    const materialsWithCategory = useMemo(() => {
        return materials.map((material) => {
            const matchedCategory = categories.find(
                (category) =>
                    Number(category.id) === Number(material.category_id)
            );

            const existingCategory =
                typeof material.category === 'object'
                    ? material.category?.name
                    : material.category;

            const categoryName =
                material.category_name ||
                material.categoryName ||
                existingCategory ||
                matchedCategory?.name ||
                'Construction';

            return {
                ...material,
                displayCategory: categoryName
            };
        });
    }, [materials, categories]);

    // Filter materials by selected category
    const filteredMaterials = useMemo(() => {
        if (selectedCategory === 'All Categories') {
            return materialsWithCategory;
        }

        return materialsWithCategory.filter(
            (material) =>
                String(material.displayCategory).trim().toLowerCase() ===
                selectedCategory.trim().toLowerCase()
        );
    }, [materialsWithCategory, selectedCategory]);

    // Show only 8 products on home page
    const featuredMaterials = filteredMaterials.slice(0, 8);

    return (
        <div className="home-page">

            {/* HERO SECTION */}

            <section className="home-hero">

                <header className="home-header">

                    <Link to="/" className="home-logo">
                        BUILD<span>MART</span>
                    </Link>

                    <nav className="home-nav">
                        <Link to="/">Home</Link>
                        <Link to="/materials">Materials</Link>
                        <Link to="/cart">Cart</Link>
                        <Link to="/login">Login</Link>
                    </nav>

                </header>

                <div className="home-hero-content">

                    <div className="home-hero-text">

                        <span className="home-tagline">
                            YOUR TRUSTED CONSTRUCTION PARTNER
                        </span>

                        <h1>
                            Build Your Dream with
                            <span> Quality Materials</span>
                        </h1>

                        <p>
                            Find quality construction materials from
                            trusted brands at the right price.
                            Build smarter. Order faster.
                        </p>

                        <Link
                            to="/materials"
                            className="home-shop-btn"
                        >
                            SHOP NOW →
                        </Link>

                    </div>

                    <div className="home-hero-image">

                        <img
                            src="https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1000&q=80"
                            alt="Modern construction building"
                        />

                    </div>

                </div>

            </section>

            {/* MATERIAL STATISTICS */}

            <section className="home-section">

                <div className="home-stats">

                    <div className="home-stat-card">
                        <span>📦</span>
                        <h2>
                            {loading ? '...' : materials.length}
                        </h2>
                        <p>Total Materials</p>
                    </div>

                    <div className="home-stat-card">
                        <span>🏗️</span>
                        <h2>{categories.length}</h2>
                        <p>Categories</p>
                    </div>

                    <div className="home-stat-card">
                        <span>⭐</span>
                        <h2>Quality</h2>
                        <p>Trusted Products</p>
                    </div>

                    <div className="home-stat-card">
                        <span>🚚</span>
                        <h2>Fast</h2>
                        <p>Easy Ordering</p>
                    </div>

                </div>

            </section>

            {/* CATEGORY SECTION */}

            <section className="home-section">

                <div className="home-section-heading">

                    <h2>Shop by Category</h2>

                    <p>
                        Select a category to explore construction materials.
                    </p>

                </div>

                <div className="home-category-grid">

                    <button
                        type="button"
                        className={`home-category-card ${
                            selectedCategory === 'All Categories'
                                ? 'active'
                                : ''
                        }`}
                        onClick={() =>
                            setSelectedCategory('All Categories')
                        }
                    >
                        <span>🏪</span>
                        <strong>All Categories</strong>
                    </button>

                    {categories.map((category) => (

                        <button
                            type="button"
                            key={category.id || category.name}
                            className={`home-category-card ${
                                selectedCategory === category.name
                                    ? 'active'
                                    : ''
                            }`}
                            onClick={() =>
                                setSelectedCategory(category.name)
                            }
                        >
                            <span>{category.icon}</span>
                            <strong>{category.name}</strong>
                        </button>

                    ))}

                </div>

            </section>

            {/* FEATURED MATERIALS */}

            <section className="home-section home-featured-section">

                <div className="home-featured-heading">

                    <div>

                        <h2>
                            {selectedCategory === 'All Categories'
                                ? 'Featured Materials'
                                : `${selectedCategory} Materials`}
                        </h2>

                        <p>
                            {loading
                                ? 'Loading materials...'
                                : `${filteredMaterials.length} material(s) available`}
                        </p>

                    </div>

                    <Link
                        to="/materials"
                        className="home-view-all"
                    >
                        View All →
                    </Link>

                </div>

                {loading && (
                    <p className="home-message">
                        Loading materials...
                    </p>
                )}

                {!loading && error && (
                    <p className="home-error">
                        {error}
                    </p>
                )}

                {!loading &&
                    !error &&
                    featuredMaterials.length > 0 && (

                    <div className="home-product-grid">

                        {featuredMaterials.map((material) => {

                            const productName =
                                material.product_name ||
                                material.name ||
                                'Construction Material';

                            const productImage = imgUrl(
                                material.image_url
                            );

                            return (

                                <article
                                    className="home-product-card"
                                    key={material.id}
                                >

                                    <div className="home-product-image">

                                        <img
                                            src={productImage}
                                            alt={productName}
                                            onError={(event) => {
                                                event.currentTarget.src =
                                                    'https://placehold.co/400x300?text=No+Image';
                                            }}
                                        />

                                    </div>

                                    <div className="home-product-info">

                                        <span className="home-product-category">
                                            {material.displayCategory}
                                        </span>

                                        <h3>{productName}</h3>

                                        {material.brand && (
                                            <p className="home-product-brand">
                                                Brand: {material.brand}
                                            </p>
                                        )}

                                        <p className="home-product-price">
                                            ₹
                                            {Number(
                                                material.price || 0
                                            ).toFixed(2)}

                                            <span>
                                                / {material.unit || 'Unit'}
                                            </span>
                                        </p>

                                        <Link
                                            to="/materials"
                                            className="home-product-btn"
                                        >
                                            View Material
                                        </Link>

                                    </div>

                                </article>

                            );
                        })}

                    </div>

                )}

                {!loading &&
                    !error &&
                    filteredMaterials.length > 8 && (

                    <div className="home-more-materials">

                        <p>
                            Showing 8 of {filteredMaterials.length} materials.
                        </p>

                        <Link
                            to="/materials"
                            className="home-shop-btn"
                        >
                            Explore All Materials →
                        </Link>

                    </div>

                )}

                {!loading &&
                    !error &&
                    filteredMaterials.length === 0 && (

                    <div className="home-empty">

                        <span>📦</span>

                        <h3>No Materials Found</h3>

                        <p>
                            No materials are currently available in
                            {` ${selectedCategory}`}.
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                setSelectedCategory('All Categories')
                            }
                        >
                            View All Materials
                        </button>

                    </div>

                )}

            </section>

            {/* FOOTER */}

            <footer className="home-footer">

                <h2>
                    BUILD<span>MART</span>
                </h2>

                <p>Build Smarter. Order Faster.</p>

                <p>
                    © 2026 BuildMart. All rights reserved.
                </p>

            </footer>

        </div>
    );
}
