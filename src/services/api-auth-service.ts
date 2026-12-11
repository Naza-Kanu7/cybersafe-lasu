import { apiUnavailable } from "@/services/api-unavailable";
import type { AuthService } from "@/services/auth-service";

/** Swap-in point for the NestJS auth API. Methods reject until that client exists. */
export function createApiAuthService(): AuthService {
  return {
    register: () => apiUnavailable("authService.register"),
    login: () => apiUnavailable("authService.login"),
    logout: () => apiUnavailable("authService.logout"),
    getCurrentUser: () => apiUnavailable("authService.getCurrentUser"),
    updateProfile: () => apiUnavailable("authService.updateProfile"),
    changePassword: () => apiUnavailable("authService.changePassword"),
    requestPasswordReset: () => apiUnavailable("authService.requestPasswordReset"),
  };
}
