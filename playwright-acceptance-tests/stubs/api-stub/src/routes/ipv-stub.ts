import type { Request, Response } from "express";

/**
 * Minimal stand-in for the IPV (identity) service. The frontend redirects the
 * browser here (the authorize_url returned by /mfa-reset-authorize); Continue
 * sends it back to the frontend's IPV callback. The outcome of the identity
 * check is not chosen here - it comes from the stubbed /reverification-result
 * response.
 */
export function ipvStubHandler(_req: Request, res: Response): void {
  // Same env var the orch auth-code handler uses to locate the frontend.
  const baseUrl = process.env.ORCHESTRATION_REDIRECT_URL || "http://proxy";

  res.type("html").send(`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>IPV stub</title>
  </head>
  <body>
    <main>
      <h1>IPV stub</h1>
      <form method="get" action="${baseUrl}/ipv/callback/authorize">
        <input type="hidden" name="code" value="ipv-code-123">
        <input type="hidden" name="state" value="ipv-state-123">
        <button type="submit">Continue</button>
      </form>
    </main>
  </body>
</html>`);
}
