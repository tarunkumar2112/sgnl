import { createContext, useContext, useState, type ReactNode } from "react";

type ImpersonateProfile = {
  id: string;
  full_name: string;
  role: string;
  data_visibility: string;
} | null;

type ImpersonateContextType = {
  impersonating: ImpersonateProfile;
  setImpersonating: (profile: ImpersonateProfile) => void;
  isImpersonating: boolean;
};

const ImpersonateContext = createContext<ImpersonateContextType>({
  impersonating: null,
  setImpersonating: () => {},
  isImpersonating: false,
});

export function ImpersonateProvider({ children }: { children: ReactNode }) {
  const [impersonating, setImpersonating] = useState<ImpersonateProfile>(null);
  return (
    <ImpersonateContext.Provider value={{ impersonating, setImpersonating, isImpersonating: !!impersonating }}>
      {children}
    </ImpersonateContext.Provider>
  );
}

export function useImpersonate() {
  return useContext(ImpersonateContext);
}
