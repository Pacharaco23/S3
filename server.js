const express = require('express');
const app = express();
const path = require('path');
const multer = require('multer');
const { uploadFileToS3 } = require('./s3_config');
const { pool } = require('./db_config');

// Configuración de Multer para manejar la subida de archivos en memoria
// Las imágenes se almacenarán temporalmente como buffers para ser enviadas a S3
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Usar el directorio 'public' para servir archivos estáticos (como index.html)
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// --- 🎯 Ruta Principal de Subida de Productos ---
app.post('/api/productos', upload.single('imagenProducto'), async (req, res) => {
    // 1. Validar la imagen y los datos del formulario
    if (!req.file || !req.body.nombre || !req.body.descripcion) {
        return res.status(400).send({ error: 'Faltan datos (nombre, descripción o imagen).' });
    }

    const { nombre, descripcion } = req.body;
    const imagenFile = req.file;
    let imagenKey = null;

    try {
        // 2. Subir el archivo a S3
        const timestamp = Date.now();
        const originalName = imagenFile.originalname.replace(/ /g, "-");
        // Ejemplo de Key: 'productos/1700000000000-foto.jpg'
        imagenKey = `productos/${timestamp}-${originalName}`;
        
        const uploadResult = await uploadFileToS3(imagenFile.buffer, imagenKey, imagenFile.mimetype);
        console.log("Subida a S3 exitosa:", uploadResult.Location);

        // 3. Insertar el registro en la base de datos RDS
        const insertQuery = `INSERT INTO productos (nombre, descripcion, imagen_url) VALUES (?, ?, ?)`;
        
        // Usamos el Key como URL, la lógica de acceso seguro se maneja en el frontend/backend
        const imageUrl = imagenKey; 
        
        await pool.query(insertQuery, [nombre, descripcion, imageUrl]);
        
        // 4. Respuesta exitosa
        res.status(201).send({ 
            mensaje: 'Producto subido y registrado exitosamente.', 
            url_imagen: imageUrl 
        });

    } catch (error) {
        console.error('Error al procesar el producto:', error);
        
        // Manejo de errores
        res.status(500).send({ 
            error: 'Error interno del servidor. No se pudo completar la operación.',
            detalles: error.message
        });
    }
});

// --- 🎯 Ruta de Listado de Productos (Opcional) ---
app.get('/api/productos', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, nombre, descripcion, imagen_url FROM productos');
        res.status(200).json(rows);
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.status(500).send({ error: 'Error al consultar la base de datos.' });
    }
});


// Inicializar el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor Node.js corriendo en http://localhost:${PORT}`);
});