export interface FileMetadata {
  id: string;
  originalName: string;
  fileName: string;
  mimeType: string;
  size: number;
  uploadDate: Date;
  uploadedBy: string;
  category: 'scan' | 'design' | 'gcode' | 'report' | 'image' | 'document';
  tags: string[];
  version: number;
  checksum: string;
  isPublic: boolean;
  expiryDate?: Date;
}

export interface StorageQuota {
  used: number;
  total: number;
  available: number;
  unit: 'bytes' | 'KB' | 'MB' | 'GB';
}

export interface UploadProgress {
  fileName: string;
  bytesUploaded: number;
  totalBytes: number;
  percentage: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
}

export class FileStorageManager {
  private endpoint: string;
  private bucket: string;
  private accessKey: string;
  private secretKey: string;
  private uploadCallbacks: Map<string, (progress: UploadProgress) => void> = new Map();

  constructor(config: {
    endpoint: string;
    bucket: string;
    accessKey: string;
    secretKey: string;
  }) {
    this.endpoint = config.endpoint;
    this.bucket = config.bucket;
    this.accessKey = config.accessKey;
    this.secretKey = config.secretKey;
  }

  // File Upload Operations
  async uploadFile(
    file: File | Blob,
    metadata: Partial<FileMetadata>,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<FileMetadata> {
    try {
      const fileId = this.generateFileId();
      const fileName = this.sanitizeFileName(metadata.originalName || 'unnamed');
      const storedFileName = `${fileId}_${fileName}`;

      if (onProgress) {
        this.uploadCallbacks.set(fileId, onProgress);
      }

      // Validate file
      const validation = await this.validateFile(file, metadata);
      if (!validation.valid) {
        throw new Error(`File validation failed: ${validation.errors.join(', ')}`);
      }

      // Calculate checksum
      const checksum = await this.calculateChecksum(file);

      // Check for duplicates
      const existingFile = await this.findDuplicateFile(checksum);
      if (existingFile) {
        console.log(`Duplicate file detected: ${existingFile.fileName}`);
        // Optionally return existing file or create a new reference
      }

      // Check storage quota
      const quota = await this.getStorageQuota();
      if (file.size > quota.available) {
        throw new Error('Insufficient storage space');
      }

      // Upload file in chunks for large files
      const fileMetadata: FileMetadata = {
        id: fileId,
        originalName: metadata.originalName || 'unnamed',
        fileName: storedFileName,
        mimeType: file instanceof File ? file.type : 'application/octet-stream',
        size: file.size,
        uploadDate: new Date(),
        uploadedBy: metadata.uploadedBy || 'system',
        category: metadata.category || 'document',
        tags: metadata.tags || [],
        version: metadata.version || 1,
        checksum,
        isPublic: metadata.isPublic || false,
        expiryDate: metadata.expiryDate
      };

      if (file.size > 50 * 1024 * 1024) { // 50MB threshold for chunked upload
        await this.uploadLargeFile(file, storedFileName, fileId, onProgress);
      } else {
        await this.uploadSmallFile(file, storedFileName, fileId, onProgress);
      }

      // Save metadata to database
      await this.saveFileMetadata(fileMetadata);

      // Generate thumbnails for images and 3D models
      if (this.isImageFile(fileMetadata.mimeType) || this.is3DModelFile(fileMetadata.mimeType)) {
        await this.generateThumbnail(fileMetadata);
      }

      this.uploadCallbacks.delete(fileId);
      return fileMetadata;

    } catch (error) {
      console.error('File upload failed:', error);
      throw error;
    }
  }

  async uploadMultipleFiles(
    files: (File | Blob)[],
    metadataArray: Partial<FileMetadata>[],
    onProgress?: (fileIndex: number, progress: UploadProgress) => void
  ): Promise<FileMetadata[]> {
    const results: FileMetadata[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const metadata = metadataArray[i] || {};
      
      try {
        const progressCallback = onProgress ? 
          (progress: UploadProgress) => onProgress(i, progress) : 
          undefined;
          
        const fileMetadata = await this.uploadFile(file, metadata, progressCallback);
        results.push(fileMetadata);
      } catch (error) {
        console.error(`Failed to upload file ${i}:`, error);
        // Continue with other files, but log the error
      }
    }
    
    return results;
  }

  // File Download Operations
  async downloadFile(fileId: string): Promise<Blob> {
    try {
      const metadata = await this.getFileMetadata(fileId);
      if (!metadata) {
        throw new Error('File not found');
      }

      // Check permissions
      if (!await this.checkDownloadPermissions(fileId)) {
        throw new Error('Access denied');
      }

      const response = await this.fetchFileFromStorage(metadata.fileName);
      if (!response.ok) {
        throw new Error(`Download failed: ${response.statusText}`);
      }

      return await response.blob();
    } catch (error) {
      console.error('File download failed:', error);
      throw error;
    }
  }

  async downloadFileAsUrl(fileId: string, expiryMinutes = 60): Promise<string> {
    try {
      const metadata = await this.getFileMetadata(fileId);
      if (!metadata) {
        throw new Error('File not found');
      }

      // Generate presigned URL for direct download
      const signedUrl = await this.generatePresignedUrl(
        metadata.fileName, 
        expiryMinutes * 60 * 1000
      );

      return signedUrl;
    } catch (error) {
      console.error('Failed to generate download URL:', error);
      throw error;
    }
  }

  // File Management Operations
  async deleteFile(fileId: string, permanent = false): Promise<boolean> {
    try {
      const metadata = await this.getFileMetadata(fileId);
      if (!metadata) {
        throw new Error('File not found');
      }

      if (permanent) {
        // Permanently delete from storage
        await this.deleteFromStorage(metadata.fileName);
        await this.deleteFileMetadata(fileId);
        
        // Delete thumbnails if exist
        await this.deleteThumbnails(fileId);
      } else {
        // Soft delete - mark as deleted but keep file
        await this.markFileAsDeleted(fileId);
      }

      return true;
    } catch (error) {
      console.error('File deletion failed:', error);
      return false;
    }
  }

  async restoreFile(fileId: string): Promise<boolean> {
    try {
      const metadata = await this.getFileMetadata(fileId);
      if (!metadata) {
        return false;
      }

      await this.unmarkFileAsDeleted(fileId);
      return true;
    } catch (error) {
      console.error('File restoration failed:', error);
      return false;
    }
  }

  async moveFile(fileId: string, newCategory: FileMetadata['category'], newTags?: string[]): Promise<boolean> {
    try {
      const updates: Partial<FileMetadata> = {
        category: newCategory,
        version: await this.incrementFileVersion(fileId)
      };

      if (newTags) {
        updates.tags = newTags;
      }

      await this.updateFileMetadata(fileId, updates);
      return true;
    } catch (error) {
      console.error('File move failed:', error);
      return false;
    }
  }

  async copyFile(fileId: string, newMetadata: Partial<FileMetadata>): Promise<FileMetadata | null> {
    try {
      const originalMetadata = await this.getFileMetadata(fileId);
      if (!originalMetadata) {
        return null;
      }

      // Download original file
      const fileBlob = await this.downloadFile(fileId);

      // Upload as new file with modified metadata
      const copyMetadata = {
        ...newMetadata,
        originalName: newMetadata.originalName || `Copy of ${originalMetadata.originalName}`,
        category: newMetadata.category || originalMetadata.category,
        tags: newMetadata.tags || [...originalMetadata.tags, 'copy']
      };

      return await this.uploadFile(fileBlob, copyMetadata);
    } catch (error) {
      console.error('File copy failed:', error);
      return null;
    }
  }

  // File Search and Listing
  async searchFiles(criteria: {
    category?: FileMetadata['category'];
    tags?: string[];
    uploadedBy?: string;
    dateRange?: { start: Date; end: Date };
    mimeType?: string;
    minSize?: number;
    maxSize?: number;
    limit?: number;
    offset?: number;
  }): Promise<FileMetadata[]> {
    try {
      // Build search query based on criteria
      const query = this.buildSearchQuery(criteria);
      const files = await this.queryFileMetadata(query);
      return files;
    } catch (error) {
      console.error('File search failed:', error);
      return [];
    }
  }

  async getFilesByCategory(category: FileMetadata['category'], limit = 50): Promise<FileMetadata[]> {
    return this.searchFiles({ category, limit });
  }

  async getFilesByTags(tags: string[], limit = 50): Promise<FileMetadata[]> {
    return this.searchFiles({ tags, limit });
  }

  async getRecentFiles(limit = 20): Promise<FileMetadata[]> {
    try {
      const query = {
        orderBy: 'uploadDate',
        order: 'desc' as const,
        limit
      };
      return await this.queryFileMetadata(query);
    } catch (error) {
      console.error('Failed to get recent files:', error);
      return [];
    }
  }

  // Storage Management
  async getStorageQuota(): Promise<StorageQuota> {
    try {
      const totalSize = await this.calculateTotalStorageUsed();
      const maxStorage = await this.getMaxStorageLimit();
      
      return {
        used: totalSize,
        total: maxStorage,
        available: maxStorage - totalSize,
        unit: 'bytes'
      };
    } catch (error) {
      console.error('Failed to get storage quota:', error);
      return { used: 0, total: 0, available: 0, unit: 'bytes' };
    }
  }

  async cleanupExpiredFiles(): Promise<number> {
    try {
      const expiredFiles = await this.findExpiredFiles();
      let deletedCount = 0;

      for (const file of expiredFiles) {
        const success = await this.deleteFile(file.id, true);
        if (success) {
          deletedCount++;
        }
      }

      console.log(`Cleaned up ${deletedCount} expired files`);
      return deletedCount;
    } catch (error) {
      console.error('Cleanup failed:', error);
      return 0;
    }
  }

  async optimizeStorage(): Promise<void> {
    try {
      // Remove duplicate files
      await this.removeDuplicateFiles();
      
      // Compress old files
      await this.compressOldFiles();
      
      // Archive rarely accessed files
      await this.archiveRarelyAccessedFiles();
      
      console.log('Storage optimization completed');
    } catch (error) {
      console.error('Storage optimization failed:', error);
    }
  }

  // Private helper methods
  private generateFileId(): string {
    return `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private sanitizeFileName(fileName: string): string {
    return fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  }

  private async validateFile(file: File | Blob, metadata: Partial<FileMetadata>): Promise<{
    valid: boolean;
    errors: string[];
  }> {
    const errors: string[] = [];

    // Size validation
    if (file.size > 500 * 1024 * 1024) { // 500MB limit
      errors.push('File size exceeds maximum limit (500MB)');
    }

    if (file.size === 0) {
      errors.push('File is empty');
    }

    // MIME type validation
    if (file instanceof File && metadata.category) {
      const allowedTypes = this.getAllowedMimeTypes(metadata.category);
      if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
        errors.push(`Invalid file type for category ${metadata.category}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  private getAllowedMimeTypes(category: FileMetadata['category']): string[] {
    const typeMap: Record<FileMetadata['category'], string[]> = {
      scan: ['application/octet-stream', 'text/plain', 'model/stl', 'model/obj'],
      design: ['application/json', 'model/stl', 'model/obj'],
      gcode: ['text/plain', 'application/octet-stream'],
      report: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      image: ['image/jpeg', 'image/png', 'image/gif', 'image/bmp', 'image/svg+xml'],
      document: ['application/pdf', 'text/plain', 'application/msword']
    };

    return typeMap[category] || [];
  }

  private async calculateChecksum(file: File | Blob): Promise<string> {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  private isImageFile(mimeType: string): boolean {
    return mimeType.startsWith('image/');
  }

  private is3DModelFile(mimeType: string): boolean {
    return mimeType.startsWith('model/') || mimeType === 'application/octet-stream';
  }

  // Mock implementations for storage operations
  private async uploadSmallFile(
    file: File | Blob, 
    fileName: string, 
    fileId: string, 
    onProgress?: (progress: UploadProgress) => void
  ): Promise<void> {
    if (onProgress) {
      onProgress({
        fileName,
        bytesUploaded: 0,
        totalBytes: file.size,
        percentage: 0,
        status: 'uploading'
      });
    }

    // Simulate upload
    await new Promise(resolve => setTimeout(resolve, 1000));

    if (onProgress) {
      onProgress({
        fileName,
        bytesUploaded: file.size,
        totalBytes: file.size,
        percentage: 100,
        status: 'completed'
      });
    }
  }

  private async uploadLargeFile(
    file: File | Blob, 
    fileName: string, 
    fileId: string, 
    onProgress?: (progress: UploadProgress) => void
  ): Promise<void> {
    const chunkSize = 5 * 1024 * 1024; // 5MB chunks
    const totalChunks = Math.ceil(file.size / chunkSize);

    for (let i = 0; i < totalChunks; i++) {
      const start = i * chunkSize;
      const end = Math.min(start + chunkSize, file.size);
      const chunk = file.slice(start, end);

      // Upload chunk
      await new Promise(resolve => setTimeout(resolve, 200));

      if (onProgress) {
        onProgress({
          fileName,
          bytesUploaded: end,
          totalBytes: file.size,
          percentage: (end / file.size) * 100,
          status: end === file.size ? 'completed' : 'uploading'
        });
      }
    }
  }

  private async fetchFileFromStorage(fileName: string): Promise<Response> {
    // Mock implementation
    return new Response(new Blob(['mock file content']), { status: 200 });
  }

  private async generatePresignedUrl(fileName: string, expiryMs: number): Promise<string> {
    // Mock implementation
    return `${this.endpoint}/${fileName}?expires=${Date.now() + expiryMs}`;
  }

  private buildSearchQuery(criteria: any): any {
    return criteria; // Mock implementation
  }

  // Mock database operations
  private async saveFileMetadata(metadata: FileMetadata): Promise<void> {
    console.log('Saving file metadata:', metadata.id);
  }

  private async getFileMetadata(fileId: string): Promise<FileMetadata | null> {
    console.log('Getting file metadata:', fileId);
    return null; // Mock implementation
  }

  private async updateFileMetadata(fileId: string, updates: Partial<FileMetadata>): Promise<void> {
    console.log('Updating file metadata:', fileId, updates);
  }

  private async deleteFileMetadata(fileId: string): Promise<void> {
    console.log('Deleting file metadata:', fileId);
  }

  private async queryFileMetadata(query: any): Promise<FileMetadata[]> {
    console.log('Querying file metadata:', query);
    return []; // Mock implementation
  }

  private async findDuplicateFile(checksum: string): Promise<FileMetadata | null> {
    console.log('Finding duplicate file:', checksum);
    return null; // Mock implementation
  }

  private async findExpiredFiles(): Promise<FileMetadata[]> {
    console.log('Finding expired files');
    return []; // Mock implementation
  }

  private async calculateTotalStorageUsed(): Promise<number> {
    return 0; // Mock implementation
  }

  private async getMaxStorageLimit(): Promise<number> {
    return 100 * 1024 * 1024 * 1024; // 100GB mock limit
  }

  private async checkDownloadPermissions(fileId: string): Promise<boolean> {
    return true; // Mock implementation
  }

  private async incrementFileVersion(fileId: string): Promise<number> {
    return 1; // Mock implementation
  }

  private async markFileAsDeleted(fileId: string): Promise<void> {
    console.log('Marking file as deleted:', fileId);
  }

  private async unmarkFileAsDeleted(fileId: string): Promise<void> {
    console.log('Unmarking file as deleted:', fileId);
  }

  private async deleteFromStorage(fileName: string): Promise<void> {
    console.log('Deleting from storage:', fileName);
  }

  private async deleteThumbnails(fileId: string): Promise<void> {
    console.log('Deleting thumbnails:', fileId);
  }

  private async generateThumbnail(metadata: FileMetadata): Promise<void> {
    console.log('Generating thumbnail:', metadata.id);
  }

  private async removeDuplicateFiles(): Promise<void> {
    console.log('Removing duplicate files');
  }

  private async compressOldFiles(): Promise<void> {
    console.log('Compressing old files');
  }

  private async archiveRarelyAccessedFiles(): Promise<void> {
    console.log('Archiving rarely accessed files');
  }
}

export default FileStorageManager;