'use strict';

const { v2: cloudinary } = require('cloudinary');
const env = require('./env');

cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
  secure: true,
});

const isConfigured = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret,
);

/**
 * Upload a file buffer to Cloudinary using an upload stream.
 * @param {Buffer} buffer
 * @param {object} options
 * @returns {Promise<{url:string, publicId:string}>}
 */
function uploadBuffer(buffer, options = {}) {
  return new Promise((resolve, reject) => {
    if (!isConfigured) {
      return reject(new Error('Cloudinary is not configured'));
    }
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'fashion-store', resource_type: 'image', ...options },
      (error, result) => {
        if (error) return reject(error);
        return resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });
}

async function destroy(publicId) {
  if (!isConfigured || !publicId) return null;
  return cloudinary.uploader.destroy(publicId);
}

module.exports = { cloudinary, uploadBuffer, destroy, isConfigured };
