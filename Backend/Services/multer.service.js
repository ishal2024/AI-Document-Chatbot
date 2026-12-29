import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),

  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "text/markdown",
      "text/csv",
      "application/json"
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, DOCX, TXT, MD, CSV and JSON files are allowed"), false);
    }
  },

  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB
  }
});

export default upload;