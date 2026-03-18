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

export const inventoryService = {
    getStats: async () => {
        if (isElectron) return await window.api.getDashboardStats();
        return await fetchApi('/api/stats');
    },
    getSalesByDay: async () => {
        return await fetchApi('/api/reports/sales-by-day');
    },
    getSalesByCategory: async () => {
        return await fetchApi('/api/reports/sales-by-category');
    }
};
