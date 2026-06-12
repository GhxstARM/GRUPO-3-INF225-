import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Perfil() {
  const navigate = useNavigate();
  const [misCompetencias, setMisCompetencias] = useState([]); 
  const [misPostulaciones, setMisPostulaciones] = useState([]);
  
  const usuarioLocal = JSON.parse(localStorage.getItem('usuario'));

  useEffect(() => {
    if (!usuarioLocal) {
      navigate('/login');
      return;
    }

    const cargarDatos = async () => {
      try {
        // Cargar competencias
        const resComp = await fetch(`/api/competencias/estudiante/${usuarioLocal.id}`);
        if (resComp.ok) {
          const data = await resComp.json();
          setMisCompetencias(data);
        }

        // Cargar postulaciones
        const resPost = await fetch(`/api/postulaciones/estudiante/${usuarioLocal.id}`);
        if (resPost.ok) {
          const data = await resPost.json();
          setMisPostulaciones(data);
        }
      } catch (error) {
        console.error("Error al cargar los datos:", error);
      }
    };

    cargarDatos();
  }, [navigate]); 

  const manejarCerrarSesion = () => {
    localStorage.removeItem('usuario');
    navigate('/login');
  };

  return (
    <div style={{ width: '100%' }}>
      <header className="nav-header">
        <div>
          <h2 style={{ margin: 0 }}>Mi Perfil</h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Estudiante</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => navigate('/configurar-perfil')} style={{ backgroundColor: 'var(--primary)' }}>
            Editar Perfil
          </button>
          <button onClick={() => navigate('/ver-ofertas')} style={{ backgroundColor: 'var(--success)' }}>
            Explorar Ofertas
          </button>
          <button onClick={manejarCerrarSesion} style={{ backgroundColor: 'var(--danger)' }}>
            Cerrar Sesión
          </button>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px', marginTop: '2rem' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ 
            width: '80px', 
            height: '80px', 
            backgroundColor: 'var(--primary)', 
            borderRadius: '50%', 
            margin: '0 auto 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '2rem',
            fontWeight: 'bold'
          }}>
            {usuarioLocal?.nombres?.[0]}
          </div>
          <h3 style={{ margin: '0.5rem 0' }}>{usuarioLocal?.nombres} {usuarioLocal?.apellidos}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{usuarioLocal?.correo}</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              Mis Competencias Técnicas
            </h3>
            {misCompetencias.length > 0 ? (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {misCompetencias.map((comp) => (
                  <span 
                    key={comp.id} 
                    className="badge"
                    style={{
                      backgroundColor: 'rgba(0, 102, 255, 0.1)',
                      color: 'var(--primary)',
                      padding: '8px 16px',
                      fontSize: '0.9rem'
                    }}
                  >
                    {comp.nombre}
                  </span>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                <p>Aún no has configurado tus competencias.</p>
                <button 
                  onClick={() => navigate('/configurar-perfil')}
                  style={{ marginTop: '1rem', backgroundColor: 'transparent', color: 'var(--primary)', border: '1px solid var(--primary)' }}
                >
                  Configurar ahora
                </button>
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              Mis Postulaciones
            </h3>
            {misPostulaciones.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {misPostulaciones.map((post) => (
                  <div key={post.id} style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    padding: '12px',
                    backgroundColor: '#f8fafc',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)'
                  }}>
                    <div>
                      <h4 style={{ margin: 0, color: 'var(--primary)' }}>{post.titulo}</h4>
                      <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{post.nombre_empresa}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className="badge" style={{ 
                        backgroundColor: post.estado === 'Pendiente' ? '#fefcbf' : '#c6f6d5',
                        color: post.estado === 'Pendiente' ? '#744210' : '#22543d',
                        fontSize: '0.75rem'
                      }}>
                        {post.estado}
                      </span>
                      <p style={{ margin: '4px 0 0', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {new Date(post.fecha_postulacion).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                <p>Aún no has postulado a ninguna oferta.</p>
                <button 
                  onClick={() => navigate('/ver-ofertas')}
                  style={{ marginTop: '1rem', backgroundColor: 'transparent', color: 'var(--primary)', border: '1px solid var(--primary)' }}
                >
                  Explorar Ofertas
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
