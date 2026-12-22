// Public config is read when a request arrives.
// Bracket access is required. Next.js inlines process.env.NEXT_PUBLIC_* at
// build time, and that would freeze empty values into the image.

export function runtimeValue(name) {
  const env = typeof process === "undefined" ? undefined : process.env;
  if (!env) return "";
  return env[name] || env[`NEXT_PUBLIC_${name}`] || "";
}

export function readPublicConfig() {
  return {
    firebase: {
      apiKey: runtimeValue("FIREBASE_API_KEY"),
      authDomain: runtimeValue("FIREBASE_AUTH_DOMAIN"),
      projectId: runtimeValue("FIREBASE_PROJECT_ID"),
      storageBucket: runtimeValue("FIREBASE_STORAGE_BUCKET"),
      messagingSenderId: runtimeValue("FIREBASE_MESSAGING_SENDER_ID"),
      appId: runtimeValue("FIREBASE_APP_ID"),
    },
    cloudinaryUploadPreset: runtimeValue("CLOUDINARY_UPLOAD_PRESET"),
    cloudinaryCloudName: runtimeValue("CLOUDINARY_CLOUD_NAME"),
    openWeatherApiKey: runtimeValue("OPENWEATHER_API_KEY"),
  };
}

export function clientConfig() {
  if (typeof window !== "undefined" && window.__FLOWTIFY_CONFIG__) {
    return window.__FLOWTIFY_CONFIG__;
  }
  return readPublicConfig();
}
