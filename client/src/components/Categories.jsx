const categories = [
  { name: "All Categories", icon: "🏗️" },
  { name: "Cement", icon: "🧱" },
  { name: "Steel", icon: "🏭" },
  { name: "Bricks", icon: "🧱" },
  { name: "Sand", icon: "⛰️" },
  { name: "Tiles", icon: "🔲" },
  { name: "Paint", icon: "🎨" },
];

export default function Categories({ selectedCategory, onCategoryClick }) {
  return (
    <section className="categories-section">
      <div className="section-heading">
        <h2>Shop by Category</h2>
        <p>Choose a category to explore materials</p>
      </div>

      <div className="categories-grid">
        {categories.map((category) => (
          <button
            key={category.name}
            className={`category-card ${
              selectedCategory === category.name ? "active" : ""
            }`}
            onClick={() => onCategoryClick(category.name)}
          >
            <span className="category-icon">{category.icon}</span>
            <span>{category.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}