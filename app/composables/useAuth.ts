import type { AuthUser } from "~/types/api";

/**
 * Who is signed in, shared across the app.
 *
 * The user is fetched once during SSR so an authenticated page renders
 * authenticated on the server rather than flipping after hydration.
 */
export function useAuth() {
  const api = useApi();
  const user = useState<AuthUser | null>("auth-user", () => null);
  const loaded = useState<boolean>("auth-loaded", () => false);

  const isSignedIn = computed(() => user.value !== null);

  /** A 401 here is the normal answer for a guest, not an error. */
  async function fetchUser(): Promise<void> {
    try {
      user.value = (await api.get<{ data: AuthUser }>("/auth/me")).data;
    } catch {
      user.value = null;
    } finally {
      loaded.value = true;
    }
  }

  async function register(form: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    locale?: string;
  }): Promise<void> {
    user.value = (
      await api.postWithSession<{ data: AuthUser }>("/auth/register", form)
    ).data;
  }

  async function login(form: {
    email: string;
    password: string;
    remember?: boolean;
  }): Promise<void> {
    user.value = (
      await api.postWithSession<{ data: AuthUser }>("/auth/login", form)
    ).data;
  }

  async function logout(): Promise<void> {
    try {
      await api.postWithSession("/auth/logout");
    } finally {
      user.value = null;
    }
  }

  async function resendVerification(): Promise<void> {
    await api.postWithSession("/auth/email/resend");
  }

  return {
    user,
    loaded,
    isSignedIn,
    fetchUser,
    register,
    login,
    logout,
    resendVerification,
  };
}
