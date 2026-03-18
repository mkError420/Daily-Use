// Universal API wrapper to handle both Electron (IPC) and Browser (Fetch)
const isElectron = !!window.api;

const fetchApi = async (url, options = {}) => {
    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });
    if (!response.ok) throw new Error(`API Error: ${response.statusText}`);
    return response.json();
};

export const productService = {
    getAll: async () => {
        if (isElectron) return await window.api.getProducts();
        return await fetchApi('/api/products');
    },
    search: async (query) => {
        if (isElectron) return await window.api.searchProducts(query);
        return await fetchApi(`/api/products/search?q=${encodeURIComponent(query)}`);
    },
    add: async (product) => {
        if (isElectron) return await window.api.addProduct(product);
        return await fetchApi('/api/products', {
            method: 'POST',
            body: JSON.stringify(product),
        });
    },
    update: async (id, product) => {
        if (isElectron) return await window.api.updateProduct(id, product);
        return await fetchApi(`/api/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify(product),
        });
    },
    delete: async (id) => {
        if (isElectron) return await window.api.deleteProduct(id);
        return await fetchApi(`/api/products/${id}`, {
            method: 'DELETE',
        });
    }
};
