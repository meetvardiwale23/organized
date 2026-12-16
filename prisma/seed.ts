import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database with hierarchical structure...');

  // Create Genres
  const abhang = await prisma.category.upsert({
    where: { name: 'Abhang' },
    update: {},
    create: { name: 'Abhang', type: 'GENRE' },
  });

  const bhajan = await prisma.category.upsert({
    where: { name: 'Bhajan' },
    update: {},
    create: { name: 'Bhajan', type: 'GENRE' },
  });

  const bollywood = await prisma.category.upsert({
    where: { name: 'Bollywood' },
    update: {},
    create: { name: 'Bollywood', type: 'GENRE' },
  });

  const natyaSangeet = await prisma.category.upsert({
    where: { name: 'Natya Sangeet' },
    update: {},
    create: { name: 'Natya Sangeet', type: 'GENRE' },
  });

  const bhavgeet = await prisma.category.upsert({
    where: { name: 'Bhavgeet' },
    update: {},
    create: { name: 'Bhavgeet', type: 'GENRE' },
  });

  console.log('Created genres:', [abhang, bhajan, bollywood, natyaSangeet, bhavgeet].map(g => g.name));

  // Create Deities (children of Bhajan - traditional devotional songs)
  const vitthal = await prisma.category.upsert({
    where: { name: 'Vitthal' },
    update: { parentId: bhajan.id },
    create: { name: 'Vitthal', type: 'DEITY', parentId: bhajan.id },
  });

  const krishna = await prisma.category.upsert({
    where: { name: 'Krishna' },
    update: { parentId: bhajan.id },
    create: { name: 'Krishna', type: 'DEITY', parentId: bhajan.id },
  });

  const ganesh = await prisma.category.upsert({
    where: { name: 'Ganesh' },
    update: { parentId: bhajan.id },
    create: { name: 'Ganesh', type: 'DEITY', parentId: bhajan.id },
  });

  const shiva = await prisma.category.upsert({
    where: { name: 'Shiva' },
    update: { parentId: bhajan.id },
    create: { name: 'Shiva', type: 'DEITY', parentId: bhajan.id },
  });

  const devi = await prisma.category.upsert({
    where: { name: 'Devi' },
    update: { parentId: bhajan.id },
    create: { name: 'Devi', type: 'DEITY', parentId: bhajan.id },
  });

  const hanuman = await prisma.category.upsert({
    where: { name: 'Hanuman' },
    update: { parentId: bhajan.id },
    create: { name: 'Hanuman', type: 'DEITY', parentId: bhajan.id },
  });

  const rama = await prisma.category.upsert({
    where: { name: 'Rama' },
    update: { parentId: bhajan.id },
    create: { name: 'Rama', type: 'DEITY', parentId: bhajan.id },
  });

  const dattatreya = await prisma.category.upsert({
    where: { name: 'Dattatreya' },
    update: { parentId: bhajan.id },
    create: { name: 'Dattatreya', type: 'DEITY', parentId: bhajan.id },
  });

  console.log('Created deities:', [vitthal, krishna, ganesh, shiva, devi, hanuman, rama, dattatreya].map(d => d.name));

  // Create Languages (children of Vitthal - representative example)
  const marathi = await prisma.category.upsert({
    where: { name: 'Marathi' },
    update: { parentId: vitthal.id },
    create: { name: 'Marathi', type: 'LANGUAGE', parentId: vitthal.id },
  });

  const hindi = await prisma.category.upsert({
    where: { name: 'Hindi' },
    update: { parentId: krishna.id },
    create: { name: 'Hindi', type: 'LANGUAGE', parentId: krishna.id },
  });

  const sanskrit = await prisma.category.upsert({
    where: { name: 'Sanskrit' },
    update: { parentId: shiva.id },
    create: { name: 'Sanskrit', type: 'LANGUAGE', parentId: shiva.id },
  });

  const english = await prisma.category.upsert({
    where: { name: 'English' },
    update: { parentId: devi.id },
    create: { name: 'English', type: 'LANGUAGE', parentId: devi.id },
  });

  const gujarati = await prisma.category.upsert({
    where: { name: 'Gujarati' },
    update: { parentId: hanuman.id },
    create: { name: 'Gujarati', type: 'LANGUAGE', parentId: hanuman.id },
  });

  const kannada = await prisma.category.upsert({
    where: { name: 'Kannada' },
    update: { parentId: rama.id },
    create: { name: 'Kannada', type: 'LANGUAGE', parentId: rama.id },
  });

  const tamil = await prisma.category.upsert({
    where: { name: 'Tamil' },
    update: { parentId: natyaSangeet.id === natyaSangeet.id ? natyaSangeet.id : undefined },
    create: { name: 'Tamil', type: 'LANGUAGE', parentId: natyaSangeet.id },
  });

  const telugu = await prisma.category.upsert({
    where: { name: 'Telugu' },
    update: { parentId: bollywood.id === bollywood.id ? bollywood.id : undefined },
    create: { name: 'Telugu', type: 'LANGUAGE', parentId: bollywood.id },
  });

  console.log('Created languages:', [marathi, hindi, sanskrit, english, gujarati, kannada, tamil, telugu].map(l => l.name));

  // Create some sample scraped sources
  await prisma.scrapedSource.upsert({
    where: { name: 'SaReGaMa' },
    update: {},
    create: {
      name: 'SaReGaMa',
      baseUrl: 'https://www.saregama.com',
      searchUrl: 'https://www.saregama.com/search?q=',
      selectors: JSON.stringify({
        lyrics: '.lyrics-content, .song-lyrics',
        title: 'h1, .song-title',
      }),
    },
  });

  await prisma.scrapedSource.upsert({
    where: { name: 'LyricsMint' },
    update: {},
    create: {
      name: 'LyricsMint',
      baseUrl: 'https://lyricsmint.com',
      searchUrl: 'https://lyricsmint.com/search/',
      selectors: JSON.stringify({
        lyrics: '.lyrics, .song-lyrics, .entry-content',
        title: 'h1.entry-title, .song-title',
      }),
    },
  });

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });