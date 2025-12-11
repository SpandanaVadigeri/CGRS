import { useState } from 'react';
import { authService } from '../services/authService';
import { useNavigate } from 'react-router-dom';

export default function RegisterPage() {
  const [data, setData] = useState({
    email: '', password: '', phone: '',
    fullName: '', role: 'CITIZEN', department: ''
  });

  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    await authService.register(data);
    navigate('/login');
  };

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto mt-20">
      <h2 className="text-2xl mb-4">Register</h2>
      {Object.keys(data).map(k =>
        <input key={k} placeholder={k}
          value={data[k]} onChange={e => setData({...data,[k]:e.target.value})}
          className="border w-full mb-2 p-2" />
      )}
      <button className="bg-green-600 text-white w-full py-2">
        Register
      </button>
    </form>
  );
}
