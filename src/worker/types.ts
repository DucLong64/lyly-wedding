export type Env = {
  Bindings: {
    ASSETS: Fetcher;
    DB: D1Database;
    TURNSTILE_SECRET: string; // wrangler secret
    IP_SALT: string; // wrangler secret
    ADMIN_TOKEN: string; // wrangler secret, nên dài >= 32 ký tự ngẫu nhiên
  };
};
