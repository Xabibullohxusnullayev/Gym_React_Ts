/* eslint-disable react-hooks/exhaustive-deps */
import { auth } from "@/firebase";
import { useUserState } from "@/stores/user.store";
import { useEffect, useState, type ReactNode } from "react";
import FillLoading from "../shared/fill-loading";

const AuthProvider = ({children}: {children: ReactNode}) => {
  const [loading, setLoading] = useState(true)
  const { setUser } = useUserState();

  useEffect(() => {
    auth.onAuthStateChanged((user) => {
      if(user) setUser(user);
      setLoading(false)
    });
  }, []);
  return loading ?  <FillLoading /> : <>{children}</>
};

export default AuthProvider;
