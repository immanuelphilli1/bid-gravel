import { Injectable } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';

/**
 * Abstracted file upload service
 * This can be extended to support cloud storage providers (S3, Cloudinary, etc.)
 * without changing the auction service logic
 */
@Injectable()
export class FileUploadService {
  /**
   * Upload files and return their URLs/paths
   * Currently stores locally, but can be swapped for cloud storage
   */
  async uploadFiles(files: Express.Multer.File[]): Promise<string[]> {
    const uploadDir = process.env.UPLOAD_DEST || './uploads';
    
    // Ensure upload directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const urls: string[] = [];

    for (const file of files) {
      // For local storage, return relative path
      // In production, this would upload to S3/Cloudinary and return full URLs
      const relativePath = path.join(uploadDir, file.filename);
      urls.push(`/uploads/${file.filename}`);
    }

    return urls;
  }

  /**
   * Delete a file by URL/path
   */
  async deleteFile(fileUrl: string): Promise<void> {
    // Extract filename from URL
    const filename = path.basename(fileUrl);
    const filePath = path.join(process.env.UPLOAD_DEST || './uploads', filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}
