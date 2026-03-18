import db from '../database/db';

export const setupIpcHandlers = (ipcMain) => {
    // Product Handlers
    ipcMain.handle('get-products', async () => {
        return db.prepare('SELECT * FROM products ORDER BY name ASC').all();
    });

    ipcMain.handle('search-products', async (event, query) => {
        const stmt = db.prepare(`
            SELECT * FROM products 
            WHERE name LIKE ? OR generic_name LIKE ? OR barcode = ?
            LIMIT 20
        `);
        return stmt.all(`%${query}%`, `%${query}%`, query);
    });

    ipcMain.handle('add-product', async (event, product) => {
        const stmt = db.prepare(`
            INSERT INTO products (name, generic_name, category, barcode, price, cost_price, stock_quantity, min_stock_level, expiry_date, manufacturer)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        const info = stmt.run(
            product.name, 
            product.generic_name, 
            product.category, 
            product.barcode, 
            product.price, 
            product.cost_price, 
            product.stock_quantity, 
            product.min_stock_level, 
            product.expiry_date, 
            product.manufacturer
        );
        return info.lastInsertRowid;
    });

    ipcMain.handle('update-product', async (event, id, product) => {
        const stmt = db.prepare(`
            UPDATE products SET 
                name = ?, generic_name = ?, category = ?, barcode = ?, 
                price = ?, cost_price = ?, stock_quantity = ?, 
                min_stock_level = ?, expiry_date = ?, manufacturer = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        return stmt.run(
            product.name, 
            product.generic_name, 
            product.category, 
            product.barcode, 
            product.price, 
            product.cost_price, 
            product.stock_quantity, 
            product.min_stock_level, 
            product.expiry_date, 
            product.manufacturer,
            id
        ).changes;
    });

    ipcMain.handle('delete-product', async (event, id) => {
        return db.prepare('DELETE FROM products WHERE id = ?').run(id).changes;
    });

    // Sales Handlers
    ipcMain.handle('create-sale', async (event, saleData) => {
        const { invoice_number, total_amount, discount, tax, final_amount, payment_method, customer_name, items } = saleData;
        
        const transaction = db.transaction(() => {
            const saleStmt = db.prepare(`
                INSERT INTO sales (invoice_number, total_amount, discount, tax, final_amount, payment_method, customer_name)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `);
            const saleInfo = saleStmt.run(invoice_number, total_amount, discount, tax, final_amount, payment_method, customer_name);
            const saleId = saleInfo.lastInsertRowid;

            const itemStmt = db.prepare(`
                INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal)
                VALUES (?, ?, ?, ?, ?)
            `);

            const stockStmt = db.prepare(`
                UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?
            `);

            for (const item of items) {
                itemStmt.run(saleId, item.product_id, item.quantity, item.unit_price, item.subtotal);
                stockStmt.run(item.quantity, item.product_id);
            }

            return saleId;
        });

        return transaction();
    });

    ipcMain.handle('get-sales', async () => {
        return db.prepare('SELECT * FROM sales ORDER BY created_at DESC').all();
    });

    ipcMain.handle('get-sale-details', async (event, saleId) => {
        const sale = db.prepare('SELECT * FROM sales WHERE id = ?').get(saleId);
        const items = db.prepare(`
            SELECT si.*, p.name as product_name 
            FROM sale_items si
            JOIN products p ON si.product_id = p.id
            WHERE si.sale_id = ?
        `).all(saleId);
        return { ...sale, items };
    });

    // Dashboard Stats
    ipcMain.handle('get-dashboard-stats', async () => {
        const today = new Date().toISOString().split('T')[0];
        
        const totalSalesToday = db.prepare("SELECT SUM(final_amount) as total FROM sales WHERE date(created_at) = ?").get(today).total || 0;
        const totalOrdersToday = db.prepare("SELECT COUNT(*) as count FROM sales WHERE date(created_at) = ?").get(today).count || 0;
        const lowStockCount = db.prepare("SELECT COUNT(*) as count FROM products WHERE stock_quantity <= min_stock_level").get().count || 0;
        const expiredCount = db.prepare("SELECT COUNT(*) as count FROM products WHERE expiry_date < ?").get(today).count || 0;

        return {
            totalSalesToday,
            totalOrdersToday,
            lowStockCount,
            expiredCount
        };
    });
};
