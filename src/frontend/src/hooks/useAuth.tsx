import { useInternetIdentity } from "@caffeineai/core-infrastructure";

export function useAuth() {
  const { identity, loginStatus, login, clear } = useInternetIdentity();

  const isAuthenticated = loginStatus === "success" && identity !== undefined;
  const principal = identity?.getPrincipal().toText() ?? null;

  return {
    isAuthenticated,
    principal,
    login,
    logout: clear,
    loginStatus,
  };
}
