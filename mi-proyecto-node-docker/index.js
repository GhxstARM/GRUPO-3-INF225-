const express = require('express');
const pool = require('./db'); // Importar la conexión
const app = express();
const port = 3000;

// 1. Importamos todas las rutas (agregamos la de auth)
const competenciasRoutes = require('./src/routes/competencias');
const authRoutes = require('./src/routes/auth'); // <-- NUEVA RUTA
const postulacionesRoutes = require('./src/routes/postulaciones');

// 2. Middlewares (configuraciones generales)
app.use(express.json());
app.use(express.static('public')); // Esto servirá para que React pueda mostrarse después

// 3. Definición de las APIs
app.use('/api/competencias', competenciasRoutes);
app.use('/api/auth', authRoutes); // <-- CONECTAMOS LA NUEVA RUTA DE LOGIN/REGISTRO


// Ruta de prueba que guarda un mensaje en la base de datos
//app.get('/save', async (req, res) => {
//  try {
//    await pool.query('CREATE TABLE IF NOT EXISTS messages (id SERIAL PRIMARY KEY, content TEXT)');
//    await pool.query('INSERT INTO messages (content) VALUES ($1)', ['Hola desde PostgreSQL!']);
//    res.send('Mensaje guardado en la base de datos');
//  } catch (err) {
//    console.error(err);
//    res.status(500).send('Error');
//  }
//});

//app.get('/setup-db', async (req, res) => {
//  try {
//    const query = `
//      CREATE TABLE IF NOT EXISTS postulaciones (
//        id SERIAL PRIMARY KEY,
//        id_estudiante INTEGER NOT NULL,
//        id_oferta INTEGER NOT NULL,
//        estado VARCHAR(50) DEFAULT 'Pendiente',
//       fecha_postulacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
//      );
//    `;
//    await pool.query(query);
//    res.send('¡Tabla de postulaciones creada con éxito en la base de datos!');
//  } catch (err) {
//    console.error(err);
//    res.status(500).send('Hubo un error al crear la tabla: ' + err.message);
//  }
//});

// Ruta para obtener todos los mensajes
//app.get('/messages', async (req, res) => {
//  try {
//    const result = await pool.query('SELECT * FROM messages');
//    res.json(result.rows);
//  } catch (err) {
//    console.error(err);
//    res.status(500).send('Error');
//  }
//});

// Ruta base de bienvenida
app.get('/', (req, res) => {
  res.send('¡Bienvenido! Este es el levantamiento de proyecto del grupo 5, procederemos a trabajar con el sistema de practicas del DI.');
});

// Las rutas de postulaciones las dejamos como las tenías por ahora
// app.use('/api/postulaciones', postulacionesRoutes);

app.listen(port, () => {
  console.log(`App corriendo en http://localhost:${port}`);
});