import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const catalog: Record<string, { description: string; books: [string, string, string, number][] }> = {
  'Science Fiction': {
    description: 'Speculative futures and technology',
    books: [
      ['Dune', 'Frank Herbert', '9780441013593', 1965],
      ['Neuromancer', 'William Gibson', '9780441569595', 1984],
      ['The Left Hand of Darkness', 'Ursula K. Le Guin', '9780441478125', 1969],
      ['Foundation', 'Isaac Asimov', '9780553293357', 1951],
    ],
  },
  Fantasy: {
    description: 'Magic, myth and invented worlds',
    books: [
      ['The Hobbit', 'J.R.R. Tolkien', '9780547928227', 1937],
      ['A Wizard of Earthsea', 'Ursula K. Le Guin', '9780547773742', 1968],
      ['The Name of the Wind', 'Patrick Rothfuss', '9780756404741', 2007],
      ['Mistborn', 'Brandon Sanderson', '9780765311788', 2006],
    ],
  },
  Mystery: {
    description: 'Crime, detection and suspense',
    books: [
      ['And Then There Were None', 'Agatha Christie', '9780062073488', 1939],
      ['The Big Sleep', 'Raymond Chandler', '9780394758282', 1939],
      ['Gone Girl', 'Gillian Flynn', '9780307588371', 2012],
      ['The Girl with the Dragon Tattoo', 'Stieg Larsson', '9780307454546', 2005],
    ],
  },
  'Non-Fiction': {
    description: 'History, science and real-world ideas',
    books: [
      ['Sapiens', 'Yuval Noah Harari', '9780062316097', 2011],
      ['A Brief History of Time', 'Stephen Hawking', '9780553380163', 1988],
      ['The Immortal Life of Henrietta Lacks', 'Rebecca Skloot', '9781400052189', 2010],
      ['Educated', 'Tara Westover', '9780399590504', 2018],
    ],
  },
};

async function main() {
  // Clear in dependency order so the seed is re-runnable
  await prisma.review.deleteMany();
  await prisma.book.deleteMany();
  await prisma.genre.deleteMany();
  await prisma.user.deleteMany();

  for (const [name, { description, books }] of Object.entries(catalog)) {
    await prisma.genre.create({
      data: {
        name,
        description,
        books: {
          create: books.map(([title, author, isbn, publishedAt]) => ({
            title,
            author,
            isbn,
            publishedAt,
            totalCopies: 3,
          })),
        },
      },
    });
  }

  // Demo accounts. Password for both: Password123!  (change/remove before real use)
  const password = await bcrypt.hash('Password123!', 10);
  await prisma.user.createMany({
    data: [
      { email: 'librarian@example.com', name: 'Lena Librarian', password, role: Role.LIBRARIAN },
      { email: 'patron@example.com', name: 'Paul Patron', password, role: Role.PATRON },
    ],
  });

  const [genres, books] = await Promise.all([prisma.genre.count(), prisma.book.count()]);
  console.log(`Seeded ${genres} genres and ${books} books.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
