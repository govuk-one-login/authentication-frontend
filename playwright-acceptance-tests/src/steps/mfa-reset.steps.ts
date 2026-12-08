import { Given, When } from "@cucumber/cucumber";
import type { PlaywrightWorld } from "../support/world";
import { requirePage } from "../support/utils";
import { stub } from "../support/stub";
import { CheckYourPhonePage } from "../pages/CheckYourPhonePage";
import { correctMfaCodeResponse } from "../responses/verify-mfa-code";
import { mfaResetAuthorizeResponse } from "../responses/mfa-reset-authorize";
import { reverificationResultSuccessResponse } from "../responses/reverification-result";

Given("the IPV journey becomes available", async function (): Promise<void> {
  await stub.setMfaResetAuthorizeResponse(mfaResetAuthorizeResponse);
  await stub.setReverificationResultResponse(
    reverificationResultSuccessResponse
  );
});

When(
  "the user enters the correct six digit security code from their phone for MFA reset",
  async function (this: PlaywrightWorld): Promise<void> {
    await stub.setVerifyMfaCodeResponse(correctMfaCodeResponse);
    await new CheckYourPhonePage(requirePage(this)).enterCodeAndContinue(
      "123456"
    );
  }
);
