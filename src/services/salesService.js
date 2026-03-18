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

export const salesService = {
    create: async (saleData) => {
        if (isElectron) return await window.api.createSale(saleData);
        return await fetchApi('/api/sales', {
            method: 'POST',
            body: JSON.stringify(saleData),
        });
    },
    getAll: async () => {
        if (isElectron) return await window.api.getSales();
        return await fetchApi('/api/sales');
    },
    getDetails: async (saleId) => {
        if (isElectron) return await window.api.getSaleDetails(saleId);
        return await fetchApi(`/api/sales/${saleId}`);
    }
};
