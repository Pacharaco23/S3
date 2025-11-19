require('dotenv').config();
const AWS = require('aws-sdk');

// Configuración de AWS
// Si usas Roles IAM en EC2/Lambda, no necesitas pasar accessKeyId/secretAccessKey
AWS.config.update({
    region: process.env.AWS_REGION,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
});

const s3 = new AWS.S3();
const S3_BUCKET_NAME = process.env.S3_BUCKET_NAME;

// Función para subir el archivo (buffer) a S3
const uploadFileToS3 = (fileBuffer, key, mimeType) => {
    const params = {
        Bucket: S3_BUCKET_NAME,
        Key: key, // La ruta y nombre del archivo en S3
        Body: fileBuffer, // El contenido del archivo
        ContentType: mimeType,
        ACL: 'public-read' // Opcional: si quieres que la imagen sea accesible públicamente
    };
    
    // Si mantienes el Bucket privado, elimina la línea ACL y accede mediante pre-signed URLs
    // En este ejemplo, la hacemos de lectura pública para simplificar el frontend.
    
    return s3.upload(params).promise();
};

module.exports = { uploadFileToS3, s3 };