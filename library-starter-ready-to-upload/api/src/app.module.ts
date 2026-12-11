import { Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { BorrowRequestsModule } from './borrow-requests/borrow-requests.module';
import { BookingsModule } from './bookings/bookings.module';

@Module({
  imports: [BorrowRequestsModule, BookingsModule],
  providers: [PrismaService],
})
export class AppModule {}
