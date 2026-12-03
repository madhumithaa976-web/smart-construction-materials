export default function FeaturedProducts({ products = [] }) {
  return (
    <section className="featured-products">
      <h2>Available Materials</h2>

      <div className="products-grid">
        {products.map((product) => (
          <div className="product-card" key={product.id}>
            <img src={product.image} alt={product.name} />

            <h3>{product.name}</h3>
            <p>{product.category}</p>
            <h4>₹{product.price}</h4>
          </div>
        ))}
      </div>

      {products.length === 0 && (
        <p>No materials available in this category.</p>
      )}
    </section>
  );
}