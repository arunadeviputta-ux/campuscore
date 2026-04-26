import { useQuery } from "@tanstack/react-query";
import type { UserRole } from "../backend";
import type { PortalRole } from "../types/index";
import { useAuth } from "./useAuth";
import { useBackend } from "./useBackend";

function mapUserRole(role: UserRole): PortalRole {
  if (role.__kind__ === "admin") return "admin";
  if (role.__kind__ === "faculty") return "faculty";
  if (role.__kind__ === "student") return "student";
  return "unassigned";
}

export function useRole() {
  const { actor, isFetching } = useBackend();
  const { isAuthenticated } = useAuth();

  const { data: role, isLoading } = useQuery<PortalRole>({
    queryKey: ["myRole"],
    queryFn: async () => {
      if (!actor) return "unassigned";
      const result = await actor.getMyRole();
      return mapUserRole(result);
    },
    enabled: !!actor && !isFetching && isAuthenticated,
    staleTime: 1000 * 60 * 5,
  });

  return {
    role: role ?? "unassigned",
    isLoading: isLoading && isAuthenticated,
  };
}
