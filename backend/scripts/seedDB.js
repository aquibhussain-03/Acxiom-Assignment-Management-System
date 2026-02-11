const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Product = require('../models/Product');
const Category = require('../models/Category');

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI);
    console.log('MongoDB Connected...');
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Vendor.deleteMany({});
    await Product.deleteMany({});
    await Category.deleteMany({});

    console.log('Cleared existing data...');

    // Create Categories
    const categories = await Category.create([
      { name: 'Catering', description: 'Food and catering services' },
      { name: 'Florist', description: 'Flowers and decorations' },
      { name: 'Decoration', description: 'Event decoration services' },
      { name: 'Lighting', description: 'Lighting and sound services' },
    ]);

    console.log('Categories created...');

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin',
      phone: '1234567890',
      address: '123 Admin Street',
    });

    console.log('Admin created - Email: admin@example.com, Password: admin123');

    // Create Sample Users
    const users = await User.create([
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        role: 'user',
        phone: '9876543210',
        address: '456 User Lane',
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        role: 'user',
        phone: '9876543211',
        address: '789 Customer Road',
      },
    ]);

    console.log('Users created - Password: password123');

    // Create Sample Vendors
    const vendors = await Vendor.create([
      {
        name: 'Delicious Catering',
        email: 'catering@example.com',
        password: 'vendor123',
        category: 'Catering',
        phone: '5551234567',
        address: '100 Food Street',
      },
      {
        name: 'Beautiful Blooms',
        email: 'florist@example.com',
        password: 'vendor123',
        category: 'Florist',
        phone: '5551234568',
        address: '200 Flower Avenue',
      },
      {
        name: 'Party Decorators',
        email: 'decoration@example.com',
        password: 'vendor123',
        category: 'Decoration',
        phone: '5551234569',
        address: '300 Decor Lane',
      },
      {
        name: 'Bright Lights Co',
        email: 'lighting@example.com',
        password: 'vendor123',
        category: 'Lighting',
        phone: '5551234570',
        address: '400 Light Boulevard',
      },
    ]);

    console.log('Vendors created - Password: vendor123');

    // Create Sample Products with real images
    const products = [];

    // Catering products (6 items)
    products.push(
      {
        productName: 'Wedding Buffet Package',
        price: 15000,
        image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=500',
        description: 'Complete buffet for 100 guests with appetizers, main course, and desserts',
        vendor: vendors[0]._id,
        category: 'Catering',
        stock: 50,
      },
      {
        productName: 'Corporate Lunch Box',
        price: 250,
        image: 'https://images.unsplash.com/photo-1580554530778-ca36943938b2?w=500',
        description: 'Individual lunch boxes for corporate events',
        vendor: vendors[0]._id,
        category: 'Catering',
        stock: 200,
      },
      {
        productName: 'Birthday Party Snacks',
        price: 2500,
        image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b2a3?w=500',
        description: 'Snacks and refreshments for 50 people',
        vendor: vendors[0]._id,
        category: 'Catering',
        stock: 100,
      },
      {
        productName: 'Cocktail Party Platter',
        price: 5000,
        image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500',
        description: 'Assorted appetizers and finger foods for cocktail parties',
        vendor: vendors[0]._id,
        category: 'Catering',
        stock: 75,
      },
      {
        productName: 'Dessert Spread',
        price: 3500,
        image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=500',
        description: 'Variety of desserts including cakes, pastries, and sweets',
        vendor: vendors[0]._id,
        category: 'Catering',
        stock: 60,
      },
      {
        productName: 'BBQ Grill Package',
        price: 8000,
        image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500',
        description: 'Live BBQ station with grilled meats and vegetables',
        vendor: vendors[0]._id,
        category: 'Catering',
        stock: 40,
      }
    );

    // Florist products (6 items)
    products.push(
      {
        productName: 'Rose Bouquet',
        price: 1200,
        image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=500',
        description: 'Beautiful red rose bouquet with 50 premium roses',
        vendor: vendors[1]._id,
        category: 'Florist',
        stock: 150,
      },
      {
        productName: 'Wedding Centerpiece',
        price: 1800,
        image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500',
        description: 'Elegant table centerpiece arrangement',
        vendor: vendors[1]._id,
        category: 'Florist',
        stock: 80,
      },
      {
        productName: 'Orchid Arrangement',
        price: 2500,
        image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=500',
        description: 'Premium orchid arrangement in decorative pot',
        vendor: vendors[1]._id,
        category: 'Florist',
        stock: 60,
      },
      {
        productName: 'Bridal Bouquet',
        price: 4000,
        image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=500',
        description: 'Stunning white and pink bridal bouquet',
        vendor: vendors[1]._id,
        category: 'Florist',
        stock: 50,
      },
      {
        productName: 'Garland Decoration',
        price: 800,
        image: 'https://images.unsplash.com/photo-1522057306606-d3b3a3a5e1e0?w=500',
        description: 'Fresh flower garlands for venue decoration',
        vendor: vendors[1]._id,
        category: 'Florist',
        stock: 100,
      },
      {
        productName: 'Floral Arch',
        price: 12000,
        image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=500',
        description: 'Beautiful floral arch for wedding ceremonies',
        vendor: vendors[1]._id,
        category: 'Florist',
        stock: 20,
      }
    );

    // Decoration products (6 items)
    products.push(
      {
        productName: 'Balloon Arch',
        price: 3500,
        image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=500',
        description: 'Colorful balloon arch decoration with metallic balloons',
        vendor: vendors[2]._id,
        category: 'Decoration',
        stock: 40,
      },
      {
        productName: 'Stage Backdrop',
        price: 6000,
        image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=500',
        description: 'Premium stage backdrop setup with drapes and lights',
        vendor: vendors[2]._id,
        category: 'Decoration',
        stock: 30,
      },
      {
        productName: 'Table Centerpieces Set',
        price: 1500,
        image: 'https://images.unsplash.com/photo-1519167758481-83f29da8ba97?w=500',
        description: 'Elegant centerpieces for 10 tables',
        vendor: vendors[2]._id,
        category: 'Decoration',
        stock: 90,
      },
      {
        productName: 'Photo Booth Setup',
        price: 5000,
        image: 'https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?w=500',
        description: 'Complete photo booth with props and backdrop',
        vendor: vendors[2]._id,
        category: 'Decoration',
        stock: 25,
      },
      {
        productName: 'Paper Lanterns',
        price: 2000,
        image: 'https://images.unsplash.com/photo-1533873984035-25970ab07461?w=500',
        description: 'Set of 50 colorful hanging paper lanterns',
        vendor: vendors[2]._id,
        category: 'Decoration',
        stock: 70,
      },
      {
        productName: 'Wedding Aisle Decoration',
        price: 4500,
        image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=500',
        description: 'Complete aisle decoration with flowers and fabric',
        vendor: vendors[2]._id,
        category: 'Decoration',
        stock: 35,
      }
    );

    // Lighting products (6 items)
    products.push(
      {
        productName: 'LED Stage Lights',
        price: 4500,
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500',
        description: 'Professional LED stage lighting setup with DMX control',
        vendor: vendors[3]._id,
        category: 'Lighting',
        stock: 25,
      },
      {
        productName: 'DJ Light Package',
        price: 3000,
        image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=500',
        description: 'Complete DJ lighting package with moving heads',
        vendor: vendors[3]._id,
        category: 'Lighting',
        stock: 35,
      },
      {
        productName: 'Fairy String Lights',
        price: 1200,
        image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=500',
        description: '100ft warm white fairy string lights',
        vendor: vendors[3]._id,
        category: 'Lighting',
        stock: 150,
      },
      {
        productName: 'Uplighting Kit',
        price: 5500,
        image: 'https://images.unsplash.com/photo-1520262494112-9fe481d36ec3?w=500',
        description: 'Set of 12 wireless LED uplights with remote',
        vendor: vendors[3]._id,
        category: 'Lighting',
        stock: 20,
      },
      {
        productName: 'Chandelier Rental',
        price: 8000,
        image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=500',
        description: 'Elegant crystal chandelier for venue decoration',
        vendor: vendors[3]._id,
        category: 'Lighting',
        stock: 10,
      },
      {
        productName: 'Spotlights Set',
        price: 6000,
        image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=500',
        description: 'Professional spotlights for stage or event highlighting',
        vendor: vendors[3]._id,
        category: 'Lighting',
        stock: 18,
      }
    );

    await Product.create(products);

    console.log('Products created...');

    console.log('\n=== SEED DATA SUMMARY ===');
    console.log('\nAdmin Credentials:');
    console.log('Email: admin@example.com');
    console.log('Password: admin123');

    console.log('\nUser Credentials:');
    console.log('1. Email: john@example.com, Password: password123');
    console.log('2. Email: jane@example.com, Password: password123');

    console.log('\nVendor Credentials:');
    console.log('1. Catering - Email: catering@example.com, Password: vendor123');
    console.log('2. Florist - Email: florist@example.com, Password: vendor123');
    console.log('3. Decoration - Email: decoration@example.com, Password: vendor123');
    console.log('4. Lighting - Email: lighting@example.com, Password: vendor123');

    console.log('\n✅ Database seeded successfully with 24 products!');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

connectDB().then(() => seedData());
