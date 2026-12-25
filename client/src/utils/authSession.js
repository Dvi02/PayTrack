const decodeTokenPayload = (token) => {
  try {
    const part = token.split('.')[1];

    if (!part) {
      return null;
    }

    const normalized = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );

    return JSON.parse(json);
  } catch {
    return null;
  }
};

export const isTokenExpired = (token) => {
  if (!token) {
    return true;
  }

  const payload = decodeTokenPayload(token);

  if (!payload?.exp) {
    return true;
  }

  return payload.exp * 1000 <= Date.now();
};

export const clearSession = () => {
  localStorage.removeItem('token');
};

export const redirectToLogin = () => {
  const path = window.location.pathname;

  if (path.startsWith('/login') || path.startsWith('/register')) {
    return;
  }

  window.location.assign('/login');
};
