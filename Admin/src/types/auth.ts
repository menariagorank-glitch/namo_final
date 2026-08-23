export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'HOTEL_MANAGER' | 'EDITOR';
  avatar?: string;
}

export interface LoginCredentials {
  email: string;
  password?: string;
}

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  apiKey: string | null;
  apiBaseUrl: string;
  isAuthenticated: boolean;
  isLoading: boolean;
}
