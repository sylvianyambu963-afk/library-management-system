import { Test } from '@nestjs/testing';
import { ExecutionContext, INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AuthGuard } from '@nestjs/passport';
import { BookingsModule } from '../src/bookings/bookings.module';
import { BorrowRequestsModule } from '../src/borrow-requests/borrow-requests.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('API e2e', () => {
  let app: INestApplication;
  const prismaMock = {
    booking: { findFirst: jest.fn(), create: jest.fn(), findMany: jest.fn() },
    borrowRequest: { create: jest.fn(), findMany: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
  };

  beforeAll(async () => {
    const modRef = await Test.createTestingModule({
      imports: [BookingsModule, BorrowRequestsModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .overrideGuard(AuthGuard('jwt'))
      .useValue({
        canActivate: (ctx: ExecutionContext) => {
          ctx.switchToHttp().getRequest().user = { userId: 1, role: 'LIBRARIAN' };
          return true;
        },
      })
      .compile();

    app = modRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('throws 409 when booking overlaps', async () => {
    prismaMock.booking.findFirst.mockResolvedValue({ id: 1 });
    await request(app.getHttpServer())
      .post('/bookings')
      .send({ spaceId: 1, date: '2026-08-01', startTime: '10:00', endTime: '11:00' })
      .expect(409);
  });
});
