import type { Request, Response } from "express";
import { state } from "../state.js";

export function reverificationResultHandler(
  _req: Request,
  res: Response
): void {
  const stubbed = state.stubbedApiResponses.reverificationResultResponse;

  if (!stubbed) {
    res.status(500).json({
      message:
        "No reverification-result response stubbed. The step must stub this response.",
    });
    return;
  }

  res.status(stubbed.status).json(stubbed.body);
}
