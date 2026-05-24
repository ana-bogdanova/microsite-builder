declare global {
  namespace Cloudflare {
    interface Env {
      AUTH_SECRET: string;
      SHARED_PASSWORD: string;
    }
  }
}

export type AppEnv = {
  Bindings: Cloudflare.Env;
};

export {};
