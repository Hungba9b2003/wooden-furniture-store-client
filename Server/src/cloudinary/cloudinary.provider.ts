import { v2 as cloudinary } from 'cloudinary';
import { Logger } from '@nestjs/common';

export const CLOUDINARY = 'Cloudinary';

export const CloudinaryProvider = {
  provide: CLOUDINARY,
  useFactory: () => {
    const logger = new Logger('CloudinaryProvider');
    
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    
    if (!cloudName || !apiKey || !apiSecret) {
      logger.error('Thiếu biến môi trường Cloudinary. Vui lòng kiểm tra:');
      logger.error(`CLOUDINARY_CLOUD_NAME: ${cloudName ? '✓' : '✗'}`);
      logger.error(`CLOUDINARY_API_KEY: ${apiKey ? '✓' : '✗'}`);
      logger.error(`CLOUDINARY_API_SECRET: ${apiSecret ? '✓' : '✗'}`);
      throw new Error('Cloudinary configuration is missing. Please check your environment variables.');
    }
    
    logger.log('Cloudinary configuration loaded successfully');
    return cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });
  },
};