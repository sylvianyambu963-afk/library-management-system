import { PartialType } from '@nestjs/mapped-types';
import { CreateBookDto } from './create-book.dto';

// Same validators as create, but every field is optional
export class UpdateBookDto extends PartialType(CreateBookDto) {}
