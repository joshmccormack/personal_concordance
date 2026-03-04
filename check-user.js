const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');

async function checkUser() {
  console.log('Checking user in database...');
  
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        name: true,
        password: true,
        createdAt: true
      }
    });

    console.log('\nUsers found in database:', users.length);
    
    users.forEach(user => {
      console.log(`\nUser: ${user.username} (${user.email})`);
      console.log(`ID: ${user.id}`);
      console.log(`Name: ${user.name}`);
      console.log(`Created: ${user.createdAt}`);
      console.log(`Password hash: ${user.password}`);
      
      // Test password
      const testPassword = 'testpassword';
      const isMatch = bcrypt.compareSync(testPassword, user.password);
      console.log(`Password matches 'testpassword': ${isMatch}`);
    });
  } catch (error) {
    console.error('Error checking user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUser();
