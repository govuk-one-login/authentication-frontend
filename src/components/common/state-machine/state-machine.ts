import type { State } from "xstate";
import { createMachine } from "xstate";
import { MFA_METHOD_TYPE, PATH_NAMES } from "../../../app.constants.js";

export const INTERMEDIATE_STATES = {
  PASSWORD_VERIFIED: "password-verified",
  SIGN_IN_END: "sign-in-end",
};

const USER_JOURNEY_EVENTS = {
  AUTHENTICATED: "AUTHENTICATED",
  CREDENTIALS_VALIDATED: "CREDENTIALS_VALIDATED",
  PHONE_NUMBER_VERIFIED: "PHONE_NUMBER_CODE_VERIFIED",
  MFA_CODE_VERIFIED: "MFA_CODE_VERIFIED",
  EMAIL_CODE_VERIFIED: "EMAIL_CODE_VERIFIED",
  CONSENT_ACCEPTED: "CONSENT_ACCEPTED",
  TERMS_AND_CONDITIONS_ACCEPTED: "TERMS_AND_CONDITIONS_ACCEPTED",
  START_MFA_RESET: "START_MFA_RESET",
  VERIFY_PHONE_NUMBER: "VERIFY_PHONE_NUMBER",
  VERIFY_EMAIL_CODE: "VERIFY_EMAIL_CODE",
  ACCOUNT_CREATED: "ACCOUNT_CREATED",
  START: "START",
  NO_EXISTING_SESSION: "NO_EXISTING_SESSION",
  REAUTH: "REAUTH",
  UPLIFT: "UPLIFT",
  SILENT_LOGIN: "SILENT_LOGIN",
  VERIFY_MFA: "VERIFY_MFA",
  PROVE_IDENTITY_CALLBACK: "PROVE_IDENTITY_CALLBACK",
  PROVE_IDENTITY_CALLBACK_STATUS: "PROVE_IDENTITY_CALLBACK_STATUS",
  IDENTITY_CHECKED: "IDENTITY_CHECKED",
  CREATE_ACCOUNT: "CREATE_ACCOUNT",
  ENTER_EMAIL: "ENTER_EMAIL",
  TERMS_AND_CONDITIONS_UPDATED: "TERMS_AND_CONDITIONS_UPDATED",
  VALIDATE_CREDENTIALS: "VALIDATE_CREDENTIALS",
  ACCOUNT_NOT_FOUND: "ACCOUNT_NOT_FOUND",
  ACCOUNT_FOUND_CREATE: "ACCOUNT_FOUND_CREATE",
  ACCOUNT_FOUND_WITH_PASSKEY_CREATE: "ACCOUNT_FOUND_WITH_PASSKEY_CREATE",
  ACCOUNT_FOUND: "ACCOUNT_FOUND",
  CREATE_OR_SIGN_IN: "CREATE_OR_SIGN_IN",
  SIGN_IN: "SIGN_IN",
  CREATE_NEW_ACCOUNT: "CREATE_NEW_ACCOUNT",
  SEND_EMAIL_CODE: "SEND_EMAIL_CODE",
  PASSWORD_CREATED: "PASSWORD_CREATED",
  REQUEST_PASSWORD_RESET: "REQUEST_PASSWORD_RESET",
  PASSWORD_RESET_REQUESTED: "PASSWORD_RESET_REQUESTED",
  PASSWORD_RESET_RESEND_CODE: "PASSWORD_RESET_RESEND_CODE",
  RESEND_SMS: "RESEND_SMS",
  RESET_PASSWORD_CODE_VERIFIED: "RESET_PASSWORD_CODE_VERIFIED",
  MFA_OPTION_AUTH_APP_SELECTED: "MFA_OPTION_AUTH_APP_SELECTED",
  MFA_OPTION_SMS_SELECTED: "MFA_OPTION_SMS_SELECTED",
  VERIFY_AUTH_APP_CODE: "VERIFY_AUTH_APP_CODE",
  AUTH_APP_CODE_VERIFIED: "AUTH_APP_CODE_VERIFIED",
  CHANGE_SECURITY_CODES_COMPLETED: "CHANGE_SECURITY_CODES_COMPLETED",
  TEMPORARILY_BLOCKED_INTERVENTION: "TEMP_SUSPENSION_INTERVENTION",
  PERMANENTLY_BLOCKED_INTERVENTION: "PERMANENTLY_BLOCKED_INTERVENTION",
  REPROVE_IDENTITY_INTERVENTION: "REPROVE_IDENTITY_INTERVENTION",
  PASSWORD_RESET_INTERVENTION: "PASSWORD_RESET_INTERVENTION",
  COMMON_PASSWORD_AND_AIS_STATUS: "COMMON_PASSWORD_AND_AIS_STATUS",
  IPV_REVERIFICATION_INIT: "IPV_REVERIFICATION_INIT",
  IPV_REVERIFICATION_COMPLETED: "IPV_REVERIFICATION_COMPLETED",
  IPV_REVERIFICATION_INCOMPLETE: "IPV_REVERIFICATION_INCOMPLETE",
  IPV_REVERIFICATION_NO_IDENTITY_AVAILABLE:
    "IPV_REVERIFICATION_NO_IDENTITY_AVAILABLE",
  IPV_REVERIFICATION_FAILED_OR_DID_NOT_MATCH:
    "IPV_REVERIFICATION_FAILED_OR_DID_NOT_MATCH",
  MFA_RESET_ATTEMPTED_VIA_APP: "MFA_RESET_ATTEMPTED_VIA_APP",
  SELECT_SMS_MFA_METHOD: "SELECT_SMS_MFA_METHOD",
  SELECT_AUTH_APP_MFA_METHOD: "SELECT_AUTH_APP_MFA_METHOD",
  CANNOT_USE_EMAIL_ADDRESS: "CANNOT_USE_EMAIL_ADDRESS",
  ENTER_EMAIL_ADDRESS_AFTER_EXPERIAN_CHECK:
    "ENTER_EMAIL_ADDRESS_AFTER_EXPERIAN_CHECK",
  INITIATE_SELF_SERVE_ACCOUNT_DELETION: "INITIATE_SELF_SERVE_ACCOUNT_DELETION",
  SELF_SERVE_ACCOUNT_DELETION_COMPLETED:
    "SELF_SERVE_ACCOUNT_DELETION_COMPLETED",
  MFA_INDEFINITELY_BLOCKED: "MFA_INDEFINITELY_BLOCKED",
  CREATE_PASSKEY_INIT: "CREATE_PASSKEY_INIT",
  SKIP_CREATE_PASSKEY: "SKIP_CREATE_PASSKEY",
  CREATE_PASSKEY_COMPLETED: "CREATE_PASSKEY_COMPLETED",
  AMC_RETURNED_CREATE_PASSKEY_SKIPPED: "CREATE_PASSKEY_SKIPPED",
  AMC_RETURNED_CREATE_PASSKEY_BACK: "CREATE_PASSKEY_BACK",
  AMC_RETURNED_ACCOUNT_INTERVENTIONS: "AMC_RETURNED_ACCOUNT_INTERVENTIONS",
  PASSKEY_CREATED: "PASSKEY_CREATED",
  PASSKEY_AUTHENTICATION_FAILED: "PASSKEY_AUTHENTICATION_FAILED",
  PASSKEY_VERIFICATION_SUCCESSFUL: "PASSKEY_VERIFICATION_SUCCESSFUL",
  PASSKEY_VERIFICATION_FAILED: "PASSKEY_VERIFICATION_FAILED",
  SIGN_IN_WITH_PASSKEY: "SIGN_IN_WITH_PASSKEY",
  SIGN_IN_WITHOUT_PASSKEY: "SIGN_IN_WITHOUT_PASSKEY",
  RESET_PASSWORD_INTERVENTION_EXISTS: "RESET_PASSWORD_INTERVENTION_EXISTS",
};

export interface AuthStateContext {
  isAccountPartCreated: boolean;
  isAccountRecoveryJourney: boolean;
  isIdentityRequired: boolean;
  isLatestTermsAndConditionsAccepted: boolean;
  isMfaRequired: boolean;
  isOnForcedPasswordResetJourney: boolean;
  isPasswordChangeRequired: boolean;
  isPasswordResetJourney: boolean;
  mfaMethodType: MFA_METHOD_TYPE | undefined;
  shouldPromptToRegisterPasskey: () => boolean;
  shouldPromptToSignInWithPasskey: boolean;
  needsForcedMFAReset: boolean;
  shouldOfferSelfServeAccountDeletion: boolean;
}

const authStateMachine = createMachine<AuthStateContext>(
  {
    id: "AUTH",
    initial: PATH_NAMES.AUTHORIZE,
    states: {
      [PATH_NAMES.AUTHORIZE]: {
        on: {
          [USER_JOURNEY_EVENTS.SILENT_LOGIN]: [PATH_NAMES.AUTH_CODE],
          [USER_JOURNEY_EVENTS.UPLIFT]: [
            {
              target: [PATH_NAMES.ENTER_AUTHENTICATOR_APP_CODE],
              cond: "hasAuthAppMfa",
            },
            { target: [PATH_NAMES.UPLIFT_JOURNEY] },
          ],
          [USER_JOURNEY_EVENTS.REAUTH]: [PATH_NAMES.ENTER_EMAIL_SIGN_IN],
          [USER_JOURNEY_EVENTS.NO_EXISTING_SESSION]: [
            PATH_NAMES.SIGN_IN_OR_CREATE,
          ],
        },
      },
      [PATH_NAMES.SIGN_IN_OR_CREATE]: {
        on: {
          [USER_JOURNEY_EVENTS.SIGN_IN]: [PATH_NAMES.ENTER_EMAIL_SIGN_IN],
          [USER_JOURNEY_EVENTS.CREATE_NEW_ACCOUNT]: [
            PATH_NAMES.ENTER_EMAIL_CREATE_ACCOUNT,
          ],
        },
        meta: {
          permittedJourneyRouteEvents: [USER_JOURNEY_EVENTS.CREATE_NEW_ACCOUNT],
        },
      },
      [PATH_NAMES.ENTER_EMAIL_SIGN_IN]: {
        on: {
          [USER_JOURNEY_EVENTS.VALIDATE_CREDENTIALS]: [
            {
              target: [PATH_NAMES.SIGN_IN_WITH_PASSKEY],
              cond: "shouldPromptToSignInWithPasskey",
              meta: { reversible: true },
            },
            { target: [PATH_NAMES.ENTER_PASSWORD], meta: { reversible: true } },
          ],
          [USER_JOURNEY_EVENTS.ACCOUNT_NOT_FOUND]: [
            PATH_NAMES.ACCOUNT_NOT_FOUND,
          ],
        },
        meta: {
          optionalPaths: [
            PATH_NAMES.SIGN_IN_OR_CREATE,
            PATH_NAMES.ACCOUNT_LOCKED,
          ],
        },
      },
      [PATH_NAMES.ACCOUNT_NOT_FOUND]: {
        on: {
          [USER_JOURNEY_EVENTS.SEND_EMAIL_CODE]: [PATH_NAMES.CHECK_YOUR_EMAIL],
        },
        meta: {
          optionalPaths: [
            PATH_NAMES.ENTER_EMAIL_SIGN_IN,
            PATH_NAMES.SIGN_IN_OR_CREATE,
            PATH_NAMES.SECURITY_CODE_INVALID_REQUEST,
            PATH_NAMES.SECURITY_CODE_INVALID,
            PATH_NAMES.SECURITY_CODE_REQUESTED_TOO_MANY_TIMES,
          ],
        },
      },
      [PATH_NAMES.ENTER_EMAIL_CREATE_ACCOUNT]: {
        on: {
          [USER_JOURNEY_EVENTS.ACCOUNT_FOUND_CREATE]: [
            PATH_NAMES.ENTER_PASSWORD_ACCOUNT_EXISTS,
          ],
          [USER_JOURNEY_EVENTS.ACCOUNT_FOUND_WITH_PASSKEY_CREATE]: [
            PATH_NAMES.ACCOUNT_EXISTS_WITH_PASSKEY,
          ],
          [USER_JOURNEY_EVENTS.SEND_EMAIL_CODE]: [PATH_NAMES.CHECK_YOUR_EMAIL],
        },
        meta: {
          optionalPaths: [PATH_NAMES.SIGN_IN_OR_CREATE],
        },
      },
      [PATH_NAMES.RESEND_EMAIL_CODE]: {
        on: {
          [USER_JOURNEY_EVENTS.SEND_EMAIL_CODE]: [
            {
              target: [PATH_NAMES.CHECK_YOUR_EMAIL],
            },
          ],
        },
      },
      [PATH_NAMES.ENTER_PASSWORD_ACCOUNT_EXISTS]: {
        on: {
          [USER_JOURNEY_EVENTS.COMMON_PASSWORD_AND_AIS_STATUS]: [
            PATH_NAMES.RESET_PASSWORD_CHECK_EMAIL,
          ],
          [USER_JOURNEY_EVENTS.CREDENTIALS_VALIDATED]: [
            INTERMEDIATE_STATES.PASSWORD_VERIFIED,
          ],
        },
        meta: {
          optionalPaths: [
            PATH_NAMES.ENTER_EMAIL_CREATE_ACCOUNT,
            PATH_NAMES.ACCOUNT_LOCKED,
            PATH_NAMES.SIGN_IN_OR_CREATE,
            PATH_NAMES.RESET_PASSWORD_REQUEST,
            PATH_NAMES.SIGN_IN_RETRY_BLOCKED,
          ],
        },
      },
      [PATH_NAMES.ACCOUNT_EXISTS_WITH_PASSKEY]: {
        on: {
          [USER_JOURNEY_EVENTS.SIGN_IN_WITH_PASSKEY]: [
            {
              target: PATH_NAMES.SIGN_IN_WITH_PASSKEY,
              meta: { reversible: true },
            },
          ],
        },
        meta: {
          optionalPaths: [
            PATH_NAMES.ENTER_EMAIL_CREATE_ACCOUNT,
            PATH_NAMES.SIGN_IN_OR_CREATE,
          ],
        },
      },
      [PATH_NAMES.CHECK_YOUR_EMAIL]: {
        on: {
          [USER_JOURNEY_EVENTS.EMAIL_CODE_VERIFIED]: [
            PATH_NAMES.CREATE_ACCOUNT_SET_PASSWORD,
          ],
          [USER_JOURNEY_EVENTS.CANNOT_USE_EMAIL_ADDRESS]: [
            PATH_NAMES.CANNOT_USE_EMAIL_ADDRESS,
          ],
        },
        meta: {
          optionalPaths: [
            PATH_NAMES.ENTER_EMAIL_CREATE_ACCOUNT,
            PATH_NAMES.RESEND_EMAIL_CODE,
            PATH_NAMES.SECURITY_CODE_INVALID_REQUEST,
            PATH_NAMES.SECURITY_CODE_INVALID,
            PATH_NAMES.SECURITY_CODE_REQUESTED_TOO_MANY_TIMES,
            PATH_NAMES.SIGN_IN_OR_CREATE,
          ],
        },
      },
      [PATH_NAMES.CANNOT_USE_EMAIL_ADDRESS]: {
        meta: {
          optionalPaths: [PATH_NAMES.CANNOT_USE_EMAIL_ADDRESS_CONTINUE],
        },
      },
      [PATH_NAMES.CANNOT_USE_EMAIL_ADDRESS_CONTINUE]: {
        on: {
          [USER_JOURNEY_EVENTS.ENTER_EMAIL]: [
            PATH_NAMES.ENTER_EMAIL_CREATE_ACCOUNT,
          ],
        },
      },
      [PATH_NAMES.CANNOT_USE_SECURITY_CODE]: {
        meta: {
          optionalPaths: [PATH_NAMES.MFA_RESET_WITH_IPV],
        },
      },
      [PATH_NAMES.CREATE_ACCOUNT_SET_PASSWORD]: {
        on: {
          [USER_JOURNEY_EVENTS.PASSWORD_CREATED]: [
            {
              target: [PATH_NAMES.GET_SECURITY_CODES],
            },
          ],
        },
      },
      [PATH_NAMES.GET_SECURITY_CODES]: {
        on: {
          [USER_JOURNEY_EVENTS.MFA_OPTION_SMS_SELECTED]: [
            PATH_NAMES.CREATE_ACCOUNT_ENTER_PHONE_NUMBER,
          ],
          [USER_JOURNEY_EVENTS.MFA_OPTION_AUTH_APP_SELECTED]: [
            PATH_NAMES.CREATE_ACCOUNT_SETUP_AUTHENTICATOR_APP,
          ],
        },
      },
      [PATH_NAMES.CREATE_ACCOUNT_SETUP_AUTHENTICATOR_APP]: {
        on: {
          [USER_JOURNEY_EVENTS.MFA_CODE_VERIFIED]: [
            {
              target: [PATH_NAMES.CHANGE_SECURITY_CODES_CONFIRMATION],
              cond: "isAccountRecoveryJourney",
            },
            {
              target: [PATH_NAMES.AUTH_CODE],
              cond: "isIdentityRequired",
            },
            { target: [PATH_NAMES.CREATE_ACCOUNT_SUCCESSFUL] },
          ],
        },
        meta: {
          optionalPaths: [PATH_NAMES.GET_SECURITY_CODES],
        },
      },
      [PATH_NAMES.CREATE_ACCOUNT_ENTER_PHONE_NUMBER]: {
        on: {
          [USER_JOURNEY_EVENTS.VERIFY_PHONE_NUMBER]: [
            PATH_NAMES.CHECK_YOUR_PHONE,
          ],
        },
        meta: {
          optionalPaths: [
            PATH_NAMES.SECURITY_CODE_INVALID_REQUEST,
            PATH_NAMES.SECURITY_CODE_INVALID,
            PATH_NAMES.SECURITY_CODE_REQUESTED_TOO_MANY_TIMES,
            PATH_NAMES.GET_SECURITY_CODES,
          ],
        },
      },
      [PATH_NAMES.CHECK_YOUR_PHONE]: {
        on: {
          [USER_JOURNEY_EVENTS.PHONE_NUMBER_VERIFIED]: [
            {
              target: [PATH_NAMES.CHANGE_SECURITY_CODES_CONFIRMATION],
              cond: "isAccountRecoveryJourney",
            },
            {
              target: [PATH_NAMES.AUTH_CODE],
              cond: "isIdentityRequired",
            },
            { target: [PATH_NAMES.CREATE_ACCOUNT_SUCCESSFUL] },
          ],
        },
        meta: {
          optionalPaths: [
            PATH_NAMES.SECURITY_CODE_INVALID_REQUEST,
            PATH_NAMES.SECURITY_CODE_INVALID,
            PATH_NAMES.SECURITY_CODE_REQUESTED_TOO_MANY_TIMES,
            PATH_NAMES.CREATE_ACCOUNT_ENTER_PHONE_NUMBER,
            PATH_NAMES.RESEND_MFA_CODE_ACCOUNT_CREATION,
            PATH_NAMES.GET_SECURITY_CODES,
          ],
        },
      },
      [PATH_NAMES.CREATE_ACCOUNT_SUCCESSFUL]: {
        on: {
          [USER_JOURNEY_EVENTS.ACCOUNT_CREATED]: [
            { target: [PATH_NAMES.AUTH_CODE] },
          ],
        },
      },
      [PATH_NAMES.SIGN_IN_WITH_PASSKEY]: {
        on: {
          [USER_JOURNEY_EVENTS.PASSKEY_AUTHENTICATION_FAILED]: [
            {
              target: [PATH_NAMES.CANNOT_SIGN_IN_PASSKEY],
            },
          ],
          [USER_JOURNEY_EVENTS.PASSKEY_VERIFICATION_FAILED]: [
            {
              target: [PATH_NAMES.CANNOT_SIGN_IN_PASSKEY],
            },
          ],
          [USER_JOURNEY_EVENTS.PASSKEY_VERIFICATION_SUCCESSFUL]: [
            {
              target: [INTERMEDIATE_STATES.SIGN_IN_END],
            },
          ],
          [USER_JOURNEY_EVENTS.SIGN_IN_WITHOUT_PASSKEY]: [
            {
              target: [PATH_NAMES.ENTER_PASSWORD],
              meta: { reversible: true },
            },
          ],
        },
        meta: {
          permittedJourneyRouteEvents: [
            USER_JOURNEY_EVENTS.SIGN_IN_WITHOUT_PASSKEY,
          ],
        },
      },
      [PATH_NAMES.CANNOT_SIGN_IN_PASSKEY]: {
        on: {
          [USER_JOURNEY_EVENTS.PASSKEY_VERIFICATION_SUCCESSFUL]: [
            {
              target: [INTERMEDIATE_STATES.SIGN_IN_END],
            },
          ],
          [USER_JOURNEY_EVENTS.SIGN_IN_WITHOUT_PASSKEY]: [
            {
              target: [PATH_NAMES.ENTER_PASSWORD],
              meta: { reversible: true },
            },
          ],
        },
      },
      [PATH_NAMES.ENTER_PASSWORD]: {
        on: {
          [USER_JOURNEY_EVENTS.COMMON_PASSWORD_AND_AIS_STATUS]: [
            PATH_NAMES.RESET_PASSWORD_CHECK_EMAIL,
          ],
          [USER_JOURNEY_EVENTS.CREDENTIALS_VALIDATED]: [
            INTERMEDIATE_STATES.PASSWORD_VERIFIED,
          ],
          [USER_JOURNEY_EVENTS.MFA_INDEFINITELY_BLOCKED]: [
            PATH_NAMES.CANNOT_USE_SECURITY_CODE,
          ],
        },
        meta: {
          optionalPaths: [
            PATH_NAMES.ENTER_EMAIL_SIGN_IN,
            PATH_NAMES.ACCOUNT_LOCKED,
            PATH_NAMES.SIGN_IN_OR_CREATE,
            PATH_NAMES.RESET_PASSWORD_REQUEST,
            PATH_NAMES.SIGN_IN_RETRY_BLOCKED,
          ],
        },
      },
      [INTERMEDIATE_STATES.PASSWORD_VERIFIED]: {
        always: [
          {
            target: [PATH_NAMES.RESET_PASSWORD_2FA_SMS],
            cond: "is2FASMSPasswordChangeRequired",
          },
          {
            target: [PATH_NAMES.RESET_PASSWORD_2FA_AUTH_APP],
            cond: "is2FAAuthAppPasswordChangeRequired",
          },
          {
            target: [PATH_NAMES.RESET_PASSWORD],
            cond: "isPasswordChangeRequired",
          },
          {
            target: [PATH_NAMES.GET_SECURITY_CODES],
            cond: "isAccountPartCreated",
          },
          {
            target: [PATH_NAMES.ENTER_AUTHENTICATOR_APP_CODE],
            cond: "requiresMFAAuthAppCode",
          },
          { target: [PATH_NAMES.ENTER_MFA], cond: "isMfaRequired" },
          { target: [INTERMEDIATE_STATES.SIGN_IN_END] },
        ],
      },
      [PATH_NAMES.ENTER_MFA]: {
        on: {
          [USER_JOURNEY_EVENTS.MFA_CODE_VERIFIED]: [
            { target: [INTERMEDIATE_STATES.SIGN_IN_END] },
          ],
        },
        meta: {
          optionalPaths: [
            PATH_NAMES.RESEND_MFA_CODE,
            PATH_NAMES.SECURITY_CODE_INVALID_REQUEST,
            PATH_NAMES.SECURITY_CODE_INVALID,
            PATH_NAMES.SECURITY_CODE_REQUESTED_TOO_MANY_TIMES,
            PATH_NAMES.MFA_RESET_WITH_IPV,
            PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES,
            PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_IDENTITY_FAIL,
            PATH_NAMES.HOW_DO_YOU_WANT_SECURITY_CODES,
          ],
        },
      },
      [PATH_NAMES.RESEND_MFA_CODE]: {
        on: {
          [USER_JOURNEY_EVENTS.VERIFY_MFA]: [PATH_NAMES.ENTER_MFA],
          [USER_JOURNEY_EVENTS.MFA_INDEFINITELY_BLOCKED]: [
            PATH_NAMES.CANNOT_USE_SECURITY_CODE,
          ],
        },
      },
      [PATH_NAMES.ENTER_AUTHENTICATOR_APP_CODE]: {
        on: {
          [USER_JOURNEY_EVENTS.AUTH_APP_CODE_VERIFIED]: [
            { target: [INTERMEDIATE_STATES.SIGN_IN_END] },
          ],
        },
        meta: {
          optionalPaths: [
            PATH_NAMES.SECURITY_CODE_INVALID,
            PATH_NAMES.CHECK_YOUR_EMAIL,
            PATH_NAMES.MFA_RESET_WITH_IPV,
            PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES,
            PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_IDENTITY_FAIL,
            PATH_NAMES.HOW_DO_YOU_WANT_SECURITY_CODES,
          ],
        },
      },
      [PATH_NAMES.UPLIFT_JOURNEY]: {
        on: {
          [USER_JOURNEY_EVENTS.VERIFY_MFA]: [PATH_NAMES.ENTER_MFA],
          [USER_JOURNEY_EVENTS.MFA_INDEFINITELY_BLOCKED]: [
            PATH_NAMES.CANNOT_USE_SECURITY_CODE,
          ],
        },
      },
      [PATH_NAMES.UPDATED_TERMS_AND_CONDITIONS]: {
        on: {
          [USER_JOURNEY_EVENTS.TERMS_AND_CONDITIONS_ACCEPTED]: [
            { target: [PATH_NAMES.AUTH_CODE] },
          ],
        },
      },
      [PATH_NAMES.CHANGE_SECURITY_CODES_SIGN_IN]: {
        on: {
          [USER_JOURNEY_EVENTS.START_MFA_RESET]: [
            {
              target: [PATH_NAMES.GET_SECURITY_CODES],
            },
          ],
        },
      },
      [PATH_NAMES.RESET_PASSWORD_REQUEST]: {
        on: {
          [USER_JOURNEY_EVENTS.PASSWORD_RESET_REQUESTED]: [
            PATH_NAMES.RESET_PASSWORD_CHECK_EMAIL,
          ],
        },
      },
      [PATH_NAMES.RESET_PASSWORD_CHECK_EMAIL]: {
        on: {
          [USER_JOURNEY_EVENTS.RESET_PASSWORD_CODE_VERIFIED]: [
            {
              target: [PATH_NAMES.RESET_PASSWORD_2FA_SMS],
              cond: "requiresResetPasswordMFASmsCode",
            },
            {
              target: [PATH_NAMES.RESET_PASSWORD_2FA_AUTH_APP],
              cond: "requiresResetPasswordMFAAuthAppCode",
            },
            {
              target: [PATH_NAMES.RESET_PASSWORD],
            },
          ],
          [USER_JOURNEY_EVENTS.MFA_INDEFINITELY_BLOCKED]: [
            PATH_NAMES.CANNOT_USE_SECURITY_CODE,
          ],
        },
        meta: {
          optionalPaths: [
            PATH_NAMES.ENTER_PASSWORD,
            PATH_NAMES.RESET_PASSWORD_RESEND_CODE,
          ],
        },
      },
      [PATH_NAMES.RESET_PASSWORD_2FA_AUTH_APP]: {
        on: {
          [USER_JOURNEY_EVENTS.MFA_CODE_VERIFIED]: [PATH_NAMES.RESET_PASSWORD],
        },
        meta: {
          optionalPaths: [PATH_NAMES.HOW_DO_YOU_WANT_SECURITY_CODES],
        },
      },
      [PATH_NAMES.RESET_PASSWORD_2FA_SMS]: {
        on: {
          [USER_JOURNEY_EVENTS.PERMANENTLY_BLOCKED_INTERVENTION]: [
            PATH_NAMES.UNAVAILABLE_PERMANENT,
          ],
          [USER_JOURNEY_EVENTS.TEMPORARILY_BLOCKED_INTERVENTION]: [
            PATH_NAMES.UNAVAILABLE_TEMPORARY,
          ],
          [USER_JOURNEY_EVENTS.MFA_CODE_VERIFIED]: [PATH_NAMES.RESET_PASSWORD],
          [USER_JOURNEY_EVENTS.RESEND_SMS]: [
            {
              target: [PATH_NAMES.RESET_PASSWORD_RESEND_CODE_2FA_SMS],
              meta: { reversible: true },
            },
          ],
        },
        meta: {
          optionalPaths: [PATH_NAMES.HOW_DO_YOU_WANT_SECURITY_CODES],
          permittedJourneyRouteEvents: [USER_JOURNEY_EVENTS.RESEND_SMS],
        },
      },
      [PATH_NAMES.RESET_PASSWORD_RESEND_CODE]: {
        on: {
          [USER_JOURNEY_EVENTS.PASSWORD_RESET_REQUESTED]: [
            PATH_NAMES.RESET_PASSWORD_CHECK_EMAIL,
          ],
        },
      },
      [PATH_NAMES.RESET_PASSWORD_RESEND_CODE_2FA_SMS]: {
        on: {
          [USER_JOURNEY_EVENTS.VERIFY_MFA]: {
            target: PATH_NAMES.RESET_PASSWORD_2FA_SMS,
            meta: { clearGoBackHistory: true },
          },
          [USER_JOURNEY_EVENTS.MFA_INDEFINITELY_BLOCKED]: [
            PATH_NAMES.CANNOT_USE_SECURITY_CODE,
          ],
        },
      },
      [PATH_NAMES.RESET_PASSWORD]: {
        on: {
          [USER_JOURNEY_EVENTS.PERMANENTLY_BLOCKED_INTERVENTION]: [
            PATH_NAMES.UNAVAILABLE_PERMANENT,
          ],
          [USER_JOURNEY_EVENTS.TEMPORARILY_BLOCKED_INTERVENTION]: [
            PATH_NAMES.UNAVAILABLE_TEMPORARY,
          ],
          [USER_JOURNEY_EVENTS.PASSWORD_CREATED]: [
            {
              target: [PATH_NAMES.GET_SECURITY_CODES],
              cond: "isAccountPartCreated",
            },
            { target: [INTERMEDIATE_STATES.SIGN_IN_END] },
          ],
        },
        meta: {
          optionalPaths: [PATH_NAMES.ACCOUNT_LOCKED],
        },
      },
      [PATH_NAMES.PROVE_IDENTITY_CALLBACK]: {
        type: "final",
        meta: {
          optionalPaths: [
            PATH_NAMES.AUTH_CODE,
            PATH_NAMES.PROVE_IDENTITY_CALLBACK_STATUS,
          ],
        },
      },
      [PATH_NAMES.SSAD_CALLBACK]: {
        on: {
          [USER_JOURNEY_EVENTS.SELF_SERVE_ACCOUNT_DELETION_COMPLETED]: [
            PATH_NAMES.ACCOUNT_DELETED,
          ],
          [USER_JOURNEY_EVENTS.VERIFY_MFA]: [PATH_NAMES.ENTER_MFA],
          [USER_JOURNEY_EVENTS.VERIFY_AUTH_APP_CODE]: [
            PATH_NAMES.ENTER_AUTHENTICATOR_APP_CODE,
          ],
          [USER_JOURNEY_EVENTS.PERMANENTLY_BLOCKED_INTERVENTION]: [
            PATH_NAMES.UNAVAILABLE_PERMANENT,
          ],
          [USER_JOURNEY_EVENTS.TEMPORARILY_BLOCKED_INTERVENTION]: [
            PATH_NAMES.UNAVAILABLE_TEMPORARY,
          ],
        },
      },
      [PATH_NAMES.ACCOUNT_DELETED]: {
        type: "final",
      },
      [PATH_NAMES.CREATE_PASSKEY]: {
        on: {
          [USER_JOURNEY_EVENTS.SKIP_CREATE_PASSKEY]: [
            INTERMEDIATE_STATES.SIGN_IN_END,
          ],
          [USER_JOURNEY_EVENTS.CREATE_PASSKEY_INIT]: [
            {
              target: [PATH_NAMES.CREATE_PASSKEY_CALLBACK],
              meta: { reversible: true },
            },
          ],
          [USER_JOURNEY_EVENTS.PERMANENTLY_BLOCKED_INTERVENTION]: [
            INTERMEDIATE_STATES.SIGN_IN_END,
          ],
          [USER_JOURNEY_EVENTS.TEMPORARILY_BLOCKED_INTERVENTION]: [
            INTERMEDIATE_STATES.SIGN_IN_END,
          ],
          [USER_JOURNEY_EVENTS.PASSWORD_RESET_INTERVENTION]: [
            INTERMEDIATE_STATES.SIGN_IN_END,
          ],
          [USER_JOURNEY_EVENTS.REPROVE_IDENTITY_INTERVENTION]: [
            INTERMEDIATE_STATES.SIGN_IN_END,
          ],
        },
      },
      [PATH_NAMES.CREATE_PASSKEY_CALLBACK]: {
        on: {
          [USER_JOURNEY_EVENTS.CREATE_PASSKEY_COMPLETED]: [
            PATH_NAMES.PASSKEY_CREATED,
          ],
          [USER_JOURNEY_EVENTS.AMC_RETURNED_CREATE_PASSKEY_SKIPPED]: [
            INTERMEDIATE_STATES.SIGN_IN_END,
          ],
          [USER_JOURNEY_EVENTS.AMC_RETURNED_CREATE_PASSKEY_BACK]: {
            target: PATH_NAMES.CREATE_PASSKEY,
            meta: { clearGoBackHistory: true },
          },
          [USER_JOURNEY_EVENTS.AMC_RETURNED_ACCOUNT_INTERVENTIONS]: [
            INTERMEDIATE_STATES.SIGN_IN_END,
          ],
        },
      },
      [PATH_NAMES.PASSKEY_CREATED]: {
        on: {
          [USER_JOURNEY_EVENTS.PASSKEY_CREATED]: [
            INTERMEDIATE_STATES.SIGN_IN_END,
          ],
        },
      },
      [INTERMEDIATE_STATES.SIGN_IN_END]: {
        always: [
          {
            target: [PATH_NAMES.CHANGE_SECURITY_CODES_SIGN_IN],
            cond: "needsForcedMFAReset",
          },
          {
            target: [PATH_NAMES.CREATE_PASSKEY],
            cond: "shouldPromptToRegisterPasskey",
          },
          {
            target: [PATH_NAMES.UPDATED_TERMS_AND_CONDITIONS],
            cond: "needsLatestTermsAndConditions",
          },
          { target: [PATH_NAMES.AUTH_CODE] },
        ],
      },
      [PATH_NAMES.AUTH_CODE]: {
        on: {
          [USER_JOURNEY_EVENTS.PASSWORD_RESET_INTERVENTION]: [
            PATH_NAMES.PASSWORD_RESET_REQUIRED,
          ],
          [USER_JOURNEY_EVENTS.PERMANENTLY_BLOCKED_INTERVENTION]: [
            PATH_NAMES.UNAVAILABLE_PERMANENT,
          ],
          [USER_JOURNEY_EVENTS.TEMPORARILY_BLOCKED_INTERVENTION]: [
            PATH_NAMES.UNAVAILABLE_TEMPORARY,
          ],
        },
        meta: {
          optionalPaths: [PATH_NAMES.PROVE_IDENTITY_CALLBACK],
        },
      },
      [PATH_NAMES.CHANGE_SECURITY_CODES_CONFIRMATION]: {
        on: {
          [USER_JOURNEY_EVENTS.CHANGE_SECURITY_CODES_COMPLETED]: [
            { target: [PATH_NAMES.AUTH_CODE] },
          ],
        },
      },
      [PATH_NAMES.PASSWORD_RESET_REQUIRED]: {
        meta: {
          optionalPaths: [PATH_NAMES.RESET_PASSWORD_CHECK_EMAIL],
        },
      },
      [PATH_NAMES.UNAVAILABLE_PERMANENT]: {
        type: "final",
      },
      [PATH_NAMES.UNAVAILABLE_TEMPORARY]: {
        type: "final",
      },
      [PATH_NAMES.MFA_RESET_WITH_IPV]: {
        on: {
          [USER_JOURNEY_EVENTS.IPV_REVERIFICATION_INIT]: [
            { target: [PATH_NAMES.IPV_CALLBACK] },
          ],
          [USER_JOURNEY_EVENTS.MFA_RESET_ATTEMPTED_VIA_APP]: [
            { target: [PATH_NAMES.OPEN_IN_WEB_BROWSER] },
          ],
        },
      },
      [PATH_NAMES.OPEN_IN_WEB_BROWSER]: {
        type: "final",
        meta: {
          optionalPaths: [
            PATH_NAMES.ENTER_MFA,
            PATH_NAMES.ENTER_AUTHENTICATOR_APP_CODE,
          ],
        },
      },
      [PATH_NAMES.IPV_CALLBACK]: {
        on: {
          [USER_JOURNEY_EVENTS.IPV_REVERIFICATION_COMPLETED]: [
            {
              target: [PATH_NAMES.GET_SECURITY_CODES],
            },
          ],
          [USER_JOURNEY_EVENTS.IPV_REVERIFICATION_INCOMPLETE]: [
            {
              target: [PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES],
            },
          ],
          [USER_JOURNEY_EVENTS.IPV_REVERIFICATION_NO_IDENTITY_AVAILABLE]: [
            {
              target: [PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_NO_IDENTITY],
              cond: "shouldOfferSelfServeAccountDeletion",
            },
            {
              target: [PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES],
            },
          ],
          [USER_JOURNEY_EVENTS.IPV_REVERIFICATION_FAILED_OR_DID_NOT_MATCH]: [
            {
              target: [PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_IDENTITY_FAIL],
            },
          ],
          [USER_JOURNEY_EVENTS.RESET_PASSWORD_INTERVENTION_EXISTS]: [
            {
              target: [
                PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_NO_IDENTITY_DELETE,
              ],
            },
          ],
        },
        meta: {
          optionalPaths: [
            PATH_NAMES.MFA_RESET_WITH_IPV,
            PATH_NAMES.ENTER_MFA,
            PATH_NAMES.ENTER_AUTHENTICATOR_APP_CODE,
          ],
        },
      },
      [PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES]: {
        on: {
          [USER_JOURNEY_EVENTS.VERIFY_MFA]: [PATH_NAMES.ENTER_MFA],
          [USER_JOURNEY_EVENTS.VERIFY_AUTH_APP_CODE]: [
            PATH_NAMES.ENTER_AUTHENTICATOR_APP_CODE,
          ],
        },
      },
      [PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_IDENTITY_FAIL]: {
        on: {
          [USER_JOURNEY_EVENTS.VERIFY_MFA]: [PATH_NAMES.ENTER_MFA],
          [USER_JOURNEY_EVENTS.VERIFY_AUTH_APP_CODE]: [
            PATH_NAMES.ENTER_AUTHENTICATOR_APP_CODE,
          ],
        },
      },
      [PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_NO_IDENTITY_DELETE]: {
        on: {
          [USER_JOURNEY_EVENTS.VERIFY_MFA]: [PATH_NAMES.ENTER_MFA],
          [USER_JOURNEY_EVENTS.VERIFY_AUTH_APP_CODE]: [
            PATH_NAMES.ENTER_AUTHENTICATOR_APP_CODE,
          ],
        },
      },
      [PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_NO_IDENTITY]: {
        on: {
          [USER_JOURNEY_EVENTS.VERIFY_MFA]: [PATH_NAMES.ENTER_MFA],
          [USER_JOURNEY_EVENTS.VERIFY_AUTH_APP_CODE]: [
            PATH_NAMES.ENTER_AUTHENTICATOR_APP_CODE,
          ],
          [USER_JOURNEY_EVENTS.INITIATE_SELF_SERVE_ACCOUNT_DELETION]: [
            PATH_NAMES.SSAD_AUTHORIZE,
          ],
        },
      },
      [PATH_NAMES.SSAD_AUTHORIZE]: {
        type: "final",
        meta: {
          optionalPaths: [PATH_NAMES.SSAD_CALLBACK],
        },
      },
      [PATH_NAMES.HOW_DO_YOU_WANT_SECURITY_CODES]: {
        on: {
          [USER_JOURNEY_EVENTS.SELECT_AUTH_APP_MFA_METHOD]: [
            {
              target: [PATH_NAMES.RESET_PASSWORD_2FA_AUTH_APP],
              cond: "isPasswordResetJourney",
            },
            PATH_NAMES.ENTER_AUTHENTICATOR_APP_CODE,
          ],
          [USER_JOURNEY_EVENTS.SELECT_SMS_MFA_METHOD]: [
            {
              target: [PATH_NAMES.RESET_PASSWORD_2FA_SMS],
              cond: "isPasswordResetJourney",
            },
            PATH_NAMES.ENTER_MFA,
          ],
          [USER_JOURNEY_EVENTS.MFA_INDEFINITELY_BLOCKED]: [
            PATH_NAMES.CANNOT_USE_SECURITY_CODE,
          ],
        },
      },
    },
  },
  {
    guards: {
      needsForcedMFAReset: (context) => context.needsForcedMFAReset,
      needsLatestTermsAndConditions: (context) =>
        !context.isLatestTermsAndConditionsAccepted,
      isMfaRequired: (context) => context.isMfaRequired,
      isAccountPartCreated: (context) => context.isAccountPartCreated,
      isIdentityRequired: (context) => context.isIdentityRequired,
      hasAuthAppMfa: (context) =>
        context.mfaMethodType === MFA_METHOD_TYPE.AUTH_APP,
      requiresMFAAuthAppCode: (context) =>
        context.mfaMethodType === MFA_METHOD_TYPE.AUTH_APP &&
        context.isMfaRequired,
      requiresResetPasswordMFAAuthAppCode: (context) =>
        context.mfaMethodType === MFA_METHOD_TYPE.AUTH_APP &&
        !context.isOnForcedPasswordResetJourney,
      requiresResetPasswordMFASmsCode: (context) =>
        context.mfaMethodType === MFA_METHOD_TYPE.SMS &&
        !context.isOnForcedPasswordResetJourney,
      isPasswordChangeRequired: (context) => context.isPasswordChangeRequired,
      is2FASMSPasswordChangeRequired: (context) =>
        context.isPasswordChangeRequired &&
        context.mfaMethodType === MFA_METHOD_TYPE.SMS &&
        context.isMfaRequired,
      is2FAAuthAppPasswordChangeRequired: (context) =>
        context.isPasswordChangeRequired &&
        context.mfaMethodType === MFA_METHOD_TYPE.AUTH_APP &&
        context.isMfaRequired,
      isAccountRecoveryJourney: (context) => context.isAccountRecoveryJourney,
      isPasswordResetJourney: (context) => context.isPasswordResetJourney,
      shouldPromptToRegisterPasskey: (context) =>
        context.shouldPromptToRegisterPasskey(),
      shouldPromptToSignInWithPasskey: (context) =>
        context.shouldPromptToSignInWithPasskey,
      shouldOfferSelfServeAccountDeletion: (context) =>
        context.shouldOfferSelfServeAccountDeletion,
    },
  }
);

// Extend the state interface to be more precise
export interface AuthState extends State<AuthStateContext> {
  value: string;
  meta: {
    [id: string]: {
      optionalPaths?: string[];
    };
  };
}

const getNextState = (
  stateId: string,
  event: string,
  ctx?: AuthStateContext
): AuthState => authStateMachine.transition(stateId, event, ctx) as AuthState;

export type AuthStateMachine = typeof authStateMachine;

export { getNextState, USER_JOURNEY_EVENTS, authStateMachine };
