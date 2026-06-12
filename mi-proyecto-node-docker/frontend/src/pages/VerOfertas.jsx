import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function VerOfertas() {
  const [ofertas, setOfertas] = useState([]);
  const [todasCompetencias, setTodasCompetencias] = useState([]);
  const [filtros, setFiltros] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ofertasCargadas, setOfertasCargadas] = useState(false);
  
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem('usuario'));

  useEffect(() => {
    if (!usuario) {
      navigate('/login');
      return;
    }

    // Cargar todas las competencias para los filtros siempre al inicio
    fetch('/api/competencias')
      .then(res => res.json())
      .then(data => setTodasCompetencias(data));
  }, [usuario, navigate]);

  const cargarOfertas = (competenciasIds = []) => {
    setLoading(true);
    let url = `/api/ofertas?estudiante_id=${usuario.id}`;
    
    if (competenciasIds.length > 0) {
      url += `&competencias_filtro=${competenciasIds.join(',')}`;
    }

    fetch(url)
      .then(res => res.json())
      .then(data => {
        setOfertas(data);
        setLoading(false);
        setOfertasCargadas(true);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  const handleToggleFiltro = (id) => {
    const nuevosFiltros = filtros.includes(id)
      ? filtros.filter(f => f !== id)
      : [...filtros, id];
    
    setFiltros(nuevosFiltros);
    cargarOfertas(nuevosFiltros); // HU005: Actualizar listado al filtrar
  };

  const handlePostular = async (ofertaId, confirmarSinRequisitos = false) => {
    try {
      const response = await fetch('/api/postulaciones/postular', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          estudiante_id: usuario.id,
          oferta_id: ofertaId,
          confirmarSinRequisitos
        })
      });

      const data = await response.json();

      if (response.ok) {
        if (data.requiereConfirmacion) {
          if (window.confirm(`${data.mensaje} ¿Deseas postular de todas formas?`)) {
            handlePostular(ofertaId, true);
          }
        } else {
          alert('¡Postulación exitosa!');
        }
      } else {
        alert(data.error || 'Error al postular');
      }
    } catch (error) {
      console.error('Error detallado de postulación:', error);
      alert(`Error al procesar la postulación: ${error.message}. Por favor, revisa la consola para más detalles.`);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      <header className="nav-header">
        <div>
          <h2 style={{ margin: 0 }}>Ofertas Disponibles</h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            {filtros.length > 0 ? 'Filtrando por tus intereses' : 'Recomendadas para tu perfil'}
          </p>
        </div>
        <button onClick={() => navigate('/perfil')} style={{ backgroundColor: 'white', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}>
          Volver a mi Perfil
        </button>
      </header>

      {/* HU005: Barra de filtros */}
      <div className="card" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
        <h4 style={{ marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>FILTRAR POR COMPETENCIAS:</h4>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {todasCompetencias.map(c => (
            <button
              key={c.id}
              onClick={() => handleToggleFiltro(c.id)}
              style={{
                padding: '6px 14px',
                fontSize: '0.85rem',
                backgroundColor: filtros.includes(c.id) ? 'var(--primary)' : '#edf2f7',
                color: filtros.includes(c.id) ? 'white' : '#4a5568',
                borderRadius: '20px',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              {c.nombre}
            </button>
          ))}
          {filtros.length > 0 && (
            <button 
              onClick={() => { setFiltros([]); cargarOfertas([]); }}
              style={{ backgroundColor: 'transparent', color: 'var(--danger)', border: 'none', fontSize: '0.85rem', fontWeight: '600' }}
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center' }}>Cargando ofertas...</p>
      ) : !ofertasCargadas ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Presiona el botón para descubrir las ofertas disponibles para tu perfil.</p>
          <button onClick={() => cargarOfertas()} style={{ padding: '12px 24px', fontSize: '1rem' }}>
            Explorar Ofertas Disponibles
          </button>
        </div>
      ) : (!Array.isArray(ofertas) || ofertas.length === 0) ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>
            {!Array.isArray(ofertas) ? 'Ocurrió un error al cargar las ofertas.' : 'No encontramos ofertas que coincidan con los criterios.'}
          </p>
          <button onClick={() => cargarOfertas(filtros)} style={{ marginTop: '1rem', backgroundColor: 'transparent', color: 'var(--primary)', border: '1px solid var(--primary)' }}>
            Reintentar
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '25px' }}>
          {ofertas.map(o => (
            <div key={o.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '15px', position: 'relative' }}>
              {o.coincidencia !== undefined && (
                <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
                  <span className="badge" style={{ 
                    backgroundColor: o.coincidencia > 50 ? '#c6f6d5' : '#ebf4ff',
                    color: o.coincidencia > 50 ? '#22543d' : '#2a4365',
                    fontSize: '0.7rem'
                  }}>
                    {Math.round(o.coincidencia)}% Coincidencia
                  </span>
                </div>
              )}

              <div style={{ paddingRight: '100px' }}>
                <h3 style={{ margin: '0 0 5px 0', color: 'var(--primary)' }}>{o.titulo}</h3>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{o.nombre_empresa}</div>
              </div>
              
              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                <p style={{ fontSize: '0.85rem', color: '#4a5568', marginBottom: '8px' }}>{o.descripcion}</p>
                <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                  {o.competencias.map((comp, idx) => (
                    <span key={idx} className="badge" style={{ fontSize: '0.7rem' }}>{comp}</span>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Cierra: {new Date(o.fecha_cierre).toLocaleDateString()}
                </span>
                <button 
                  onClick={() => handlePostular(o.id)}
                  style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                >
                  Postular
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
