const pool = require('./db'); // Importamos la conexión que ya tienen

const createTables = async () => {
  const queryText = `
    -- 1. Tabla para el inicio de sesion
    CREATE TABLE IF NOT EXISTS usuarios (
        id SERIAL PRIMARY KEY,
        correo VARCHAR(255) UNIQUE NOT NULL,
        contrasena_hash VARCHAR(255) NOT NULL,
        fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- Asegurar que la columna 'rol' exista (por si la tabla ya fue creada antes)
    DO $$ 
    BEGIN 
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='usuarios' AND column_name='rol') THEN
            ALTER TABLE usuarios ADD COLUMN rol VARCHAR(20) DEFAULT 'estudiante';
        END IF;
    END $$;

    -- 2. Tabla para el perfil del estudiante
    CREATE TABLE IF NOT EXISTS estudiantes (
        id SERIAL PRIMARY KEY,
        usuario_id INTEGER UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
        nombres VARCHAR(100),
        apellidos VARCHAR(100),
        perfil_configurado BOOLEAN DEFAULT FALSE
    );

    -- 2.1 Tabla para el perfil de la empresa
    CREATE TABLE IF NOT EXISTS empresas (
        id SERIAL PRIMARY KEY,
        usuario_id INTEGER UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
        nombre_empresa VARCHAR(100),
        descripcion TEXT
    );

    -- 3. catalogo de competencias tecnicas
    CREATE TABLE IF NOT EXISTS competencias (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(100) UNIQUE NOT NULL,
        categoria VARCHAR(50)
    );

    -- 4. Tabla intermedia (Estudiante elige sus competencias)
    CREATE TABLE IF NOT EXISTS estudiante_competencia (
        estudiante_id INTEGER REFERENCES estudiantes(id) ON DELETE CASCADE,
        competencia_id INTEGER REFERENCES competencias(id) ON DELETE CASCADE,
        PRIMARY KEY (estudiante_id, competencia_id)
    );

    -- 5. Tabla de ofertas de práctica
    CREATE TABLE IF NOT EXISTS ofertas (
        id SERIAL PRIMARY KEY,
        empresa_id INTEGER REFERENCES empresas(id) ON DELETE CASCADE,
        titulo VARCHAR(255) NOT NULL,
        descripcion TEXT,
        requisitos TEXT,
        fecha_cierre TIMESTAMP NOT NULL,
        fecha_publicacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- 6. Tabla intermedia (Oferta requiere competencias)
    CREATE TABLE IF NOT EXISTS oferta_competencia (
        oferta_id INTEGER REFERENCES ofertas(id) ON DELETE CASCADE,
        competencia_id INTEGER REFERENCES competencias(id) ON DELETE CASCADE,
        PRIMARY KEY (oferta_id, competencia_id)
    );

    -- 7. Tabla de postulaciones
    CREATE TABLE IF NOT EXISTS postulaciones (
        id SERIAL PRIMARY KEY,
        estudiante_id INTEGER REFERENCES estudiantes(id) ON DELETE CASCADE,
        oferta_id INTEGER REFERENCES ofertas(id) ON DELETE CASCADE,
        fecha_postulacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        estado VARCHAR(50) DEFAULT 'Pendiente',
        UNIQUE (estudiante_id, oferta_id)
    );
  `;

  try {
    console.log("Creando tablas en PostgreSQL...");
    await pool.query(queryText);
    console.log("¡Tablas creadas con éxito!");
    
    //competencias de ejemplo
    await pool.query(`
      INSERT INTO competencias (nombre, categoria) VALUES 
      ('C++', 'Lenguaje de Programación'),
      ('Python', 'Lenguaje de Programación'),
      ('Java', 'Lenguaje de Programación'),
      ('SQL', 'Base de Datos'),
      ('Trabajo en Equipo', 'Habilidad Blanda')
      ON CONFLICT DO NOTHING;
    `);
    console.log("Competencias de prueba cargadas.");

  } catch (err) {
    console.error("Error creando las tablas:", err);
    process.exit(1);
  } finally {
    await pool.end();
    console.log("Estructura de BD lista. Cerrando script de inicialización.");
    process.exit(0);
  }
};

createTables();