const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const products = require('./seedData');
const preBuiltPCs = require('./prebuiltSeedData');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clear existing records
  await prisma.consultationRequest.deleteMany({});
  await prisma.preOrder.deleteMany({});
  await prisma.pCRequirement.deleteMany({});
  await prisma.preBuiltPC.deleteMany({});
  await prisma.activityLog.deleteMany({});
  await prisma.userSession.deleteMany({});
  await prisma.passwordResetToken.deleteMany({});
  await prisma.userProfile.deleteMany({});
  await prisma.wishlistItem.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.cart.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.savedBuildItem.deleteMany({});
  await prisma.savedBuild.deleteMany({});
  await prisma.productReview.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.user.deleteMany({});

  // Seed Admin user (12 salt rounds)
  const hashedAdminPassword = await bcrypt.hash('Admin@123', 12);
  const adminUser = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@pcbuilder.ai',
      password: hashedAdminPassword,
      role: 'ADMIN',
      phone: '+91 9876543210',
      emailVerified: true,
      profile: {
        create: {
          address: 'Tech Park, Suite 404',
          city: 'Bengaluru',
          state: 'Karnataka',
          country: 'India',
          pincode: '560001',
          preferredLanguage: 'en',
          budgetPreference: 'HIGH_END',
          favoriteBrand: 'NVIDIA'
        }
      }
    }
  });

  const hashedUserPassword = await bcrypt.hash('User@123', 12);
  const demoUser = await prisma.user.create({
    data: {
      name: 'Rahul Sharma',
      email: 'rahul@example.com',
      password: hashedUserPassword,
      role: 'USER',
      phone: '+91 9123456789',
      emailVerified: true,
      profile: {
        create: {
          address: 'MG Road, Indiranagar',
          city: 'Bengaluru',
          state: 'Karnataka',
          country: 'India',
          pincode: '560038',
          preferredLanguage: 'en',
          budgetPreference: 'MID_RANGE',
          favoriteBrand: 'AMD'
        }
      }
    }
  });

  console.log(`Created admin user (${adminUser.email}) and demo user (${demoUser.email}) with profiles`);

  // Seed Products
  for (const prod of products) {
    let categoryEnum = String(prod.category).toUpperCase();
    let specsObj = prod.specs;
    if (typeof prod.specs === 'string') {
      try {
        specsObj = JSON.parse(prod.specs);
      } catch (e) {
        specsObj = { details: prod.specs };
      }
    }

    await prisma.product.create({
      data: {
        ...prod,
        category: categoryEnum,
        specs: specsObj
      }
    });
  }

  console.log(`Successfully seeded ${products.length} hardware components!`);

  // Seed Pre-Built PCs
  for (const build of preBuiltPCs) {
    await prisma.preBuiltPC.create({
      data: {
        name: build.name,
        category: build.category,
        description: build.description,
        purpose: build.purpose,
        totalPrice: build.totalPrice,
        discountPrice: build.discountPrice,
        warranty: build.warranty,
        stock: build.stock,
        status: build.status,
        images: build.images,
        performanceTags: build.performanceTags,
        recommendedWorkloads: build.recommendedWorkloads,
        recommendedSoftware: build.recommendedSoftware,
        isFeatured: build.isFeatured,
        rating: build.rating,
        components: build.components
      }
    });
  }

  console.log(`Successfully seeded ${preBuiltPCs.length} official Pre-Built PCs!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
