const multer = require('multer');

/**
 * Global error handler for multer and other errors
 */
function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: 'File too large. Max 5MB.' });
    }
    return res.status(400).json({ success: false, message: err.message });
  }

  if (err.message && err.message.includes('image files')) {
    return res.status(400).json({ success: false, message: err.message });
  }

  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
}

module.exports = errorHandler;
