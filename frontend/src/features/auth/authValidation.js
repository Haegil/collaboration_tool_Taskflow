const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^[A-Za-z0-9!@#$%^&*]{8,100}$/;

export const passwordPatternSource = '[A-Za-z0-9!@#$%^&*]{8,100}';
export const passwordGuide = '비밀번호는 8자 이상이며 영문 대소문자, 숫자, !@#$%^&*만 사용할 수 있습니다.';

export function validateEmail(email) {
  if (!email.trim()) {
    return '이메일을 입력해주세요.';
  }

  if (!emailPattern.test(email.trim())) {
    return '이메일 형식을 확인해주세요.';
  }

  return '';
}

export function validatePassword(password) {
  if (!password) {
    return '비밀번호를 입력해주세요.';
  }

  if (!passwordPattern.test(password)) {
    return passwordGuide;
  }

  return '';
}

export function validateAuthFields({ email, password }) {
  return validateEmail(email) || validatePassword(password);
}
