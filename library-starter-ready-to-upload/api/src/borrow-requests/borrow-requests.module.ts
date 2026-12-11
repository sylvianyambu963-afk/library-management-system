import { Module } from '@nestjs/common';
import { BorrowRequestsController } from './borrow-requests.controller';
import { BorrowRequestsService } from './borrow-requests.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [BorrowRequestsController],
  providers: [BorrowRequestsService, PrismaService],
})
export class BorrowRequestsModule {}
