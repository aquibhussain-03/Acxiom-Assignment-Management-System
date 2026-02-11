const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Event = require('./models/Event');

dotenv.config();

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

// Seed data
const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany();
    await Event.deleteMany();
    console.log('Existing data cleared');

    // Create Admin User
    const admin = await User.create({
      username: 'admin',
      email: 'admin@eventmanagement.com',
      password: 'admin123',
      fullName: 'System Administrator',
      phone: '1234567890',
      role: 'admin',
    });
    console.log('Admin user created:', admin.username);

    // Create Regular User
    const user = await User.create({
      username: 'user1',
      email: 'user1@example.com',
      password: 'user123',
      fullName: 'John Doe',
      phone: '9876543210',
      role: 'user',
    });
    console.log('Regular user created:', user.username);

    // Create Sample Events
    const events = await Event.insertMany([
      {
        eventName: 'Tech Conference 2024',
        eventType: 'Conference',
        description: 'Annual technology conference featuring latest innovations',
        venue: 'Convention Center, Hall A',
        eventDate: new Date('2024-06-15'),
        startTime: '09:00',
        endTime: '17:00',
        capacity: 500,
        registeredCount: 0,
        fee: 50,
        status: 'upcoming',
        createdBy: admin._id,
      },
      {
        eventName: 'Web Development Workshop',
        eventType: 'Workshop',
        description: 'Hands-on workshop on modern web development',
        venue: 'Training Room 101',
        eventDate: new Date('2024-07-20'),
        startTime: '10:00',
        endTime: '16:00',
        capacity: 30,
        registeredCount: 0,
        fee: 25,
        status: 'upcoming',
        createdBy: admin._id,
      },
      {
        eventName: 'AI & Machine Learning Seminar',
        eventType: 'Seminar',
        description: 'Exploring the future of AI and ML',
        venue: 'Auditorium',
        eventDate: new Date('2024-08-10'),
        startTime: '14:00',
        endTime: '18:00',
        capacity: 200,
        registeredCount: 0,
        fee: 0,
        status: 'upcoming',
        createdBy: admin._id,
      },
    ]);
    console.log(`${events.length} sample events created`);

    console.log('\n✅ Seed data successfully created!');
    console.log('\n📝 Login Credentials:');
    console.log('Admin:');
    console.log('  Username: admin');
    console.log('  Password: admin123');
    console.log('\nUser:');
    console.log('  Username: user1');
    console.log('  Password: user123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

// Run seed function
seedData();