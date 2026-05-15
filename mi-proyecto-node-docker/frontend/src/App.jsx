import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Registro from './pages/Registro';
import Login from './pages/Login';
import ConfigurarPerfil from './pages/ConfigurarPerfil';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Si entran a la raíz, los mandamos al login */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/login" element={<Login />} />
        <Route path="/configurar-perfil" element={<ConfigurarPerfil />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;