import { describe } from "mocha";
import {
  shouldPromptToRegisterPasskey,
  shouldPromptToSignInWithPasskey,
} from "./passkeys-helper.js";
import { expect } from "../../test/utils/test-utils.js";
import type { Request } from "express";
import { createMockRequest } from "../../test/helpers/mock-request-helper.js";

describe("passkeys helper", () => {
  describe("shouldPromptToRegisterPasskey", () => {
    const testCases = [
      {
        conditions: {
          browserSupportsWebAuthn: true,
          hasActivePasskey: false,
          hasSkippedPasskeyRegistration: false,
          rpClientId: "valid-rp-client-id",
          backendIndicatesPasskeyPromptShouldBeSkipped: false,
          accountInterventionAppliedDuringPasskeyRegistration: false,
        },
        expected: true,
      },
      {
        conditions: {
          browserSupportsWebAuthn: true,
          hasActivePasskey: false,
          hasSkippedPasskeyRegistration: false,
          rpClientId: "valid-rp-client-id",
          backendIndicatesPasskeyPromptShouldBeSkipped: null,
          accountInterventionAppliedDuringPasskeyRegistration: false,
        },
        expected: true,
      },
      {
        conditions: {
          browserSupportsWebAuthn: false,
          hasActivePasskey: false,
          hasSkippedPasskeyRegistration: false,
          rpClientId: "invalid-rp-client-id",
          backendIndicatesPasskeyPromptShouldBeSkipped: false,
          accountInterventionAppliedDuringPasskeyRegistration: false,
        },
        expected: false,
      },
      {
        conditions: {
          browserSupportsWebAuthn: true,
          hasActivePasskey: true,
          hasSkippedPasskeyRegistration: false,
          rpClientId: "invalid-rp-client-id",
          backendIndicatesPasskeyPromptShouldBeSkipped: false,
          accountInterventionAppliedDuringPasskeyRegistration: false,
        },
        expected: false,
      },
      {
        conditions: {
          browserSupportsWebAuthn: true,
          hasActivePasskey: false,
          hasSkippedPasskeyRegistration: true,
          rpClientId: "invalid-rp-client-id",
          backendIndicatesPasskeyPromptShouldBeSkipped: false,
          accountInterventionAppliedDuringPasskeyRegistration: false,
        },
        expected: false,
      },
      {
        conditions: {
          browserSupportsWebAuthn: true,
          hasActivePasskey: false,
          hasSkippedPasskeyRegistration: false,
          rpClientId: "invalid-rp-client-id",
          backendIndicatesPasskeyPromptShouldBeSkipped: false,
          accountInterventionAppliedDuringPasskeyRegistration: false,
        },
        expected: false,
      },
      {
        conditions: {
          browserSupportsWebAuthn: true,
          hasActivePasskey: false,
          hasSkippedPasskeyRegistration: false,
          reauthenticate: "12345",
          rpClientId: "invalid-rp-client-id",
          backendIndicatesPasskeyPromptShouldBeSkipped: false,
          accountInterventionAppliedDuringPasskeyRegistration: false,
        },
        expected: false,
      },
      {
        conditions: {
          browserSupportsWebAuthn: true,
          hasActivePasskey: false,
          hasSkippedPasskeyRegistration: false,
          rpClientId: "invalid-rp-client-id",
          backendIndicatesPasskeyPromptShouldBeSkipped: false,
          accountInterventionAppliedDuringPasskeyRegistration: false,
        },
        expected: false,
      },
      {
        conditions: {
          browserSupportsWebAuthn: true,
          hasActivePasskey: null,
          hasSkippedPasskeyRegistration: false,
          rpClientId: "valid-rp-client-id",
          backendIndicatesPasskeyPromptShouldBeSkipped: false,
          accountInterventionAppliedDuringPasskeyRegistration: false,
        },
        expected: false,
      },
      {
        conditions: {
          browserSupportsWebAuthn: true,
          hasActivePasskey: false,
          hasSkippedPasskeyRegistration: false,
          rpClientId: "valid-rp-client-id",
          backendIndicatesPasskeyPromptShouldBeSkipped: true,
          accountInterventionAppliedDuringPasskeyRegistration: false,
        },
        expected: false,
      },
      {
        conditions: {
          browserSupportsWebAuthn: true,
          hasActivePasskey: false,
          hasSkippedPasskeyRegistration: false,
          rpClientId: "valid-rp-client-id",
          backendIndicatesPasskeyPromptShouldBeSkipped: false,
          accountInterventionAppliedDuringPasskeyRegistration: true,
        },
        expected: false,
      },
    ];

    testCases.forEach(({ conditions, expected }, index) => {
      it(`[${index}] should return ${expected} when conditions=${JSON.stringify(conditions)}`, () => {
        process.env.PASSKEY_PROMPT_CLIENT_DENY_LIST = "invalid-rp-client-id";

        const req = createMockRequest("", {
          session: {
            user: {
              browserSupportsWebAuthn: conditions.browserSupportsWebAuthn,
              hasActivePasskey: conditions.hasActivePasskey,
              hasSkippedPasskeyRegistration:
                conditions.hasSkippedPasskeyRegistration,
              reauthenticate: conditions.reauthenticate,
              backendIndicatesPasskeyPromptShouldBeSkipped:
                conditions.backendIndicatesPasskeyPromptShouldBeSkipped,
              accountInterventionAppliedDuringPasskeyRegistration:
                conditions.accountInterventionAppliedDuringPasskeyRegistration,
              isPasswordResetJourney: false,
              withinForcedPasswordResetJourney: false,
              isCommonPasswordResetJourney: false,
              isMfaRequired: true,
              isUpliftRequired: false,
            },
            client: {
              rpClientId: conditions.rpClientId,
            },
          },
        });

        expect(shouldPromptToRegisterPasskey(req)).to.eq(expected);
      });
    });

    describe("shouldPromptToRegisterPasskeyDependingOnDenylist", () => {
      const testCases = [
        {
          description: "rpClientId is on the deny list",
          denyList: "an-rp-client-id",
          expected: false,
        },
        {
          description: "rpClientId is on the deny list with multiple entries",
          denyList: "other-client-id,an-rp-client-id,another-client-id",
          expected: false,
        },
        {
          description: "rpClientId is not on the deny list",
          denyList: "some-other-client-id",
          expected: true,
        },
        {
          description: "denyList is empty",
          denyList: "",
          expected: true,
        },
      ];

      testCases.forEach(({ description, denyList, expected }, index) => {
        it(`[${index}] should return ${expected} when ${description}`, () => {
          process.env.PASSKEY_PROMPT_CLIENT_DENY_LIST = denyList;

          const req = createMockRequest("", {
            session: {
              user: {
                browserSupportsWebAuthn: true,
                hasActivePasskey: false,
                hasSkippedPasskeyRegistration: false,
                backendIndicatesPasskeyPromptShouldBeSkipped: false,
                reauthenticate: false,
                isMfaRequired: true,
                isUpliftRequired: false,
                isPasswordResetJourney: false,
                withinForcedPasswordResetJourney: false,
                isCommonPasswordResetJourney: false,
              },
              client: {
                rpClientId: "an-rp-client-id",
              },
            },
          });

          expect(shouldPromptToRegisterPasskey(req)).to.eq(expected);
        });
      });
    });

    const passwordResetTestCases = [
      {
        isPasswordResetJourney: false,
        withinForcedPasswordResetJourney: false,
        isCommonPasswordResetJourney: false,
        expectedShouldPromptToRegister: true,
      },
      {
        isPasswordResetJourney: null,
        withinForcedPasswordResetJourney: null,
        isCommonPasswordResetJourney: null,
        expectedShouldPromptToRegister: true,
      },
      {
        isPasswordResetJourney: true,
        withinForcedPasswordResetJourney: false,
        isCommonPasswordResetJourney: false,
        expectedShouldPromptToRegister: false,
      },
      {
        isPasswordResetJourney: false,
        withinForcedPasswordResetJourney: true,
        isCommonPasswordResetJourney: false,
        expectedShouldPromptToRegister: false,
      },
      {
        isPasswordResetJourney: false,
        withinForcedPasswordResetJourney: false,
        isCommonPasswordResetJourney: true,
        expectedShouldPromptToRegister: false,
      },
    ];

    passwordResetTestCases.forEach(
      (
        {
          isPasswordResetJourney,
          withinForcedPasswordResetJourney,
          isCommonPasswordResetJourney,
          expectedShouldPromptToRegister,
        },
        index
      ) => {
        it(`[${index}] should return ${expectedShouldPromptToRegister} when passwordResetJourney=${isPasswordResetJourney}, withinForcedPasswordResetJourney=${withinForcedPasswordResetJourney} and isCommonPasswordResetJourney=${isCommonPasswordResetJourney}`, () => {
          process.env.PASSKEY_PROMPT_CLIENT_ALLOW_LIST = "valid-rp-client-id";

          const req = createMockRequest("", {
            session: {
              user: {
                browserSupportsWebAuthn: true,
                hasActivePasskey: false,
                hasSkippedPasskeyRegistration: false,
                reauthenticate: false,
                backendIndicatesPasskeyPromptShouldBeSkipped: false,
                isMfaRequired: true,
                isUpliftRequired: false,
                isPasswordResetJourney,
                withinForcedPasswordResetJourney,
                isCommonPasswordResetJourney,
              },
              client: {
                rpClientId: "valid-rp-client-id",
              },
            },
          });

          expect(shouldPromptToRegisterPasskey(req)).to.eq(
            expectedShouldPromptToRegister
          );
        });
      }
    );

    const mfaVariantTestCases = [
      {
        isMfaRequired: true,
        isUpliftRequired: false,
        expectedShouldPromptToRegister: true,
      },
      {
        isMfaRequired: false,
        isUpliftRequired: false,
        expectedShouldPromptToRegister: false,
      },
      {
        isMfaRequired: true,
        isUpliftRequired: true,
        expectedShouldPromptToRegister: false,
      },
    ];
    mfaVariantTestCases.forEach(
      (
        { isMfaRequired, isUpliftRequired, expectedShouldPromptToRegister },
        index
      ) => {
        it(`[${index}] should return ${expectedShouldPromptToRegister} when isMfaRequired=${isMfaRequired} and isUpliftRequired=${isUpliftRequired}`, () => {
          process.env.PASSKEY_PROMPT_CLIENT_ALLOW_LIST = "valid-rp-client-id";

          const req = createMockRequest("", {
            session: {
              user: {
                isMfaRequired: isMfaRequired,
                isUpliftRequired: isUpliftRequired,
                browserSupportsWebAuthn: true,
                hasActivePasskey: false,
                hasSkippedPasskeyRegistration: false,
                reauthenticate: false,
                backendIndicatesPasskeyPromptShouldBeSkipped: false,
                isPasswordResetJourney: false,
                withinForcedPasswordResetJourney: false,
                isCommonPasswordResetJourney: false,
              },
              client: {
                rpClientId: "valid-rp-client-id",
              },
            },
          });

          expect(shouldPromptToRegisterPasskey(req)).to.eq(
            expectedShouldPromptToRegister
          );
        });
      }
    );
  });

  describe("shouldPromptToSignInWithPasskey", () => {
    const testCases = [
      {
        browserSupportsWebAuthn: true,
        hasActivePasskey: true,
        expected: true,
      },
      {
        browserSupportsWebAuthn: false,
        hasActivePasskey: true,
        expected: false,
      },
      {
        browserSupportsWebAuthn: true,
        hasActivePasskey: false,
        expected: false,
      },
      {
        browserSupportsWebAuthn: true,
        hasActivePasskey: null,
        expected: false,
      },
    ];

    testCases.forEach(
      ({ browserSupportsWebAuthn, hasActivePasskey, expected }, index) => {
        it(`[${index}] should return ${expected} when browserSupportsWebAuthn=${browserSupportsWebAuthn}, hasActivePasskey=${hasActivePasskey}`, () => {
          const req = {
            session: { user: { browserSupportsWebAuthn, hasActivePasskey } },
          } as any as Request;

          expect(shouldPromptToSignInWithPasskey(req)).to.eq(expected);
        });
      }
    );
  });
});
