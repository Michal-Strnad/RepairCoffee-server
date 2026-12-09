const path = require("path");
const fs = require("fs");
const multer = require("multer");

// Nastavení úložiště pro multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, "../uploads/pictures/");
        // Zkontroluj, zda složka existuje, pokud ne, vytvoř ji
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // Vytvoř unikátní název souboru
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, `${uniqueSuffix}${ext}`);
    }
});

// Middleware pro nahrávání obrázků
const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        // Povolené typy souborů
        const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Invalid file type. Only JPEG, PNG, and GIF are allowed."));
        }
    },
    limits: { fileSize: 10 * 1024 * 1024 } // Limit velikosti souboru na 10 MB
}).single("picture");

// Funkce pro nahrání obrázku
async function uploadPicture(req, res) {
    upload(req, res, (err) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        // Vytvoř URL adresu k obrázku
        const pictureUrl = `/uploads/pictures/${req.file.filename}`;
        res.status(200).json({ url: pictureUrl });
    });
}

module.exports = uploadPicture;