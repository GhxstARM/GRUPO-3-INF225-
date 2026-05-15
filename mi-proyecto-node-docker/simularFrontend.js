const pool = require('./db');

async function probar() {
  try {
    // 1. Crear un usuario y estudiante de prueba (si no existen ya)
    await pool.query(`
      INSERT INTO usuarios (id, correo, contrasena_hash) 
      VALUES (1, 'franzere@sansano.usm.cl', 'hash_secreto_123') 
      ON CONFLICT DO NOTHING;
    `);
    await pool.query(`
      INSERT INTO estudiantes (id, usuario_id, nombres, apellidos, perfil_configurado) 
      VALUES (1, 1, 'Franzere', 'Estudiante', FALSE) 
      ON CONFLICT DO NOTHING;
    `);
    console.log("Estudiante de prueba (ID: 1) asegurado en la BD.");

    // 2. Simular el 'fetch' que hará React enviando las opciones elegidas
    console.log("Simulando que React envía los datos al backend...");
    const respuesta = await fetch('http://localhost:3000/api/competencias/guardar', {
      method: 'POST', // Le decimos que es para GUARDAR datos
      headers: {
        'Content-Type': 'application/json'
      },
      // Mandamos el ID del estudiante y las competencias 1 (C++) y 3 (SQL)
      body: JSON.stringify({
        estudiante_id: 1,
        competencias_ids: [1, 3] 
      })
    });

    // 3. Ver qué nos responde el servidor
    const resultado = await respuesta.json();
    console.log("Respuesta del backend:", resultado);

    // 4. Verificar directamente en PostgreSQL si los datos están ahí
    const comprobacion = await pool.query('SELECT * FROM estudiante_competencia WHERE estudiante_id = 1');
    console.log("Registros reales en la tabla intermedia:", comprobacion.rows);

    const perfil = await pool.query('SELECT perfil_configurado FROM estudiantes WHERE id = 1');
    console.log("¿El perfil quedó marcado como configurado?:", perfil.rows[0].perfil_configurado);

  } catch (error) {
    console.error("Error en la prueba:", error);
  } finally {
    pool.end(); // Cerramos la conexión para que termine el script
  }
}

probar();