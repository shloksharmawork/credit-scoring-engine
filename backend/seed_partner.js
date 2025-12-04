const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        await prisma.partnerApp.upsert({
            where: { apiKey: 'test-api-key' },
            update: {},
            create: {
                name: 'Test Partner',
                apiKey: 'test-api-key'
            }
        });
        console.log('Partner API Key seeded.');
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
