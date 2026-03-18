import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import db from './database/db';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
    const app = express();
    const PORT = 3000;

    app.use(express.json());

    // API Routes (Mirroring IPC Handlers for Browser Preview)
    app.get('/api/products', (req, res) => {
        try {
            const products = db.prepare('SELECT * FROM products ORDER BY name ASC').all();
            res.json(products);
        } catch (error) {
            console.error('Error fetching products:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    app.get('/api/products/search', (req, res) => {
        try {
            const { q } = req.query;
            const stmt = db.prepare(`
                SELECT * FROM products 
                WHERE name LIKE ? OR generic_name LIKE ? OR barcode = ?
                LIMIT 20
            `);
            const results = stmt.all(`%${q}%`, `%${q}%`, q);
            res.json(results);
        } catch (error) {
            console.error('Error searching products:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    app.post('/api/products', (req, res) => {
        try {
            const product = req.body;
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
            res.json({ id: info.lastInsertRowid });
        } catch (error) {
            console.error('Error adding product:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    app.put('/api/products/:id', (req, res) => {
        try {
            const { id } = req.params;
            const product = req.body;
            const stmt = db.prepare(`
                UPDATE products SET 
                    name = ?, generic_name = ?, category = ?, barcode = ?, 
                    price = ?, cost_price = ?, stock_quantity = ?, 
                    min_stock_level = ?, expiry_date = ?, manufacturer = ?,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            `);
            const changes = stmt.run(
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
            res.json({ changes });
        } catch (error) {
            console.error('Error updating product:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    app.delete('/api/products/:id', (req, res) => {
        try {
            const { id } = req.params;
            const changes = db.prepare('DELETE FROM products WHERE id = ?').run(id).changes;
            res.json({ changes });
        } catch (error) {
            console.error('Error deleting product:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    app.post('/api/sales', (req, res) => {
        try {
            const saleData = req.body;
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

            const saleId = transaction();
            res.json({ id: saleId });
        } catch (error) {
            console.error('Error creating sale:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    app.get('/api/sales', (req, res) => {
        try {
            const sales = db.prepare('SELECT * FROM sales ORDER BY created_at DESC').all();
            res.json(sales);
        } catch (error) {
            console.error('Error fetching sales:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    app.get('/api/sales/:id', (req, res) => {
        try {
            const { id } = req.params;
            const sale = db.prepare('SELECT * FROM sales WHERE id = ?').get(id);
            if (!sale) {
                return res.status(404).json({ error: 'Sale not found' });
            }
            const items = db.prepare(`
                SELECT si.*, p.name as product_name 
                FROM sale_items si
                JOIN products p ON si.product_id = p.id
                WHERE si.sale_id = ?
            `).all(id);
            res.json({ ...sale, items });
        } catch (error) {
            console.error('Error fetching sale details:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    app.get('/api/stats', (req, res) => {
        try {
            const today = new Date().toISOString().split('T')[0];
            const totalSalesToday = (db.prepare("SELECT SUM(final_amount) as total FROM sales WHERE date(created_at) = ?").get(today) as any)?.total || 0;
            const totalOrdersToday = (db.prepare("SELECT COUNT(*) as count FROM sales WHERE date(created_at) = ?").get(today) as any)?.count || 0;
            const lowStockCount = (db.prepare("SELECT COUNT(*) as count FROM products WHERE stock_quantity <= min_stock_level").get() as any)?.count || 0;
            const expiredCount = (db.prepare("SELECT COUNT(*) as count FROM products WHERE expiry_date < ?").get(today) as any)?.count || 0;

            res.json({
                totalSalesToday,
                totalOrdersToday,
                lowStockCount,
                expiredCount
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    app.get('/api/reports/sales-by-day', (req, res) => {
        try {
            const last7Days = db.prepare(`
                WITH RECURSIVE dates(date) AS (
                    SELECT date('now', '-6 days')
                    UNION ALL
                    SELECT date(date, '+1 day') FROM dates WHERE date < date('now')
                )
                SELECT 
                    strftime('%a', d.date) as name,
                    COALESCE(SUM(s.final_amount), 0) as sales
                FROM dates d
                LEFT JOIN sales s ON date(s.created_at) = d.date
                GROUP BY d.date
                ORDER BY d.date ASC
            `).all();
            res.json(last7Days);
        } catch (error) {
            console.error('Error fetching sales by day:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    app.get('/api/reports/sales-by-category', (req, res) => {
        try {
            const byCategory = db.prepare(`
                SELECT 
                    COALESCE(p.category, 'General') as name,
                    SUM(si.subtotal) as value
                FROM sale_items si
                JOIN products p ON si.product_id = p.id
                GROUP BY p.category
                ORDER BY value DESC
            `).all();
            res.json(byCategory);
        } catch (error) {
            console.error('Error fetching sales by category:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    // Vite integration
    if (process.env.NODE_ENV !== 'production') {
        const vite = await createViteServer({
            server: { middlewareMode: true },
            appType: 'spa',
        });
        app.use(vite.middlewares);
    } else {
        app.use(express.static(path.join(__dirname, 'dist')));
        app.get('*', (req, res) => {
            res.sendFile(path.join(__dirname, 'dist/index.html'));
        });
    }

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

startServer().catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
});
