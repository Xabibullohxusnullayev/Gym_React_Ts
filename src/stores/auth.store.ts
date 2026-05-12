type AuthState = "login" | "register"
import { create } from "zustand"

interface IAuthStateStore  {
    authState: AuthState,
    setAuth: (state: AuthState) => void
}

export const useAuthState = create<IAuthStateStore>((set)=>({
    authState: "login",
    setAuth: state => set({ authState: state })
}))