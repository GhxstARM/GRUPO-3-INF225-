const pool = require('../../db'); // Importamos la conexión a la base de datos

const obtenerCompetencias = async (req, res) => {
  try {
    // Le pedimos a PostgreSQL todas las competencias
    const result = await pool.query('SELECT * FROM competencias');
    // Se las enviamos de vuelta al frontend (React) en formato JSON
    res.json(result.rows);
  } catch (err) {
    console.error("Error obteniendo competencias:", err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};


// NUEVA Función para GUARDAR (POST)
const guardarCompetenciasEstudiante = async (req, res) => {
  // req.body es la "caja" donde el frontend nos manda los datos
  const { estudiante_id, competencias_ids } = req.body;

  try {
    // 1. Borramos las competencias anteriores del estudiante (Cubre el Criterio 2 de edición)
    await pool.query('DELETE FROM estudiante_competencia WHERE estudiante_id = $1', [estudiante_id]);

    // 2. Insertamos las nuevas competencias que eligió
    for (let comp_id of competencias_ids) {
      await pool.query(
        'INSERT INTO estudiante_competencia (estudiante_id, competencia_id) VALUES ($1, $2)',
        [estudiante_id, comp_id]
      );
    }

    // 3. Marcamos su perfil como configurado (Cubre el Criterio 1 del primer inicio de sesión)
    await pool.query('UPDATE estudiantes SET perfil_configurado = TRUE WHERE id = $1', [estudiante_id]);

    // Le respondemos al frontend que todo salió bien
    res.status(200).json({ mensaje: 'Perfil y competencias guardadas correctamente' });

  } catch (err) {
    console.error("Error guardando las competencias:", err);
    res.status(500).json({ error: 'Ocurrió un error al guardar' });
  }
};

module.exports = {
  obtenerCompetencias,
  guardarCompetenciasEstudiante
};