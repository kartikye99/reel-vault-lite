import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { ProductCard, PreviewModal } from '../components/ProductCard.jsx';
import { LoadingSpinner } from '../components/UI.jsx';

export default function AllBundlesPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams({ sort });
    if (category !== 'all') qs.set('category', category);
    if (search.trim()) qs.set('search', search.trim());
    apiFetch(`/products?${qs.toString()}`)
      .then((res) => {
        setProducts(res.products || []);
        setCategories(res.categories || []);
      })
      .finally(() => setLoading(false));
  }, [category, sort, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">All Video Bundles</h1>
      <p className="text-sm text-zinc-400 mt-2 mb-7">Instant Google Drive links unlocked right after UPI payment.</p>

      <div className="glass-card p-4 mb-6 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search bundles..." className="input-dark pl-10 py-2.5" />
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-dark py-2.5 sm:w-48">
            <option value="newest">Newest</option>
            <option value="bestselling">Best Selling</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
        {categories.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setCategory('all')} className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border ${category === 'all' ? 'bg-violet-600 border-violet-500 text-white' : 'bg-white/[0.04] border-white/10 text-zinc-300'}`}>All</button>
            {categories.map((c) => (
              <button key={c.name} onClick={() => setCategory(c.name)} className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border ${category === c.name ? 'bg-violet-600 border-violet-500 text-white' : 'bg-white/[0.04] border-white/10 text-zinc-300'}`}>
                {c.name} ({c.count})
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p) => <ProductCard key={p._id} product={p} onPreview={setPreview} />)}
        </div>
      )}
      <PreviewModal product={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
