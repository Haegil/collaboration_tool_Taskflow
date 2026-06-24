import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../../lib/api';
import { signup } from './authApi';
import { passwordGuide, passwordPatternSource, validateAuthFields } from './authValidation';

export function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', nickname: '' });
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
      await signup(form);
      navigate('/auth/login', { replace: true });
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
        <input autoComplete="email" name="email" onChange={handleChange} required type="email" value={form.email} />
      </label>
      <label>
        닉네임
        <input
          autoComplete="nickname"
          maxLength={30}
          name="nickname"
          onChange={handleChange}
          required
          type="text"
          value={form.nickname}
        />
      </label>
      <label>
        비밀번호
        <input
          autoComplete="new-password"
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
        <UserPlus size={18} />
        {isSubmitting ? '가입 중' : '회원가입'}
      </button>
      <p className="auth-switch">
        이미 계정이 있나요? <Link to="/auth/login">로그인</Link>
      </p>
    </form>
  );
}
