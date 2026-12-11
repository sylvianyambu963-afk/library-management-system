import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BorrowRequestsService } from './borrow-requests.service';
import {
  CreateBorrowRequestDto,
  UpdateBorrowRequestDto,
} from './dto/create-borrow-request.dto';

@Controller('borrow-requests')
@UseGuards(AuthGuard('jwt'))
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  private ensureLibrarian(req: any) {
    const role = req.user?.role;
    if (role !== 'LIBRARIAN' && role !== 'ADMIN') {
      throw new ForbiddenException('Librarian access required');
    }
  }

  @Post()
  create(@Req() req: any, @Body() dto: CreateBorrowRequestDto) {
    const userId = req.user.userId ?? req.user.sub ?? req.user.id;
    return this.borrowRequestsService.create(userId, dto);
  }

  @Get()
  findAll(@Req() req: any) {
    const role = req.user?.role;
    if (role === 'LIBRARIAN' || role === 'ADMIN') {
      return this.borrowRequestsService.findAll();
    }
    const userId = req.user.userId ?? req.user.sub ?? req.user.id;
    return this.borrowRequestsService.findByUser(userId);
  }

  @Patch(':id')
  updateStatus(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    this.ensureLibrarian(req);
    return this.borrowRequestsService.updateStatus(id, dto);
  }
}
