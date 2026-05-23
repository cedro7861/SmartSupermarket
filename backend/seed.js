require('dotenv').config({ override: true });
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

async function seed() {
  // 1. Connect to MySQL without specifying a database
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
  });

  console.log('🌱 Connected to MySQL server.');

  const dbName = process.env.DB_NAME;

  try {
    // 2. Create database if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`✅ Database \`${dbName}\` ensured.`);

    // 3. Use the database
    await connection.query(`USE \`${dbName}\``);

    // 4. Drop existing tables (reverse order of dependencies)
    console.log('🧹 Cleaning existing tables...');
    await connection.query(`
      SET FOREIGN_KEY_CHECKS = 0;
      DROP TABLE IF EXISTS stock;
      DROP TABLE IF EXISTS supermarket_products;
      DROP TABLE IF EXISTS products;
      DROP TABLE IF EXISTS shelves;
      DROP TABLE IF EXISTS supermarkets;
      DROP TABLE IF EXISTS users;
      DROP TABLE IF EXISTS categories;
      SET FOREIGN_KEY_CHECKS = 1;
    `);
    console.log('✅ Tables dropped.');

    // 5. Create tables
    console.log('🏗️ Creating tables...');
    await connection.query(`
      -- Users table with role
      CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'customer') DEFAULT 'customer',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Categories table
      CREATE TABLE categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        image VARCHAR(255)
      );

      -- Supermarkets table
      CREATE TABLE supermarkets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        address VARCHAR(500),
        city VARCHAR(255),
        phone VARCHAR(50),
        email VARCHAR(255),
        logo VARCHAR(500),
        description TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      );

      -- Shelves table
      CREATE TABLE shelves (
        id INT AUTO_INCREMENT PRIMARY KEY,
        supermarket_id INT NOT NULL,
        aisle VARCHAR(50) NOT NULL,
        shelf_label VARCHAR(50) NOT NULL,
        position_x INT DEFAULT 0,
        position_y INT DEFAULT 0,
        description VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (supermarket_id) REFERENCES supermarkets(id) ON DELETE CASCADE
      );

      -- Products table (global)
      CREATE TABLE products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        image VARCHAR(500),
        category VARCHAR(100),
        barcode VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Supermarket Products (junction table)
      CREATE TABLE supermarket_products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        supermarket_id INT NOT NULL,
        product_id INT NOT NULL,
        shelf_id INT,
        is_available BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (supermarket_id) REFERENCES supermarkets(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        FOREIGN KEY (shelf_id) REFERENCES shelves(id) ON DELETE SET NULL
      );

      -- Stock table
      CREATE TABLE stock (
        id INT AUTO_INCREMENT PRIMARY KEY,
        supermarket_product_id INT NOT NULL,
        quantity INT DEFAULT 0,
        min_quantity INT DEFAULT 10,
        max_quantity INT DEFAULT 100,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (supermarket_product_id) REFERENCES supermarket_products(id) ON DELETE CASCADE
      );
    `);
    console.log('✅ Tables created.');

    // 6. Insert seed data using individual INSERT statements

    // 6.1 Insert categories
    const categories = [
      ['Fruits', 'Fresh fruits'],
      ['Vegetables', 'Fresh vegetables'],
      ['Dairy', 'Milk, cheese, and dairy products'],
      ['Meat', 'Fresh and processed meat'],
      ['Bakery', 'Bread and pastries'],
      ['Beverages', 'Drinks and beverages'],
      ['Pantry', 'Groceries and dry goods'],
      ['Snacks', 'Chips, cookies, and snacks'],
    ];
    for (const [name, description] of categories) {
      await connection.query('INSERT INTO categories (name, description) VALUES (?, ?)', [name, description]);
    }
    console.log('✅ Inserted categories.');

    // 6.2 Insert supermarkets
    const supermarkets = [
      ['City Center Supermarket', '123 Main Street', 'New York', '+1 555-0100', 'contact@citycenter.com', 'Premium supermarket in downtown'],
      ['Westside Mart', '456 West Avenue', 'Los Angeles', '+1 555-0200', 'info@westside.com', 'Family-owned grocery store'],
    ];
    for (const [name, address, city, phone, email, description] of supermarkets) {
      await connection.query(
        'INSERT INTO supermarkets (name, address, city, phone, email, description) VALUES (?, ?, ?, ?, ?, ?)',
        [name, address, city, phone, email, description]
      );
    }
    console.log('✅ Inserted supermarkets.');

    // 6.3 Insert shelves (for supermarket 1)
    const shelves = [
      [1, 'A', 'A1', 100, 50],
      [1, 'A', 'A2', 200, 50],
      [1, 'B', 'B1', 100, 120],
      [1, 'B', 'B2', 200, 120],
      [1, 'C', 'C1', 100, 190],
      [1, 'C', 'C2', 200, 190],
      [1, 'D', 'D1', 100, 260],
      [1, 'D', 'D2', 200, 260],
    ];
    for (const [supermarket_id, aisle, shelf_label, position_x, position_y] of shelves) {
      await connection.query(
        'INSERT INTO shelves (supermarket_id, aisle, shelf_label, position_x, position_y) VALUES (?, ?, ?, ?, ?)',
        [supermarket_id, aisle, shelf_label, position_x, position_y]
      );
    }
    console.log('✅ Inserted shelves.');

    // 6.4 Insert products
    const products = [
      ['Organic Apples', 'Fresh organic apples from local farms', 4.99, 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400', 'Fruits'],
      ['Whole Milk', 'Fresh whole milk, pasteurized', 3.49, 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400', 'Dairy'],
      ['Whole Wheat Bread', 'Freshly baked whole wheat bread', 2.99, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400', 'Bakery'],
      ['Chicken Breast', 'Boneless skinless chicken breast', 8.99, 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400', 'Meat'],
      ['Orange Juice', '100% pure orange juice', 5.49, 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400', 'Beverages'],
      ['Bananas', 'Fresh ripe bananas', 1.99, 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400', 'Fruits'],
      ['Greek Yogurt', 'Creamy Greek yogurt with live cultures', 4.49, 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400', 'Dairy'],
      ['Pasta Sauce', 'Traditional Italian pasta sauce', 3.99, 'https://images.unsplash.com/photo-1472476443507-c7a5948772fc?w=400', 'Pantry'],
    ];
    for (const [name, description, price, image, category] of products) {
      await connection.query(
        'INSERT INTO products (name, description, price, image, category) VALUES (?, ?, ?, ?, ?)',
        [name, description, price, image, category]
      );
    }
    console.log('✅ Inserted products.');

    // 6.5 Link products to supermarket
    const supermarketProducts = [
      [1, 1, 1, true],
      [1, 2, 2, true],
      [1, 3, 3, true],
      [1, 4, 4, true],
      [1, 5, 5, true],
      [1, 6, 6, true],
      [1, 7, 7, true],
      [1, 8, 8, true],
    ];
    for (const [supermarket_id, product_id, shelf_id, is_available] of supermarketProducts) {
      await connection.query(
        'INSERT INTO supermarket_products (supermarket_id, product_id, shelf_id, is_available) VALUES (?, ?, ?, ?)',
        [supermarket_id, product_id, shelf_id, is_available]
      );
    }
    console.log('✅ Inserted supermarket products.');

    // 6.6 Insert stock
    const stockData = [
      [1, 50, 10, 100],
      [2, 30, 10, 100],
      [3, 25, 10, 100],
      [4, 15, 5, 50],
      [5, 40, 10, 100],
      [6, 60, 10, 100],
      [7, 20, 10, 100],
      [8, 35, 10, 100],
    ];
    for (const [supermarket_product_id, quantity, min_quantity, max_quantity] of stockData) {
      await connection.query(
        'INSERT INTO stock (supermarket_product_id, quantity, min_quantity, max_quantity) VALUES (?, ?, ?, ?)',
        [supermarket_product_id, quantity, min_quantity, max_quantity]
      );
    }
    console.log('✅ Inserted stock.');

    // 6.7 Insert users (admin and customer)
    const adminPassword = await bcrypt.hash('admin123', 10);
    const customerPassword = await bcrypt.hash('customer123', 10);
    
    await connection.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Admin User', 'admin@smartmart.com', adminPassword, 'admin']
    );
    
    await connection.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['John Doe', 'john@example.com', customerPassword, 'customer']
    );
    console.log('✅ Inserted test users (admin: admin@smartmart.com / admin123, customer: john@example.com / customer123)');

    console.log('🎉 Seeding completed successfully!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

seed().catch(console.error);