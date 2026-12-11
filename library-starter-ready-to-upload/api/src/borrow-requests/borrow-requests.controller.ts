import { Body, Controller, ForbiddenException, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto, UpdateBorrowRequestDto } from './dto/create-borrow-request.dto';

@Controller('borrow-requests')
@UseGuards(AuthGuard('jwt'))
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateBorrowRequestDto) {
    return this.service.create(req.user.userId ?? req.user.id, dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Patch(':id')
  update(@Req() req: any, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBorrowRequestDto) {
    if (req.user?.role !== 'LIBRARIAN') {
      throw new ForbiddenException('Librarian only');
    }
    return this.service.updateStatus(id, dto);
  }
}
