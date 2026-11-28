// Simple PIN check so strangers who find the URL can't use your API keys.
export function pinOk(req: Request): boolean {
  const pin = process.env.APP_PIN;
  if (!pin) return true; // no PIN set = open (not recommended)
  return req.headers.get("x-app-pin") === pin;
}

export function unauthorized() {
  return Response.json({ error: "pin" }, { status: 401 });
}
