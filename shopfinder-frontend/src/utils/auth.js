const STORAGE_KEYS = {
  TOKEN: 'authToken',
  IS_LOGGED_IN: 'isLoggedIn',
  ROLE: 'userRole',
  USERNAME: 'username',
  NAME: 'userName',
  SHOP_NAME: 'shopName',
  LOCATION: 'userLocation',
};

export function saveAuthSession(data) {
  if (!data || !data.token) return;
  localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
  localStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, 'true');
  localStorage.setItem(STORAGE_KEYS.ROLE, (data.role || 'USER').toUpperCase());
  localStorage.setItem(STORAGE_KEYS.USERNAME, data.username || '');
  localStorage.setItem(STORAGE_KEYS.NAME, data.name || data.username || '');
  localStorage.setItem(STORAGE_KEYS.SHOP_NAME, data.shopName || '');
  localStorage.setItem(STORAGE_KEYS.LOCATION, data.location || '');
}

export function clearAuthSession() {
  Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
}

export function getAuthSession() {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  const isLoggedIn = localStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN) === 'true' && Boolean(token);
  return {
    isLoggedIn,
    token,
    role: localStorage.getItem(STORAGE_KEYS.ROLE) || '',
    username: localStorage.getItem(STORAGE_KEYS.USERNAME) || '',
    name: localStorage.getItem(STORAGE_KEYS.NAME) || '',
    shopName: localStorage.getItem(STORAGE_KEYS.SHOP_NAME) || '',
    location: localStorage.getItem(STORAGE_KEYS.LOCATION) || '',
  };
}

export async function authFetch(url, options = {}) {
  const { token } = getAuthSession();
  const headers = {
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(url, { ...options, headers });
  if (response.status === 401) {
    clearAuthSession();
  }
  return response;
}
