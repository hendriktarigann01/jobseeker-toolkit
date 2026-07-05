import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

/**
 * Storage abstraction over Cloudflare R2 / AWS S3 — both are S3-compatible,
 * so a single adapter using the AWS SDK v3 S3Client works for either,
 * differentiated only by STORAGE_ENDPOINT (set for R2, omitted for native S3).
 *
 * NOTE: Actual AWS SDK client wiring intentionally left as a skeleton —
 * install `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner` when
 * implementing real upload/download logic for Resume/Cover Letter/Generated PDFs.
 */
@Injectable()
export class StorageService {
  private readonly bucket: string;
  private readonly publicUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.bucket = this.configService.get<string>("STORAGE_BUCKET")!;
    this.publicUrl = this.configService.get<string>("STORAGE_PUBLIC_URL")!;
  }

  buildPublicUrl(key: string): string {
    return `${this.publicUrl.replace(/\/$/, "")}/${key}`;
  }

  // async uploadFile(key: string, buffer: Buffer, contentType: string): Promise<string> { ... }
  // async getSignedDownloadUrl(key: string): Promise<string> { ... }
  // async deleteFile(key: string): Promise<void> { ... }
}
