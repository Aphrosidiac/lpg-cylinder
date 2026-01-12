const bcrypt = require('bcryptjs');
const { initDatabase } = require('./db');
const {
    userQueries,
    cylinderQueries,
    lorryQueries,
    driverQueries,
    auditLogQueries
} = require('./queries');

const SALT_ROUNDS = 10;

async function seedDatabase() {
    console.log('Starting database seed...');

    // Initialize database
    await initDatabase();

    try {
        // Create default users
        console.log('Creating users...');
        const users = [
            { username: 'admin', password: 'admin123', fullName: 'System Administrator', role: 'Admin' },
            { username: 'store1', password: 'admin123', fullName: 'Store Manager', role: 'Store' },
            { username: 'driver1', password: 'admin123', fullName: 'Driver One', role: 'Driver' },
            { username: 'manager1', password: 'admin123', fullName: 'Operations Manager', role: 'Manager' }
        ];

        for (const user of users) {
            const passwordHash = await bcrypt.hash(user.password, SALT_ROUNDS);
            try {
                userQueries.create(user.username, passwordHash, user.fullName, user.role);
                console.log(`  ✓ Created user: ${user.username}`);
            } catch (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    console.log(`  - User ${user.username} already exists`);
                } else {
                    throw err;
                }
            }
        }

        // Create lorries
        console.log('\nCreating lorries...');
        const lorries = [
            { registration: 'WXY 1234', capacity: 50 },
            { registration: 'WXY 5678', capacity: 40 },
            { registration: 'WXY 9012', capacity: 60 }
        ];

        for (const lorry of lorries) {
            try {
                lorryQueries.create(lorry.registration, lorry.capacity);
                console.log(`  ✓ Created lorry: ${lorry.registration}`);
            } catch (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    console.log(`  - Lorry ${lorry.registration} already exists`);
                } else {
                    throw err;
                }
            }
        }

        // Create drivers
        console.log('\nCreating drivers...');
        const drivers = [
            { name: 'Ahmad bin Hassan', contact: '012-3456789', lorryId: 1 },
            { name: 'Kumar Rajesh', contact: '012-9876543', lorryId: 2 },
            { name: 'Lee Wei Ming', contact: '012-5555555', lorryId: 3 }
        ];

        for (const driver of drivers) {
            try {
                driverQueries.create(driver.name, driver.contact, driver.lorryId);
                console.log(`  ✓ Created driver: ${driver.name}`);
            } catch (err) {
                console.log(`  - Driver may already exist: ${driver.name}`);
            }
        }

        // Create cylinders
        console.log('\nCreating cylinders...');
        const cylinderCount = 120;
        let created = 0;

        for (let i = 1; i <= cylinderCount; i++) {
            const serialNumber = `CYL-${String(i).padStart(5, '0')}`;
            const isFull = Math.random() > 0.3 ? 1 : 0; // 70% full, 30% empty

            try {
                cylinderQueries.create(serialNumber, isFull);
                created++;
            } catch (err) {
                if (!err.message.includes('UNIQUE constraint failed')) {
                    throw err;
                }
            }
        }
        console.log(`  ✓ Created ${created} cylinders`);

        // Create audit log entry
        auditLogQueries.create(1, 'SEED_DATA', 'System', null, 'Database seeded with initial data', null);

        console.log('\n✅ Database seed completed successfully!');
        console.log('\nDefault Login Credentials:');
        console.log('  Admin    - Username: admin    | Password: admin123');
        console.log('  Store    - Username: store1   | Password: admin123');
        console.log('  Driver   - Username: driver1  | Password: admin123');
        console.log('  Manager  - Username: manager1 | Password: admin123');

    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }

    process.exit(0);
}

// Run seed if executed directly
if (require.main === module) {
    seedDatabase();
}

module.exports = { seedDatabase };
