import { useState } from "react";
import { useNavigate } from "react-router";
import { apiClient } from "../services/api";

export function RegisterPage({ theme }: { theme: any }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const res = await apiClient.auth.register({ name, email, password });
      if (res && res.id) {
        // Auto-login by storing dev token returned by login
        const loginRes = await apiClient.auth.login({ email, password });
        if (loginRes && loginRes.token) {
          localStorage.setItem('sipmbg_token', loginRes.token);
        }
        navigate('/account');
      } else if (res && res.error) {
        setError(res.error);
      } else {
        setError('Unexpected response from server');
      }
    } catch (err: any) {
      setError(err.message || 'Request failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen py-24 sm:py-32" style={{ background: theme.bg }}>
      <div className="max-w-md mx-auto px-4">
        <div className="rounded-2xl border p-8" style={{ background: theme.cardBg, borderColor: theme.borderColor }}>
          <h2 className="text-2xl font-bold mb-4" style={{ color: theme.textMain }}>Daftar</h2>
          {error && <div className="mb-4 text-sm text-red-600">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: theme.textMain }}>Nama Lengkap</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} required
                className="w-full px-4 py-2 rounded-xl border" style={{ background: theme.bg, borderColor: theme.borderColor, color: theme.textMain }} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: theme.textMain }}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                className="w-full px-4 py-2 rounded-xl border" style={{ background: theme.bg, borderColor: theme.borderColor, color: theme.textMain }} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: theme.textMain }}>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
                className="w-full px-4 py-2 rounded-xl border" style={{ background: theme.bg, borderColor: theme.borderColor, color: theme.textMain }} />
            </div>

            <button type="submit" disabled={isLoading} className="w-full py-2 rounded-xl text-white font-bold" style={{ background: '#16a34a' }}>
              {isLoading ? 'Memproses...' : 'Daftar'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
