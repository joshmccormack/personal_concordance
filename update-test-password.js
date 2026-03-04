const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');

async function updateTestPassword() {
  const newPassword = 'testpassword';
  const hashedPassword = bcrypt.hashSync(newPassword, 10);
  
  try {
    const updatedUser = await prisma.user.update({
      where: { email: 'testuser@example.com' },
      data: { password: hashedPassword }
    });
    
    console.log('Password updated for user:', updatedUser.email);
    console.log('New password has been set to "testpassword"');
  } catch (error) {
    console.error('Error updating password:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateTestPassword();
