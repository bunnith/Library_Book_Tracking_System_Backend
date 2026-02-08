import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ScannerService } from '../common/services/scanner.service';
import JwtAuthenticationGuard from '../authentication/guards/jwt-authentication.guard';
import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class ScanQRCodeDto {
  @ApiProperty({
    example: 'SHELF:SHELF-A1',
    description: 'Scanned QR code data',
  })
  @IsString()
  qrCode: string;
}

@ApiTags('Scanner')
@Controller('scanner')
@UseGuards(JwtAuthenticationGuard)
@ApiBearerAuth()
export class ScannerController {
  constructor(private readonly scannerService: ScannerService) {}

  @Post('scan')
  @ApiOperation({
    summary: 'Scan shelf or table QR code and get confirmation',
    description: 'Scans a QR code and returns entity details for confirmation',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns scanned entity details',
    schema: {
      example: {
        success: true,
        type: 'shelf',
        id: 'uuid',
        code: 'SHELF-A1',
        name: 'Shelf SHELF-A1',
        qrCode: 'SHELF:SHELF-A1',
        details: {
          section: 'Fiction',
          rowNumber: 'A',
          description: 'Fiction section, row A, shelf 1',
        },
        message: 'Scanned shelf: SHELF-A1 (Fiction)',
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'QR code not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid QR code format',
  })
  async scanQRCode(@Body() scanDto: ScanQRCodeDto) {
    return await this.scannerService.scanAndConfirm(scanDto.qrCode);
  }
}