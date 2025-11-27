import React, { createContext, useContext, useReducer, ReactNode } from "react";

type User = {
  email: string;
  name?: string;
  role: "user" | "admin";
  token?: string;
};

type State = { user: User | null };
const initialState: State = { user: null };

type Action =
  | { type: "LOGIN"; payload: User }
  | { type: "LOGOUT" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "LOGIN":
      return { ...state, user: action.payload };
    case "LOGOUT":
      return { ...state, user: null };
    default:
      return state;
  }
}

const AuthContext = createContext<{
  user: User | null;
  login: (u: User) => void;
  logout: () => void;
}>({
  user: null,
  login: () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const login = (u: User) => {
    localStorage.setItem("cr_user", JSON.stringify(u));
    dispatch({ type: "LOGIN", payload: u });
  };

  const logout = () => {
    localStorage.removeItem("cr_user");
    dispatch({ type: "LOGOUT" });
  };

  React.useEffect(() => {
    const raw = localStorage.getItem("cr_user");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        dispatch({ type: "LOGIN", payload: parsed });
      } catch {}
    }
  }, []);

  return <AuthContext.Provider value={{ user: state.user, login, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

