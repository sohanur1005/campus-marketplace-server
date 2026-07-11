import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { env } from '../config/env.js';
import { University } from '../modules/university/university.model.js';
import { Department } from '../modules/department/department.model.js';
import { Category } from '../modules/category/category.model.js';
import { User } from '../modules/user/user.model.js';
import { Product } from '../modules/product/product.model.js';
import { hashPassword } from '../utils/crypto.js';
import { StudentVerificationStatus } from '../constants/enums.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(env.MONGODB_URI);
    console.log('✅ Connected to MongoDB.');

    // 1. Clear existing data
    console.log('🧹 Clearing collections...');
    await University.deleteMany({});
    await Department.deleteMany({});
    await Category.deleteMany({});
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('✅ Collections cleared.');

    // 2. Seed Universities
    console.log('🌱 Seeding Universities...');
    const stateUniv = await University.create({
      name: 'State University',
      campus: 'Main Campus',
      departments: ['Computer Science', 'Electrical Engineering'],
      status: 'ACTIVE',
    });

    const techInst = await University.create({
      name: 'Tech Institute of Technology',
      campus: 'North Campus',
      departments: ['Mechanical Engineering', 'Chemistry'],
      status: 'ACTIVE',
    });
    console.log('✅ Universities seeded.');

    // 3. Seed Departments
    console.log('🌱 Seeding Departments...');
    const csDept = await Department.create({
      name: 'Computer Science',
      shortCode: 'CS',
      university: stateUniv._id,
      status: 'ACTIVE',
    });

    const eeDept = await Department.create({
      name: 'Electrical Engineering',
      shortCode: 'EE',
      university: stateUniv._id,
      status: 'ACTIVE',
    });

    const meDept = await Department.create({
      name: 'Mechanical Engineering',
      shortCode: 'ME',
      university: techInst._id,
      status: 'ACTIVE',
    });
    console.log('✅ Departments seeded.');

    // 4. Seed Categories
    console.log('🌱 Seeding Categories...');
    const catTextbooks = await Category.create({
      name: 'Textbooks',
      description: 'Course study guides, reading list books and guides',
      icon: '📖',
      status: 'ACTIVE',
    });

    const catElectronics = await Category.create({
      name: 'Electronics',
      description: 'Calculators, chargers, keyboards, screens and accessories',
      icon: '💻',
      status: 'ACTIVE',
    });

    const catFurniture = await Category.create({
      name: 'Housing & Furniture',
      description: 'Dorm desks, chairs, lamps, mirrors and small organizers',
      icon: '🛋️',
      status: 'ACTIVE',
    });

    const catClothing = await Category.create({
      name: 'Apparel & Clothing',
      description: 'University hoodies, shirts, caps and sports items',
      icon: '👕',
      status: 'ACTIVE',
    });

    const catCycles = await Category.create({
      name: 'Cycles & Transport',
      description: 'Bicycles, skateboards and related accessories',
      icon: '🚲',
      status: 'ACTIVE',
    });
    console.log('✅ Categories seeded.');

    // 5. Seed Users
    console.log('🌱 Seeding Users...');
    const passwordHash = await hashPassword('password123');

    // Super Admin
    const superAdmin = await User.create({
      name: 'Super Admin User',
      email: 'superadmin@campus.edu',
      password: passwordHash,
      role: 'SUPER_ADMIN',
      studentVerificationStatus: StudentVerificationStatus.APPROVED,
      university: stateUniv._id,
      department: csDept._id,
      studentId: 'SA-0001',
      bio: 'Head administrator for Campus Marketplace.',
      phone: '1234567890',
    });

    // Regular Admin
    const admin = await User.create({
      name: 'Marketplace Moderator',
      email: 'admin@campus.edu',
      password: passwordHash,
      role: 'ADMIN',
      studentVerificationStatus: StudentVerificationStatus.APPROVED,
      university: stateUniv._id,
      department: csDept._id,
      studentId: 'A-0002',
      bio: 'Marketplace product listings reviewer and moderator.',
    });

    // Students
    const sellerStudent = await User.create({
      name: 'John Seller',
      email: 'john.seller@campus.edu',
      password: passwordHash,
      role: 'STUDENT',
      studentVerificationStatus: StudentVerificationStatus.APPROVED,
      university: stateUniv._id,
      department: csDept._id,
      studentId: 'S-2024-001',
      bio: 'Graduating senior clearing dorm utilities and books.',
      phone: '0987654321',
      socialLinks: { github: 'https://github.com' },
    });

    const buyerStudent = await User.create({
      name: 'Jane Buyer',
      email: 'jane.buyer@campus.edu',
      password: passwordHash,
      role: 'STUDENT',
      studentVerificationStatus: StudentVerificationStatus.APPROVED,
      university: stateUniv._id,
      department: eeDept._id,
      studentId: 'S-2025-992',
      bio: 'Freshman student looking for cheap gadgets and books.',
    });

    const pendingStudent = await User.create({
      name: 'Mark Pending',
      email: 'mark.pending@campus.edu',
      password: passwordHash,
      role: 'STUDENT',
      studentVerificationStatus: StudentVerificationStatus.PENDING,
      university: techInst._id,
      department: meDept._id,
      studentId: 'T-2026-444',
      bio: 'Just registered student waiting for account approval.',
    });
    console.log('✅ Users seeded.');

    console.log('🌱 Seeding Products...');
    // Product 1: Phoenix Gear Bicycle
    await Product.create({
      title: 'Phoenix Gear Bicycle - 24 Speed',
      description: 'Excellent cycle with Shimano gears and hydraulic suspension. Great for commuting between halls and departments in campus.',
      category: catCycles._id,
      condition: 'GOOD',
      price: 12500,
      exchangeAvailable: true,
      images: ['https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=500&fit=crop'],
      campus: 'Mir Mosharraf Hossain Hall, JU',
      university: stateUniv._id,
      availability: 'AVAILABLE',
      status: 'APPROVED',
      productType: 'SALE',
      seller: sellerStudent._id,
      views: 95,
    });

    // Product 2: Study Table & Ergonomic Mesh Chair
    await Product.create({
      title: 'Study Table & Ergonomic Mesh Chair',
      description: 'Solid wood table. Very durable and has spacious drawers. Includes an ergonomic mesh back office chair with wheels. Great height adjustment.',
      category: catFurniture._id,
      condition: 'LIKE_NEW',
      price: 7500,
      exchangeAvailable: true,
      images: ['https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=500&fit=crop'],
      campus: 'Merul Badda, BRACU',
      university: stateUniv._id,
      availability: 'AVAILABLE',
      status: 'APPROVED',
      productType: 'SALE',
      seller: sellerStudent._id,
      views: 156,
    });

    // Product 3: CSE Textbook Bundle
    await Product.create({
      title: 'CSE Textbook Bundle: CLRS Algorithms + Database Systems',
      description: 'Introduction to Algorithms (CLRS 3rd Edition) and Database System Concepts. Essential textbooks for CSE juniors. Clean pages, no highlights.',
      category: catTextbooks._id,
      condition: 'GOOD',
      price: 1200,
      exchangeAvailable: true,
      images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&fit=crop'],
      campus: 'Curzon Hall, DU',
      university: stateUniv._id,
      availability: 'AVAILABLE',
      status: 'APPROVED',
      productType: 'SALE',
      seller: sellerStudent._id,
      views: 42,
    });

    // Product 4: Jahangirnagar University Commemorative Hoodie
    await Product.create({
      title: 'Jahangirnagar University Hoodie',
      description: 'Official JU commemorative hoodie. Size XL, comfortable material. Trade available for CS study books or accessories.',
      category: catClothing._id,
      condition: 'GOOD',
      price: 1200,
      exchangeAvailable: true,
      images: ['https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&fit=crop'],
      campus: 'Mir Mosharraf Hossain Hall, JU',
      university: stateUniv._id,
      availability: 'AVAILABLE',
      status: 'APPROVED',
      productType: 'EXCHANGE',
      seller: sellerStudent._id,
      views: 15,
    });

    // Product 5: RFL Double 5-Drawer Wardrobe
    await Product.create({
      title: 'RFL Wardrobe (Double 5-Drawer)',
      description: 'Very spacious and durable wardrobe for student dorm rooms. Red and black color. In excellent condition.',
      category: catFurniture._id,
      condition: 'GOOD',
      price: 4500,
      exchangeAvailable: false,
      images: ['https://images.unsplash.com/photo-1540518614846-7eded433c457?w=500&fit=crop'],
      campus: 'Curzon Hall, DU',
      university: stateUniv._id,
      availability: 'AVAILABLE',
      status: 'APPROVED',
      productType: 'SALE',
      seller: sellerStudent._id,
      views: 28,
    });

    // Product 6: Walton Primo H10 Smartphone
    await Product.create({
      title: 'Walton Primo H10 Smartphone',
      description: 'Used as a secondary device for app testing. Battery health is great, charger and earphone included. Works perfectly.',
      category: catElectronics._id,
      condition: 'GOOD',
      price: 8500,
      exchangeAvailable: false,
      images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&fit=crop'],
      campus: 'Main Campus',
      university: stateUniv._id,
      availability: 'AVAILABLE',
      status: 'APPROVED',
      productType: 'SALE',
      seller: sellerStudent._id,
      views: 34,
    });
    console.log('✅ Products seeded.');

    console.log('🎉 DATABASE SEEDING COMPLETED SUCCESSFULY!');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('💥 Database seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
