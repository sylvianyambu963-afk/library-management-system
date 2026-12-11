import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateBorrowRequestDto,
  UpdateBorrowRequestDto,
} from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const ids =
      dto.bookIds && dto.bookIds.length > 0
        ? Array.from(new Set(dto.bookIds))
        : dto.bookId !== undefined
          ? [dto.bookId]
          : [];

    if (ids.length === 0) {
      throw new BadRequestException('Provide bookId or a non-empty bookIds array');
    }

    const books = await this.prisma.book.findMany({
      where: { id: { in: ids } },
    });

    if (books.length !== ids.length) {
      throw new NotFoundException('One or more requested books were not found');
    }

    const unavailable = books.find((b) => b.availableCopies < 1);
    if (unavailable) {
      throw new BadRequestException(`Book "${unavailable.title}" has no available copies`);
    }

    const created = await this.prisma.$transaction(
      ids.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
            status: BorrowStatus.PENDING,
          },
          include: {
            book: true,
            user: { select: { id: true, name: true, email: true } },
          },
        }),
      ),
    );

    return created.length === 1 && dto.bookId !== undefined ? created[0] : created;
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        book: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async findByUser(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { book: true },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: { book: true },
    });

    if (!existing) {
      throw new NotFoundException(`BorrowRequest #${id} not found`);
    }

    let dueDate = dto.dueDate ? new Date(dto.dueDate) : existing.dueDate;
    let returnDate = existing.returnDate;
    let fineAmount = existing.fineAmount;

    if (dto.status === BorrowStatus.APPROVED && existing.status !== BorrowStatus.APPROVED) {
      if (existing.book.availableCopies < 1) {
        throw new BadRequestException('No available copies to approve this request');
      }
      if (!dueDate) {
        const defaultDue = new Date();
        defaultDue.setDate(defaultDue.getDate() + 14);
        dueDate = defaultDue;
      }
    }

    if (dto.status === BorrowStatus.RETURNED) {
      returnDate = dto.returnDate ? new Date(dto.returnDate) : new Date();
      if (dueDate) {
        fineAmount = calculateFine(dueDate, returnDate, dto.ratePerDay ?? 1.5);
      } else {
        fineAmount = 0;
      }
    }

    return this.prisma.$transaction(async (tx) => {
      if (
        dto.status === BorrowStatus.APPROVED &&
        existing.status !== BorrowStatus.APPROVED
      ) {
        await tx.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: { decrement: 1 } },
        });
      }

      if (
        dto.status === BorrowStatus.RETURNED &&
        existing.status === BorrowStatus.APPROVED
      ) {
        await tx.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }

      return tx.borrowRequest.update({
        where: { id },
        data: {
          status: dto.status,
          dueDate,
          returnDate,
          fineAmount,
        },
        include: {
          book: true,
          user: { select: { id: true, name: true, email: true } },
        },
      });
    });
  }
}
