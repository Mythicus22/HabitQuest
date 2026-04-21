import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seeding...');
  
  const passwordHash = await bcrypt.hash('12345678', 10);
  
  const user = await prisma.user.upsert({
    where: { username: 'devansh' },
    update: {},
    create: {
      username: 'devansh',
      passwordHash,
      level: 42,
      xp: 1240,
      gold: 450,
      hp: 45,
      maxHp: 50,
      strength: 42,
      intelligence: 38,
      vitality: 55,
      luck: 12,
      avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCE0BiH9K3bYxGb0BnTNUpilTL7hyj9nigSTiAREB3qZYkN6bYRNeeu9OuWx4jzcl0hQoWFnBvGzCPhXp_OL9RyHAb3KchHDzJqUJC3NQHCjZCbD46xy4kV-POJCzHx6IUOLZvL1i7EQUs27RUKLLyVc8kv8ksJCEV1JZJHkUSaW1JIDfDWYF2239kvXD9VceJ4Shb_MurgNar0lGhB1ryEZUK7B-BToWnBsCug5t7ueMviBOi7qgHdn8bma-QzxRy1UiroqWpcPUxv'
    }
  });

  console.log(`Created demo user: ${user.username}`);

  // Create tasks
  await prisma.task.createMany({
    data: [
      {
        userId: user.id,
        type: 'habit',
        title: 'Drink Water',
        goldReward: 0,
        attributeTag: 'vitality',
      },
      {
        userId: user.id,
        type: 'habit',
        title: 'Avoid Junk Food',
        goldReward: 0,
        attributeTag: 'vitality',
      },
      {
        userId: user.id,
        type: 'daily',
        title: 'Exercise 30m',
        goldReward: 50,
        attributeTag: 'strength',
        streak: 3,
      },
      {
        userId: user.id,
        type: 'daily',
        title: 'Meditate 10m',
        goldReward: 25,
        attributeTag: 'intelligence',
        completedToday: true,
      },
      {
        userId: user.id,
        type: 'todo',
        title: 'Read 10 pages',
        goldReward: 10,
        attributeTag: 'intelligence',
      },
      {
        userId: user.id,
        type: 'todo',
        title: 'Write dev blog post',
        goldReward: 100,
        attributeTag: 'discipline',
      }
    ]
  });

  // Create Rewards
  await prisma.reward.createMany({
    data: [
      {
        userId: user.id,
        title: '1hr Gaming',
        cost: 100,
        icon: 'videogame_asset'
      },
      {
        userId: user.id,
        title: 'Sweet Treat',
        cost: 50,
        icon: 'icecream'
      },
      {
        userId: user.id,
        title: 'Steel Buckler',
        cost: 1000,
        icon: 'shield'
      }
    ]
  });

  // Create Guild
  const guild = await prisma.guild.create({
    data: {
      name: 'Iron Guard',
      description: 'The finest warriors of the realm.'
    }
  });

  await prisma.guildMember.create({
    data: {
      guildId: guild.id,
      userId: user.id,
      role: 'leader'
    }
  });

  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
