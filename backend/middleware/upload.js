const multer = require("multer");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: function (req, file, callback) {
        if (!file.mimetype.startsWith("image/")) {
            return callback(new Error("O arquivo enviado não é uma imagem."));
        }
        callback(null, true);
    }
});

module.exports = upload;
