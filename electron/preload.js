import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
    // Products
    getProducts: () => ipcRenderer.invoke('get-products'),
    searchProducts: (query) => ipcRenderer.invoke('search-products', query),
    addProduct: (product) => ipcRenderer.invoke('add-product', product),
    updateProduct: (id, product) => ipcRenderer.invoke('update-product', id, product),
    deleteProduct: (id) => ipcRenderer.invoke('delete-product', id),

    // Sales
    createSale: (saleData) => ipcRenderer.invoke('create-sale', saleData),
    getSales: () => ipcRenderer.invoke('get-sales'),
    getSaleDetails: (saleId) => ipcRenderer.invoke('get-sale-details', saleId),

    // Dashboard
    getDashboardStats: () => ipcRenderer.invoke('get-dashboard-stats'),
});
