import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
@UseGuards(AuthGuard('jwt'))
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateBookingDto) {
    const userId = req.user.userId ?? req.user.sub ?? req.user.id;
    return this.bookingsService.create(userId, dto);
  }

  @Get()
  findAll(@Req() req: any) {
    const role = req.user?.role;
    if (role === 'LIBRARIAN' || role === 'ADMIN') {
      return this.bookingsService.findAll();
    }
    const userId = req.user.userId ?? req.user.sub ?? req.user.id;
    return this.bookingsService.findByUser(userId);
  }
}
