import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto, UpdateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const ids = dto.bookIds?.length ? dto.bookIds : dto.bookId ? [dto.bookId] : [];
    if (!ids.length) throw new BadRequestException('bookId or bookIds required');

    return this.prisma.$transaction(
      ids.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: { userId, bookId, status: BorrowStatus.PENDING },
        }),
      ),
    );
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({ include: { book: true, user: true } });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Borrow request not found');

    const dueDate = dto.dueDate ? new Date(dto.dueDate) : existing.dueDate ?? new Date(Date.now() - 3 * 86400000);
    const returnDate = dto.status === BorrowStatus.RETURNED ? (dto.returnDate ? new Date(dto.returnDate) : new Date()) : existing.returnDate;
    const fineAmount = dto.status === BorrowStatus.RETURNED && returnDate ? calculateFine(dueDate, returnDate) : existing.fineAmount;

    return this.prisma.borrowRequest.update({
      where: { id },
      data: { status: dto.status, dueDate, returnDate, fineAmount },
    });
  }
}
