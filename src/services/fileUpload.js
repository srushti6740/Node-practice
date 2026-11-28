const fs = require('fs');

const path = require('path');
const CustomError = require('../utils/customError');

class FileUploader {
   static UPLOAD_DIR = path.join(__dirname, '../../uploads');

   static fixFileNameEncoding(filename) {
      if (!filename) return filename;
      try {
         const decoded = Buffer.from(filename, 'latin1').toString('utf8');
         if (!decoded.includes('\uFFFD') && decoded !== filename) {
            return decoded;
         }
      } catch {
         // fallback
      }
      return filename;
   }

   static sanitizeFileName(filename) {
      if (!filename) return 'file';
      const fixed = this.fixFileNameEncoding(filename);
      const ext = path.extname(fixed);
      const nameWithoutExt = path.basename(fixed, ext);

      let clean = nameWithoutExt.replace(/[\u0000-\u001F\u007F-\u009F]/g, '');

      clean = clean.replace(/[\s/?#%\\:*<>"|+]+/g, '_');

      clean = clean.replace(/_+/g, '_').replace(/^_+|_+$/g, '');

      if (!clean) {
         clean = 'file';
      }

      const cleanExt = ext ? ext.replace(/[^a-zA-Z0-9.]/g, '') : '';
      return `${clean}${cleanExt}`;
   }

   static async multipleUploadFile(req, res, allowedFileType, folderName) {
      try {
         this.ensureUploadDirectory();

         if (!req.files || Object.keys(req.files).length === 0) {
            throw new CustomError('No file uploaded');
         }

         const fileEntries = Object.entries(req.files);
         const uploadedPaths = {};

         for (const [fieldKey, fileData] of fileEntries) {
            const files = Array.isArray(fileData) ? fileData : [fileData];

            const savedPaths = [];

            for (const file of files) {
               if (!allowedFileType.includes(file.mimetype)) {
                  throw new CustomError(
                     `Invalid file type for "${fieldKey}". Allowed types: ${allowedFileType.join(', ')}`
                  );
               }

               const cleanName = this.sanitizeFileName(file.name);
               const filePath = `${Date.now()}${path.extname(cleanName)}`;

               const uploadDir = path.join(this.UPLOAD_DIR, folderName);

               const fullPath = path.join(uploadDir, filePath);

               try {
                  await file.mv(fullPath);

                  const relativePath = `uploads/${folderName}/${filePath}`;

                  savedPaths.push(relativePath);
               } catch (error) {
                  console.error('File move error:', error);
                  throw new CustomError('File upload failed. Please try again.');
               }
            }

            uploadedPaths[fieldKey] = savedPaths.length === 1 ? savedPaths[0] : savedPaths;
         }

         return uploadedPaths;
      } catch (error) {
         console.error('Upload error:', error);

         throw new CustomError(error.message || 'An unexpected error occurred during file upload.');
      }
   }

   static ensureUploadDirectory() {
      if (!fs.existsSync(this.UPLOAD_DIR)) {
         fs.mkdirSync(this.UPLOAD_DIR, { recursive: true });
      }
   }
}
module.exports = FileUploader;
