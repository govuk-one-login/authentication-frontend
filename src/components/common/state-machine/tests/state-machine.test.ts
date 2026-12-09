import { expect } from "chai";
import { describe } from "mocha";
import { getNextState, USER_JOURNEY_EVENTS } from "../state-machine.js";
import { MFA_METHOD_TYPE, PATH_NAMES } from "../../../../app.constants.js";

const DEFAULT_CONTEXT = {
  isAccountPartCreated: false,
  isAccountRecoveryJourney: false,
  isIdentityRequired: false,
  isLatestTermsAndConditionsAccepted: true,
  isMfaRequired: true,
  isOnForcedPasswordResetJourney: false,
  isPasswordChangeRequired: false,
  isPasswordResetJourney: false,
  mfaMethodType: MFA_METHOD_TYPE.SMS,
  shouldPromptToRegisterPasskey: () => false,
  shouldPromptToSignInWithPasskey: false,
  needsForcedMFAReset: false,
  shouldOfferSelfServeAccountDeletion: false,
};

describe("state-machine", () => {
  describe(`getNextState - ${PATH_NAMES.AUTHORIZE}`, () => {
    it(`should move from ${PATH_NAMES.AUTHORIZE} to ${PATH_NAMES.AUTH_CODE}`, () => {
      const nextState = getNextState(
        PATH_NAMES.AUTHORIZE,
        USER_JOURNEY_EVENTS.SILENT_LOGIN,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.AUTH_CODE);
    });
    it(`should move from ${PATH_NAMES.AUTHORIZE} to ${PATH_NAMES.UPLIFT_JOURNEY} for uplift`, () => {
      const nextState = getNextState(
        PATH_NAMES.AUTHORIZE,
        USER_JOURNEY_EVENTS.UPLIFT,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.UPLIFT_JOURNEY);
    });
    it(`should move from ${PATH_NAMES.AUTHORIZE} to ${PATH_NAMES.ENTER_EMAIL_SIGN_IN} for reauth`, () => {
      const nextState = getNextState(
        PATH_NAMES.AUTHORIZE,
        USER_JOURNEY_EVENTS.REAUTH,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.ENTER_EMAIL_SIGN_IN);
    });
    it(`should move from ${PATH_NAMES.AUTHORIZE} to ${PATH_NAMES.SIGN_IN_OR_CREATE}`, () => {
      const nextState = getNextState(
        PATH_NAMES.AUTHORIZE,
        USER_JOURNEY_EVENTS.NO_EXISTING_SESSION,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.SIGN_IN_OR_CREATE);
    });
  });
  describe("getNextState - login journey (2fa)", () => {
    it("should move from sign or create to enter email when user event is sign in", () => {
      const nextState = getNextState(
        PATH_NAMES.SIGN_IN_OR_CREATE,
        USER_JOURNEY_EVENTS.SIGN_IN,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.ENTER_EMAIL_SIGN_IN);
    });

    it("should move from enter email to enter password when user event is validate credentials", () => {
      const nextState = getNextState(
        PATH_NAMES.ENTER_EMAIL_SIGN_IN,
        USER_JOURNEY_EVENTS.VALIDATE_CREDENTIALS,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.ENTER_PASSWORD);
      expect(nextState.transitions.every((t) => t.meta?.reversible === true)).to
        .be.true;
    });

    it("should move from enter password to enter mfa code when user event is credentials validated", () => {
      const nextState = getNextState(
        PATH_NAMES.ENTER_PASSWORD,
        USER_JOURNEY_EVENTS.CREDENTIALS_VALIDATED,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.ENTER_MFA);
    });

    it("should move from mfa code verified state to auth code when user event is mfa code verified", () => {
      const nextState = getNextState(
        PATH_NAMES.ENTER_MFA,
        USER_JOURNEY_EVENTS.MFA_CODE_VERIFIED,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.AUTH_CODE);
    });
  });

  describe(`getNextState - ${PATH_NAMES.SIGN_IN_WITH_PASSKEY}`, () => {
    it(`should move from ${PATH_NAMES.ENTER_EMAIL_SIGN_IN} to ${PATH_NAMES.SIGN_IN_WITH_PASSKEY} when shouldPromptToSignInWithPasskey is true`, () => {
      const nextState = getNextState(
        PATH_NAMES.ENTER_EMAIL_SIGN_IN,
        USER_JOURNEY_EVENTS.VALIDATE_CREDENTIALS,
        { ...DEFAULT_CONTEXT, shouldPromptToSignInWithPasskey: true }
      );
      expect(nextState.value).to.equal(PATH_NAMES.SIGN_IN_WITH_PASSKEY);
    });

    it(`should move from ${PATH_NAMES.SIGN_IN_WITH_PASSKEY} to ${PATH_NAMES.CANNOT_SIGN_IN_PASSKEY} on ${USER_JOURNEY_EVENTS.PASSKEY_AUTHENTICATION_FAILED}`, () => {
      const nextState = getNextState(
        PATH_NAMES.SIGN_IN_WITH_PASSKEY,
        USER_JOURNEY_EVENTS.PASSKEY_AUTHENTICATION_FAILED,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.CANNOT_SIGN_IN_PASSKEY);
    });

    it(`should move from ${PATH_NAMES.SIGN_IN_WITH_PASSKEY} to ${PATH_NAMES.CANNOT_SIGN_IN_PASSKEY} on ${USER_JOURNEY_EVENTS.PASSKEY_VERIFICATION_FAILED}`, () => {
      const nextState = getNextState(
        PATH_NAMES.SIGN_IN_WITH_PASSKEY,
        USER_JOURNEY_EVENTS.PASSKEY_VERIFICATION_FAILED,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.CANNOT_SIGN_IN_PASSKEY);
    });

    it(`should move from ${PATH_NAMES.SIGN_IN_WITH_PASSKEY} to ${PATH_NAMES.AUTH_CODE} on ${USER_JOURNEY_EVENTS.PASSKEY_VERIFICATION_SUCCESSFUL}`, () => {
      const nextState = getNextState(
        PATH_NAMES.SIGN_IN_WITH_PASSKEY,
        USER_JOURNEY_EVENTS.PASSKEY_VERIFICATION_SUCCESSFUL,
        { ...DEFAULT_CONTEXT, isMfaRequired: false }
      );
      expect(nextState.value).to.equal(PATH_NAMES.AUTH_CODE);
    });
  });

  describe("getNextState - login journey (non 2fa)", () => {
    it("should move from sign or create to enter email when user event is sign in", () => {
      const nextState = getNextState(
        PATH_NAMES.SIGN_IN_OR_CREATE,
        USER_JOURNEY_EVENTS.SIGN_IN,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.ENTER_EMAIL_SIGN_IN);
    });

    it("should move from enter email to enter password when user event is validate credentials", () => {
      const nextState = getNextState(
        PATH_NAMES.ENTER_EMAIL_SIGN_IN,
        USER_JOURNEY_EVENTS.VALIDATE_CREDENTIALS,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.ENTER_PASSWORD);
    });

    it("should move from enter password to auth code when user doesn't require 2fa", () => {
      const nextState = getNextState(
        PATH_NAMES.ENTER_PASSWORD,
        USER_JOURNEY_EVENTS.CREDENTIALS_VALIDATED,
        { ...DEFAULT_CONTEXT, isMfaRequired: false }
      );
      expect(nextState.value).to.equal(PATH_NAMES.AUTH_CODE);
    });
  });
  describe("getNextState - register", () => {
    it("should move from sign or create to enter email when user event is create account", () => {
      const nextState = getNextState(
        PATH_NAMES.SIGN_IN_OR_CREATE,
        USER_JOURNEY_EVENTS.CREATE_NEW_ACCOUNT,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.ENTER_EMAIL_CREATE_ACCOUNT);
    });

    it("should move from enter email to check your email when email verification code sent event", () => {
      const nextState = getNextState(
        PATH_NAMES.ENTER_EMAIL_CREATE_ACCOUNT,
        USER_JOURNEY_EVENTS.SEND_EMAIL_CODE,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.CHECK_YOUR_EMAIL);
    });

    it("should move from check your email to create password when email verified code event", () => {
      const nextState = getNextState(
        PATH_NAMES.CHECK_YOUR_EMAIL,
        USER_JOURNEY_EVENTS.EMAIL_CODE_VERIFIED,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.CREATE_ACCOUNT_SET_PASSWORD);
    });

    it("should move from create password to get security codes when password created event", () => {
      const nextState = getNextState(
        PATH_NAMES.CREATE_ACCOUNT_SET_PASSWORD,
        USER_JOURNEY_EVENTS.PASSWORD_CREATED,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.GET_SECURITY_CODES);
    });

    it("should move from check your phone to account confirmation when phone number verified event", () => {
      const nextState = getNextState(
        PATH_NAMES.CHECK_YOUR_PHONE,
        USER_JOURNEY_EVENTS.PHONE_NUMBER_VERIFIED,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.CREATE_ACCOUNT_SUCCESSFUL);
    });

    it("should move from account created to auth code when user successfully has created an account", () => {
      const nextState = getNextState(
        PATH_NAMES.CREATE_ACCOUNT_SUCCESSFUL,
        USER_JOURNEY_EVENTS.ACCOUNT_CREATED,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.AUTH_CODE);
    });
  });

  describe("getNextState - password reset", () => {
    [
      {
        context: {
          isMfaRequired: true,
          isAccountPartCreated: true,
          mfaMethodType: MFA_METHOD_TYPE.SMS,
        },
        destination: PATH_NAMES.GET_SECURITY_CODES,
      },
      {
        context: {
          isMfaRequired: false,
          isLatestTermsAndConditionsAccepted: false,
        },
        destination: PATH_NAMES.UPDATED_TERMS_AND_CONDITIONS,
      },
      {
        context: { isMfaRequired: false, isAccountPartCreated: true },
        destination: PATH_NAMES.GET_SECURITY_CODES,
      },
      {
        context: {
          isMfaRequired: false,
          mfaMethodType: MFA_METHOD_TYPE.SMS,
        },
        destination: PATH_NAMES.AUTH_CODE,
      },
      {
        context: {
          isMfaRequired: false,
          mfaMethodType: MFA_METHOD_TYPE.AUTH_APP,
        },
        destination: PATH_NAMES.AUTH_CODE,
      },
    ].forEach((test) => {
      it(`should move from ${PATH_NAMES.RESET_PASSWORD} to ${test.destination}`, () => {
        const nextState = getNextState(
          PATH_NAMES.RESET_PASSWORD,
          USER_JOURNEY_EVENTS.PASSWORD_CREATED,
          { ...DEFAULT_CONTEXT, ...test.context }
        );
        expect(nextState.value).to.equal(test.destination);
      });
    });
  });

  it("should move from CREATE_PASSKEY to relevant next state dependent on journey type", () => {
    const userJourneyEvent = USER_JOURNEY_EVENTS.SKIP_CREATE_PASSKEY;
    const nextState = getNextState(
      PATH_NAMES.CREATE_PASSKEY,
      userJourneyEvent,
      DEFAULT_CONTEXT
    );

    expect(nextState.value).to.equal(PATH_NAMES.AUTH_CODE);
  });

  it("should move from CREATE_PASSKEY to relevant next state dependent on journey type when submit", () => {
    const userJourneyEvent = USER_JOURNEY_EVENTS.CREATE_PASSKEY_INIT;
    const nextState = getNextState(
      PATH_NAMES.CREATE_PASSKEY,
      userJourneyEvent,
      DEFAULT_CONTEXT
    );

    expect(nextState.value).to.equal(PATH_NAMES.CREATE_PASSKEY_CALLBACK);
  });

  describe("SIGN_IN_END intermediate state", () => {
    it("should redirect to CHANGE_SECURITY_CODES_SIGN_IN when needsForcedMFAReset is true", () => {
      const nextState = getNextState(
        PATH_NAMES.ENTER_PASSWORD,
        USER_JOURNEY_EVENTS.CREDENTIALS_VALIDATED,
        { ...DEFAULT_CONTEXT, isMfaRequired: false, needsForcedMFAReset: true }
      );
      expect(nextState.value).to.equal(
        PATH_NAMES.CHANGE_SECURITY_CODES_SIGN_IN
      );
    });

    it("should redirect to UPDATED_TERMS_AND_CONDITIONS when needsLatestTermsAndConditions is true", () => {
      const nextState = getNextState(
        PATH_NAMES.ENTER_PASSWORD,
        USER_JOURNEY_EVENTS.CREDENTIALS_VALIDATED,
        {
          ...DEFAULT_CONTEXT,
          isMfaRequired: false,
          needsForcedMFAReset: false,
          isLatestTermsAndConditionsAccepted: false,
        }
      );
      expect(nextState.value).to.equal(PATH_NAMES.UPDATED_TERMS_AND_CONDITIONS);
    });

    it("should redirect to CREATE_PASSKEY when shouldPromptToRegisterPasskey is true", () => {
      const nextState = getNextState(
        PATH_NAMES.ENTER_PASSWORD,
        USER_JOURNEY_EVENTS.CREDENTIALS_VALIDATED,
        {
          ...DEFAULT_CONTEXT,
          isMfaRequired: false,
          needsForcedMFAReset: false,
          isLatestTermsAndConditionsAccepted: true,
          shouldPromptToRegisterPasskey: () => true,
        }
      );
      expect(nextState.value).to.equal(PATH_NAMES.CREATE_PASSKEY);
    });

    it("should redirect to AUTH_CODE when no interruptions needed", () => {
      const nextState = getNextState(
        PATH_NAMES.ENTER_PASSWORD,
        USER_JOURNEY_EVENTS.CREDENTIALS_VALIDATED,
        {
          ...DEFAULT_CONTEXT,
          isMfaRequired: false,
          needsForcedMFAReset: false,
        }
      );
      expect(nextState.value).to.equal(PATH_NAMES.AUTH_CODE);
    });

    it("should prioritize needsForcedMFAReset over needsLatestTermsAndConditions or prompt for passkey", () => {
      const nextState = getNextState(
        PATH_NAMES.ENTER_PASSWORD,
        USER_JOURNEY_EVENTS.CREDENTIALS_VALIDATED,
        {
          ...DEFAULT_CONTEXT,
          isMfaRequired: false,
          needsForcedMFAReset: true,
          isLatestTermsAndConditionsAccepted: false,
          shouldPromptToRegisterPasskey: () => true,
        }
      );
      expect(nextState.value).to.equal(
        PATH_NAMES.CHANGE_SECURITY_CODES_SIGN_IN
      );
    });

    it("should prioritize should prompt for passkey over terms and conditions update", () => {
      const nextState = getNextState(
        PATH_NAMES.ENTER_PASSWORD,
        USER_JOURNEY_EVENTS.CREDENTIALS_VALIDATED,
        {
          ...DEFAULT_CONTEXT,
          isMfaRequired: false,
          needsForcedMFAReset: false,
          isLatestTermsAndConditionsAccepted: false,
          shouldPromptToRegisterPasskey: () => true,
        }
      );
      expect(nextState.value).to.equal(PATH_NAMES.CREATE_PASSKEY);
    });
  });

  describe(`getNextState - ${PATH_NAMES.CHANGE_SECURITY_CODES_SIGN_IN}`, () => {
    it(`should move from ${PATH_NAMES.CHANGE_SECURITY_CODES_SIGN_IN} to ${PATH_NAMES.GET_SECURITY_CODES}`, () => {
      const nextState = getNextState(
        PATH_NAMES.CHANGE_SECURITY_CODES_SIGN_IN,
        USER_JOURNEY_EVENTS.START_MFA_RESET,
        DEFAULT_CONTEXT
      );
      expect(nextState.value).to.equal(PATH_NAMES.GET_SECURITY_CODES);
    });
  });

  describe(`getNextState - ${PATH_NAMES.IPV_CALLBACK}`, () => {
    it(`should move to ${PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_NO_IDENTITY} on IPV_REVERIFICATION_NO_IDENTITY_AVAILABLE when self-serve account deletion should be offered`, () => {
      const nextState = getNextState(
        PATH_NAMES.IPV_CALLBACK,
        USER_JOURNEY_EVENTS.IPV_REVERIFICATION_NO_IDENTITY_AVAILABLE,
        { ...DEFAULT_CONTEXT, shouldOfferSelfServeAccountDeletion: true }
      );
      expect(nextState.value).to.equal(
        PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_NO_IDENTITY
      );
    });

    it(`should move to ${PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES} on IPV_REVERIFICATION_NO_IDENTITY_AVAILABLE when self-serve account deletion should not be offered`, () => {
      const nextState = getNextState(
        PATH_NAMES.IPV_CALLBACK,
        USER_JOURNEY_EVENTS.IPV_REVERIFICATION_NO_IDENTITY_AVAILABLE,
        { ...DEFAULT_CONTEXT, shouldOfferSelfServeAccountDeletion: false }
      );
      expect(nextState.value).to.equal(PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES);
    });

    it(`should move to ${PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES} on IPV_REVERIFICATION_INCOMPLETE even when self-serve account deletion should be offered`, () => {
      const nextState = getNextState(
        PATH_NAMES.IPV_CALLBACK,
        USER_JOURNEY_EVENTS.IPV_REVERIFICATION_INCOMPLETE,
        { ...DEFAULT_CONTEXT, shouldOfferSelfServeAccountDeletion: true }
      );
      expect(nextState.value).to.equal(PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES);
    });
  });

  describe(`getNextState - ${PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_NO_IDENTITY}`, () => {
    [
      {
        event: USER_JOURNEY_EVENTS.INITIATE_SELF_SERVE_ACCOUNT_DELETION,
        expectedPath: PATH_NAMES.SSAD_AUTHORIZE,
      },
      {
        event: USER_JOURNEY_EVENTS.VERIFY_MFA,
        expectedPath: PATH_NAMES.ENTER_MFA,
      },
      {
        event: USER_JOURNEY_EVENTS.VERIFY_AUTH_APP_CODE,
        expectedPath: PATH_NAMES.ENTER_AUTHENTICATOR_APP_CODE,
      },
    ].forEach(({ event, expectedPath }) => {
      it(`should move from ${PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_NO_IDENTITY} to ${expectedPath} on ${event}`, () => {
        const nextState = getNextState(
          PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_NO_IDENTITY,
          event,
          DEFAULT_CONTEXT
        );
        expect(nextState.value).to.equal(expectedPath);
      });
    });
  });

  describe(`getNextState - ${PATH_NAMES.SSAD_CALLBACK}`, () => {
    [
      {
        event: USER_JOURNEY_EVENTS.SELF_SERVE_ACCOUNT_DELETION_COMPLETED,
        expectedPath: PATH_NAMES.ACCOUNT_DELETED,
      },
      {
        event: USER_JOURNEY_EVENTS.VERIFY_MFA,
        expectedPath: PATH_NAMES.ENTER_MFA,
      },
      {
        event: USER_JOURNEY_EVENTS.VERIFY_AUTH_APP_CODE,
        expectedPath: PATH_NAMES.ENTER_AUTHENTICATOR_APP_CODE,
      },
      {
        event: USER_JOURNEY_EVENTS.PERMANENTLY_BLOCKED_INTERVENTION,
        expectedPath: PATH_NAMES.UNAVAILABLE_PERMANENT,
      },
      {
        event: USER_JOURNEY_EVENTS.TEMPORARILY_BLOCKED_INTERVENTION,
        expectedPath: PATH_NAMES.UNAVAILABLE_TEMPORARY,
      },
    ].forEach(({ event, expectedPath }) => {
      it(`should move from ${PATH_NAMES.SSAD_CALLBACK} to ${expectedPath} on ${event}`, () => {
        const nextState = getNextState(
          PATH_NAMES.SSAD_CALLBACK,
          event,
          DEFAULT_CONTEXT
        );
        expect(nextState.value).to.equal(expectedPath);
      });
    });
  });
});
