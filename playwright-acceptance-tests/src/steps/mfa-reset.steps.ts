import { Given, When } from "@cucumber/cucumber";
import type { PlaywrightWorld } from "../support/world";
import { requirePage } from "../support/utils";
import { stub } from "../support/stub";
import type { StubResponse } from "../support/stub";
import { CheckYourPhonePage } from "../pages/CheckYourPhonePage";
import { correctMfaCodeResponse } from "../responses/verify-mfa-code";
import { mfaResetAuthorizeResponse } from "../responses/mfa-reset-authorize";
import {
  reverificationResultSuccessResponse,
  reverificationResultIdentityCheckFailedResponse,
  reverificationResultIdentityDidNotMatchResponse,
  reverificationResultIdentityCheckIncompleteResponse,
  reverificationResultNoIdentityAvailableResponse,
} from "../responses/reverification-result";

const IDENTITY_RESULTS: Record<string, StubResponse> = {
  success: reverificationResultSuccessResponse,
  "identity check failed": reverificationResultIdentityCheckFailedResponse,
  "identity did not match": reverificationResultIdentityDidNotMatchResponse,
  "identity check incomplete":
    reverificationResultIdentityCheckIncompleteResponse,
  "no identity available": reverificationResultNoIdentityAvailableResponse,
};

Given("the IPV journey becomes available", async function (): Promise<void> {
  await stub.setMfaResetAuthorizeResponse(mfaResetAuthorizeResponse);
  await stub.setReverificationResultResponse(
    reverificationResultSuccessResponse
  );
});

Given(
  "the identity verification result is {string}",
  async function (result: string): Promise<void> {
    const response = IDENTITY_RESULTS[result.toLowerCase()];
    if (!response) {
      throw new Error(
        `Unknown identity verification result "${result}". Expected one of: ${Object.keys(IDENTITY_RESULTS).join(", ")}`
      );
    }
    await stub.setReverificationResultResponse(response);
  }
);

When(
  "the user enters the correct six digit security code from their phone for MFA reset",
  async function (this: PlaywrightWorld): Promise<void> {
    await stub.setVerifyMfaCodeResponse(correctMfaCodeResponse);
    await new CheckYourPhonePage(requirePage(this)).enterCodeAndContinue(
      "123456"
    );
  }
);
