import { authService } from "@/services/authService";
import type { AuthUser, LoginRequest } from "@/types/auth/auth.types";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
//context and data functions
interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  updateUser: (user: AuthUser) => void;
}

//context creation
const AuthContext = createContext<AuthContextType | undefined>(undefined);

//provider component
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  //check existing auth
  useEffect(() => {
    const checkAuth = async () => {
      const token = sessionStorage.getItem("access_token");

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await authService.getCurrentUser();
        setUser(response.data.data);
      } catch (error) {
        console.error("Authentication check failed", error);

        authService.logout();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  //login function
  const login = async (credentials: LoginRequest) => {
    await authService.login(credentials);
    const response = await authService.getCurrentUser();
    setUser(response.data.data);
  };

  //logout
  const logout = () => {
    authService.logout();
    setUser(null);
  };

  //updateuser
  const updateUser = (updatedUser: AuthUser) => setUser(updatedUser);

  const isAuthenticated = user !== null;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

//custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
