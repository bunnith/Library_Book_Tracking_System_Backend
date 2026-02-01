// src/reading-tables/dto/update-reading-table.dto.ts
import { PartialType } from '@nestjs/swagger';
import { CreateReadingTableDto } from './create-reading-table.dto';

export class UpdateReadingTableDto extends PartialType(CreateReadingTableDto) {}