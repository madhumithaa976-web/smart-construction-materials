
import { useEffect, useMemo, useState } from 'react';
import { useCart } from '../context/CartContext';

const API_URL = 'http://localhost:5000/api/materials';

export default function Materials() {
  const [materials, setMaterials] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { addToCart } = useCart();

  // Fetch materials from backend
  useEffect(() => {
    const controller = new AbortController();

    async function fetchMaterials() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(API_URL, {
          signal: controller.signal
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load materials');
        }

        const products = Array.isArray(data)
          ? data
          : Array.isArray(data.products)
            ? data.products
            : Array.isArray(data.materials)
              ? data.materials
              : [];

        setMaterials(products);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Materials API Error:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMaterials();

    return () => controller.abort();
  }, []);

  // Get categories
  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        materials
          .map(item => item.category_name || item.category)
          .filter(Boolean)
      )
    ];

    return ['All', ...uniqueCategories];
  }, [materials]);

  // Search and filter
  const filteredMaterials = useMemo(() => {
    return materials.filter(item => {
      const name = item.product_name || item.name || '';
      const brand = item.brand || '';
      const category = item.category_name || item.category || '';

      const matchesSearch =
        name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        brand.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All' ||
        category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [materials, searchTerm, selectedCategory]);

  // Add product to cart
  const handleAddToCart = (product) => {
    if (typeof addToCart !== 'function') {
      alert('Add to Cart function is missing in CartContext.');
      return;
    }

    addToCart({
      ...product,
      id: product.id,
      name: product.product_name || product.name,
      price: Number(product.price) || 0,
      quantity: 1
    });
  };

  if (loading) {
    return (
      <div className="materials-message">
        <h2>Loading construction materials...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="materials-message materials-error">
        <h2>Unable to Load Materials</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <section className="materials-page">

      <div className="materials-header">
        <h1>Construction Materials</h1>
        <p>Find quality construction products at BuildMart.</p>
      </div>

      <div className="materials-controls">
        <input
          type="text"
          placeholder="Search product or brand..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />

        <select
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
        >
          {categories.map(category => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <p className="materials-count">
        Showing {filteredMaterials.length} products
      </p>

      {filteredMaterials.length === 0 ? (
        <div className="no-materials">
          <h2>No products found</h2>
          <p>Try another search or category.</p>
        </div>
      ) : (
        <div className="materials-grid">

          {filteredMaterials.map(product => (
            <div className="material-card" key={product.id}>

              {/* Product Image */}
              <div className="material-image">
                <img
                  src={
                    product.image_url ||
                    'https://placehold.co/500x350?text=BuildMart'
                  }
                  alt={product.product_name || 'Construction material'}
                  onError={e => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src =
                      'https://placehold.co/500x350?text=Image+Not+Available';
                  }}
                />
              </div>

              <div className="material-info">

                <span className="material-category">
                  {product.category_name || product.category || 'Material'}
                </span>

                <h3>
                  {product.product_name || product.name}
                </h3>

                <p className="material-brand">
                  Brand: {product.brand || 'Generic'}
                </p>

                <h4>
                  ₹{(Number(product.price) || 0).toLocaleString('en-IN')}
                  <small> / {product.unit || 'Unit'}</small>
                </h4>

                <p className="material-stock">
                  Stock: {product.stock_quantity ?? 'Available'}
                </p>

                <button
                  className="add-cart-btn"
                  onClick={() => handleAddToCart(product)}
                  disabled={Number(product.stock_quantity) <= 0}
                >
                  {Number(product.stock_quantity) <= 0
                    ? 'Out of Stock'
                    : 'Add to Cart'}
                </button>

              </div>
            </div>
          ))}

        </div>
      )}

    </section>
  );
}
