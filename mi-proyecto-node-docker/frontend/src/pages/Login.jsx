import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
  const [formData, setFormData] = useState({ correo: '', contrasena: '' });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('usuario', JSON.stringify(data.usuario));
  
        if (data.usuario.rol === 'empresa') {
          navigate('/mis-ofertas');
        } else if (data.usuario.perfil_configurado === false) {
          navigate('/configurar-perfil'); 
        } else {
          navigate('/perfil'); 
        }
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div className="container-small">
      <div className="card">
        <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Portal de Prácticas</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '2rem' }}>Inicia sesión para continuar</p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Correo Electrónico</label>
            <input 
              name="correo" 
              type="email" 
              placeholder="nombre@ejemplo.com" 
              onChange={handleChange} 
              required 
            />
          </div>
          
          <div className="form-group">
            <label>Contraseña</label>
            <input 
              name="contrasena" 
              type="password" 
              placeholder="••••••••" 
              onChange={handleChange} 
              required 
            />
          </div>
          
          <button type="submit" style={{ width: '100%', marginTop: '1rem' }}>
            Entrar al Portal
          </button>
        </form>
        
        <p style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem' }}>
          ¿No tienes cuenta? <Link to="/registro" style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>Regístrate aquí</Link>
        </p>
      </div>
    </div>
  );
}
