import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { BorrowStatus } from '@prisma/client';

export class CreateBorrowRequestDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  bookId?: number;

  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  bookIds?: number[];
}

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status!: BorrowStatus;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsDateString()
  returnDate?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  ratePerDay?: number;
}
