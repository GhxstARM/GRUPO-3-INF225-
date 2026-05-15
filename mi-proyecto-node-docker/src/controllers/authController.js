const pool = require('../../db');

// Función para REGISTRAR un nuevo usuario y su perfil de estudiante
const registrarUsuario = async (req, res) => {
  const { correo, contrasena, nombres, apellidos } = req.body;

  try {
    // 1. Insertamos en la tabla usuarios y pedimos que nos devuelva el ID creado (RETURNING id)
    // Nota: Para este hito guardaremos la contraseña tal cual, pero en la vida real esto se encripta.
    const userResult = await pool.query(
      'INSERT INTO usuarios (correo, contrasena_hash) VALUES ($1, $2) RETURNING id',
      [correo, contrasena]
    );
    
    const nuevoUsuarioId = userResult.rows[0].id;

    // 2. Con ese ID, creamos su perfil asociado en la tabla estudiantes (por defecto perfil_configurado es FALSE)
    await pool.query(
      'INSERT INTO estudiantes (usuario_id, nombres, apellidos) VALUES ($1, $2, $3)',
      [nuevoUsuarioId, nombres, apellidos]
    );

    res.status(201).json({ mensaje: 'Usuario registrado exitosamente' });

  } catch (err) {
    console.error("Error en registro:", err);
    res.status(500).json({ error: 'Error al registrar el usuario. Quizás el correo ya existe.' });
  }
};

// Función para INICIAR SESIÓN
const loginUsuario = async (req, res) => {
  const { correo, contrasena } = req.body;

  try {
    // Buscamos si el correo y la contraseña coinciden, y traemos los datos de su perfil
    const result = await pool.query(
      `SELECT u.id AS usuario_id, e.id AS estudiante_id, e.nombres, e.perfil_configurado 
       FROM usuarios u
       JOIN estudiantes e ON u.id = e.usuario_id
       WHERE u.correo = $1 AND u.contrasena_hash = $2`,
      [correo, contrasena]
    );

    // Si no encontramos a nadie, las credenciales están malas
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }

    // Si todo está bien, devolvemos los datos del usuario al frontend
    // ¡Aquí va el dato clave "perfil_configurado" que usará React para redirigir!
    res.json({
      mensaje: 'Login exitoso',
      usuario: result.rows[0]
    });

  } catch (err) {
    console.error("Error en login:", err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  registrarUsuario,
  loginUsuario
};