import { useContext } from "react";
import { NoctaContext } from "./context";

export const useNocta = () => useContext(NoctaContext);
export const useTranslate = () => useContext(NoctaContext).t;
export const useThemeMode = () => useContext(NoctaContext).mode;