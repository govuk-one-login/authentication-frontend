import type { Request, Response } from "express";
import { state } from "../state.js";

export function mfaResetAuthorizeHandler(_req: Request, res: Response): void {
  const stubbed = state.stubbedApiResponses.mfaResetAuthorizeResponse;

  if (!stubbed) {
    res.status(500).json({
      message:
        "No mfa-reset-authorize response stubbed. The step must stub this response.",
    });
    return;
  }

  res.status(stubbed.status).json(stubbed.body);
}
