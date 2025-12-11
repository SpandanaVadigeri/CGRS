import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = await login(email, password);
    if (user.role === 'ADMIN') navigate('/admin');
    else if (user.role === 'AUTHORITY') navigate('/authority');
    else navigate('/dashboard');
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-sm mx-auto mt-20">
      <h2 className="text-2xl mb-4 text-center">Login</h2>
      <input className="border w-full mb-2 p-2" placeholder="Email"
        onChange={e => setEmail(e.target.value)} required />
      <input type="password" className="border w-full mb-4 p-2"
        placeholder="Password" onChange={e => setPassword(e.target.value)} required />
      <button className="bg-blue-600 text-white w-full py-2">Login</button>
    </form>
  );
}
