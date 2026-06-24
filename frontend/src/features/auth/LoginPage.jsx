import { LogIn } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../../lib/api';
import { useAuth } from './AuthContext';
import { passwordGuide, passwordPatternSource, validateAuthFields } from './authValidation';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const validationError = validateAuthFields(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      await login(form);
      navigate('/', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <label>
        이메일
        <input
          autoComplete="email"
          name="email"
          onChange={handleChange}
          required
          type="email"
          value={form.email}
        />
      </label>
      <label>
        비밀번호
        <input
          autoComplete="current-password"
          minLength={8}
          name="password"
          onChange={handleChange}
          pattern={passwordPatternSource}
          required
          title={passwordGuide}
          type="password"
          value={form.password}
        />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <button className="primary-button" disabled={isSubmitting} type="submit">
        <LogIn size={18} />
        {isSubmitting ? '로그인 중' : '로그인'}
      </button>
      <p className="auth-switch">
        계정이 없나요? <Link to="/auth/signup">회원가입</Link>
      </p>
    </form>
  );
}
