import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ConfigurarPerfil() {
  const [competencias, setCompetencias] = useState([]);
  const [seleccionadas, setSeleccionadas] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  
  const usuarioLocal = JSON.parse(localStorage.getItem('usuario'));

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const resComp = await fetch('/api/competencias');
        const dataComp = await resComp.json();
        setCompetencias(dataComp);

        const resMisComp = await fetch(`/api/competencias/estudiante/${usuarioLocal.id}`);
        if (resMisComp.ok) {
          const dataMisComp = await resMisComp.json();
          setSeleccionadas(dataMisComp.map(c => c.id));
        }
      } catch (error) {
        console.error("Error cargando datos:", error);
      }
    };
    cargarDatos();
  }, []);

  const handleCheckboxChange = (id) => {
    setError('');
    if (seleccionadas.includes(id)) {
      setSeleccionadas(seleccionadas.filter(comp_id => comp_id !== id)); 
    } else {
      setSeleccionadas([...seleccionadas, id]); 
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!usuarioLocal) return alert('No hay sesión iniciada');

    // Mejora HU004: Validar al menos una competencia seleccionada
    if (seleccionadas.length === 0) {
      setError('Debes seleccionar al menos una competencia técnica para continuar.');
      return;
    }

    try {
      const response = await fetch('/api/competencias/guardar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          estudiante_id: usuarioLocal.id,
          competencias_ids: seleccionadas
        })
      });

      if (response.ok) {
        usuarioLocal.perfil_configurado = true;
        localStorage.setItem('usuario', JSON.stringify(usuarioLocal));
        alert('¡Perfil actualizado con éxito!');
        navigate('/perfil'); 
      }
    } catch (error) {
      console.error('Error guardando perfil:', error);
    }
  };

  return (
    <div className="container-small">
      <div className="card">
        <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
          {usuarioLocal?.perfil_configurado ? 'Modifica tu Perfil' : 'Configura tu Perfil'}
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '2rem' }}>
          Hola <strong>{usuarioLocal?.nombres}</strong>, selecciona las competencias técnicas que manejas:
        </p>
        
        <form onSubmit={handleSubmit}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: '12px', 
            marginBottom: '20px',
            padding: '15px',
            backgroundColor: '#f8fafc',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border-color)'
          }}>
            {competencias.map(comp => (
              <label key={comp.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem' }}>
                <input 
                  type="checkbox" 
                  checked={seleccionadas.includes(comp.id)}
                  onChange={() => handleCheckboxChange(comp.id)}
                  style={{ width: 'auto' }}
                />
                {comp.nombre}
              </label>
            ))}
          </div>

          {error && (
            <div style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '15px', textAlign: 'center', fontWeight: '600' }}>
              {error}
            </div>
          )}

          <button type="submit" style={{ width: '100%' }}>
            Finalizar Configuración
          </button>
        </form>
      </div>
    </div>
  );
}
