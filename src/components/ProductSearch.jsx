import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Package } from 'lucide-react';
import { cn } from '../utils/cn';
import useStore from '../store/useStore';
import { productService } from '../services/productService';

const ProductSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const addToCart = useStore(state => state.addToCart);
  const searchRef = useRef(null);

  useEffect(() => {
    const search = async () => {
      if (query.length > 1) {
        try {
          const products = await productService.search(query);
          setResults(products);
          setIsDropdownOpen(true);
        } catch (error) {
          console.error("Search failed:", error);
        }
      } else {
        setResults([]);
        setIsDropdownOpen(false);
      }
    };

    const timeoutId = setTimeout(search, 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (product) => {
    addToCart(product);
    setQuery('');
    setIsDropdownOpen(false);
  };

  return (
    <div className="relative w-full" ref={searchRef}>
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Search medicine by name, generic or scan barcode..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-lg"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      {isDropdownOpen && results.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl max-h-96 overflow-y-auto overflow-x-hidden">
          {results.map((product) => (
            <button
              key={product.id}
              onClick={() => handleSelect(product)}
              className="w-full flex items-center justify-between p-4 hover:bg-slate-50 border-b border-slate-100 last:border-0 transition-colors text-left"
            >
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
                  <Package size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{product.name}</h4>
                  <p className="text-sm text-slate-500">{product.generic_name} • {product.category}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-emerald-600">${product.price.toFixed(2)}</p>
                <p className={cn(
                  "text-xs font-medium",
                  product.stock_quantity <= product.min_stock_level ? "text-red-500" : "text-slate-400"
                )}>
                  Stock: {product.stock_quantity}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductSearch;
