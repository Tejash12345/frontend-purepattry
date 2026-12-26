const {
  VITE_API_BASE_URL,
  VITE_AUTH0_DOMAIN,
  VITE_AUTH0_CLIENT_ID,
  VITE_AUTH0_CALLBACK_URL,
  VITE_AUTH0_AUDIENCE,
} = import.meta.env;

const required = {
  VITE_API_BASE_URL,
  VITE_AUTH0_DOMAIN,
  VITE_AUTH0_CLIENT_ID,
  VITE_AUTH0_CALLBACK_URL,
  VITE_AUTH0_AUDIENCE,
};

export const missingEnv = Object.entries(required)
  .filter(([, value]) => !value)
  .map(([name]) => name);

export const API_BASE_URL = (VITE_API_BASE_URL || "").replace(/\/+$/, "");
