import { Injectable } from '@nestjs/common';
import * as QRCode from 'qrcode';

@Injectable()
export class QRCodeService {
  /**
   * Generate QR code as Data URL (base64 image)
   */
  async generateQRCodeDataURL(data: string): Promise<string> {
    try {
      const qrCodeDataURL = await QRCode.toDataURL(data, {
        errorCorrectionLevel: 'H',
        margin: 1,
        width: 300,
      });
      return qrCodeDataURL;
    } catch (error) {
      throw new Error(`Failed to generate QR code: ${error.message}`);
    }
  }

  /**
   * Generate QR code as Buffer (for saving to file/printing)
   */
  async generateQRCodeBuffer(data: string): Promise<Buffer> {
    try {
      const buffer = await QRCode.toBuffer(data, {
        errorCorrectionLevel: 'H',
        type: 'png',
        width: 300,
        margin: 1,
      });
      return buffer;
    } catch (error) {
      throw new Error(`Failed to generate QR code buffer: ${error.message}`);
    }
  }

  /**
   * Generate shelf QR code data
   */
  generateShelfQRData(shelfCode: string): string {
    return `SHELF:${shelfCode}`;
  }

  /**
   * Generate reading table QR code data
   */
  generateTableQRData(tableCode: string): string {
    return `TABLE:${tableCode}`;
  }
}