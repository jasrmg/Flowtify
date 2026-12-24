// starts request logging and metrics when the Node server boots

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startHttpObservation } = await import("./lib/observe.js");
    startHttpObservation();
  }
}
