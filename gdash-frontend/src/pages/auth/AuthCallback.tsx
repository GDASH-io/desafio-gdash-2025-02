import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/auth-context';


const AuthCallback: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    console.log(location.search);
    const params = new URLSearchParams(location.search);
    const token = params.get('token'); 

    if (token) {
      console.log("Token recebido na callback, finalizando login...");
      login(token);
      navigate('/dashboard', { replace: true });
    } else {
      console.error("Callback de autenticação chamado sem um token.");
      navigate('/', { replace: true });
    }
    
  }, [login, navigate, location]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      Processando sua autenticação...
    </div>
  );
};

export default AuthCallback;