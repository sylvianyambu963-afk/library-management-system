import { ConflictException, Injectable } from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: dto.date,
        status: BookingStatus.CONFIRMED,
        startTime: { lt: dto.endTime },
        endTime: { gt: dto.startTime },
      },
    });
    if (conflict) {
      throw new ConflictException('Time slot overlaps with an existing booking');
    }
    return this.prisma.booking.create({
      data: { ...dto, userId, status: BookingStatus.CONFIRMED },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({ include: { space: true, user: true } });
  }
}
