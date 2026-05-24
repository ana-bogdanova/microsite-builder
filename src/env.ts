declare global {
  namespace Cloudflare {
    interface Env {
      AUTH_SECRET: string;
      SHARED_PASSWORD: string;
      CONFIG: KVNamespace;
      LOGOS: R2Bucket;
    }
  }
}

export type AppEnv = {
  Bindings: Cloudflare.Env;
};

export {};
