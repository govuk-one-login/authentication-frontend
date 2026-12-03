import type { Application } from "express";
import express from "express";
import cookieParser from "cookie-parser";
import type serveStatic from "serve-static";
import { getRequestContext, logger, loggerMiddleware } from "./utils/logger.js";
import { sanitizeRequestMiddleware } from "./middleware/sanitize-request-middleware.js";
import * as i18nextMiddleware from "i18next-http-middleware";
import * as path from "path";
import { configureNunjucks } from "./config/nunchucks.js";
import { i18nextConfigurationOptions } from "./config/i18next.js";
import { helmetConfiguration } from "./config/helmet.js";
import helmet from "helmet";

import { setHtmlLangMiddleware } from "./middleware/html-lang-middleware.js";
import i18next from "i18next";
import Backend from "i18next-fs-backend";

import {
  getAppEnv,
  getLanguageToggleEnabled,
  getNodeEnv,
  getSessionExpiry,
  getSessionSecret,
  getVitalSignsIntervalSeconds,
  supportAccountInterventions,
  supportAuthorizeController,
  supportPasskeyRegistration,
  supportPasskeyUsage,
  supportSelfServeAccountDeletion,
} from "./config.js";
import { logErrorMiddleware } from "./middleware/log-error-middleware.js";
import { getCookieLanguageMiddleware } from "./middleware/cookie-lang-middleware.js";
import { enterEmailRouter } from "./components/enter-email/enter-email-routes.js";
import { enterPasswordRouter } from "./components/enter-password/enter-password-routes.js";
import { footerRouter } from "./components/common/footer/footer-pages-routes.js";
import { registerAccountCreatedRouter } from "./components/account-created/account-created-routes.js";
import { createPasswordRouter } from "./components/create-password/create-password-routes.js";
import { enterPhoneNumberRouter } from "./components/enter-phone-number/enter-phone-number-routes.js";
import { pageNotFoundHandler } from "./handlers/page-not-found-handler.js";
import { errorHandler } from "./handlers/error-handler.js";
import { csrfMiddleware } from "./middleware/csrf-middleware.js";
import { checkYourPhoneRouter } from "./components/check-your-phone/check-your-phone-routes.js";
import { landingRouter } from "./components/landing/landing-route.js";
import { APP_ENV_NAME, ENVIRONMENT_NAME } from "./app.constants.js";
import { enterMfaRouter } from "./components/enter-mfa/enter-mfa-routes.js";
import { howDoYouWantSecurityCodesRouter } from "./components/how-do-you-want-security-codes/how-do-you-want-security-codes-routes.js";
import { authCodeRouter } from "./components/auth-code/auth-code-routes.js";
import { resendMfaCodeRouter } from "./components/resend-mfa-code/resend-mfa-code-routes.js";
import { resendMfaCodeAccountCreationRouter } from "./components/account-creation/resend-mfa-code/resend-mfa-code-routes.js";
import { resendEmailCodeRouter } from "./components/resend-email-code/resend-email-code-routes.js";
import { authorizeRouter } from "./components/authorize/authorize-routes.js";
import { signedOutRouter } from "./components/signed-out/signed-out-routes.js";
import {
  getSessionIdMiddleware,
  initialiseSessionMiddleware,
} from "./middleware/session-middleware.js";
import { updatedTermsConditionsRouter } from "./components/updated-terms-conditions/updated-terms-conditions-routes.js";
import { signInOrCreateRouter } from "./components/sign-in-or-create/sign-in-or-create-routes.js";
import { signInWithPasskeyRouter } from "./components/sign-in-with-passkey/sign-in-with-passkey-routes.js";
import { accountNotFoundRouter } from "./components/account-not-found/account-not-found-routes.js";
import { resetPasswordCheckEmailRouter } from "./components/reset-password-check-email/reset-password-check-email-routes.js";
import { setLocalVarsMiddleware } from "./middleware/set-local-vars-middleware.js";
import { resetPasswordRouter } from "./components/reset-password/reset-password-routes.js";
import { resetPassword2FARouter } from "./components/reset-password-2fa-sms/reset-password-2fa-sms-routes.js";
import { noCacheMiddleware } from "./middleware/no-cache-middleware.js";
import { checkYourEmailRouter } from "./components/check-your-email/check-your-email-routes.js";
import { securityCodeErrorRouter } from "./components/security-code-error/security-code-error-routes.js";
import { upliftJourneyRouter } from "./components/uplift-journey/uplift-journey-routes.js";
import { contactUsRouter } from "./components/contact-us/contact-us-routes.js";
import { getSessionCookieOptions, getSessionStore } from "./config/session.js";
import session from "express-session";
import { healthcheckRouter } from "./components/healthcheck/healthcheck-routes.js";
import { crossDomainTrackingMiddleware } from "./middleware/cross-domain-tracking-middleware.js";
import { proveIdentityCallbackRouter } from "./components/prove-identity-callback/prove-identity-callback-routes.js";
import { selectMFAOptionsRouter } from "./components/select-mfa-options/select-mfa-options-routes.js";
import { setupAuthenticatorAppRouter } from "./components/setup-authenticator-app/setup-authenticator-app-routes.js";
import { enterAuthenticatorAppCodeRouter } from "./components/enter-authenticator-app-code/enter-authenticator-app-code-routes.js";
import { cookiesRouter } from "./components/common/cookies/cookies-routes.js";
import { errorPageRouter } from "./components/common/errors/error-routes.js";
import { changeSecurityCodesConfirmationRouter } from "./components/account-recovery/change-security-codes-confirmation/change-security-codes-confirmation-routes.js";
import { outboundContactUsLinksMiddleware } from "./middleware/outbound-contact-us-links-middleware.js";
import { accountInterventionRouter } from "./components/account-intervention/password-reset-required/password-reset-required-router.js";
import { permanentlyBlockedRouter } from "./components/account-intervention/permanently-blocked/permanently-blocked-router.js";
import { temporarilyBlockedRouter } from "./components/account-intervention/temporarily-blocked/temporarily-blocked-router.js";
import { resetPassword2FAAuthAppRouter } from "./components/reset-password-2fa-auth-app/reset-password-2fa-auth-app-routes.js";
import { templatesRouter } from "./components/templates/templates-routes.js";
import { setGTM } from "./middleware/analytics-middleware.js";
import { setCurrentUrlMiddleware } from "./middleware/current-url-middleware.js";
import { csrfMissingHandler } from "./handlers/csrf-missing-handler.js";
import { channelMiddleware } from "./middleware/channel-middleware.js";
import { applyOverloadProtection } from "./middleware/overload-protection-middleware.js";
import { frontendVitalSignsInit } from "@govuk-one-login/frontend-vital-signs";
import type { Server } from "node:http";
import { getAnalyticsPropertiesMiddleware } from "./middleware/get-analytics-properties-middleware.js";
import { ipvCallbackRouter } from "./components/ipv-callback/ipv-callback-routes.js";
import { mfaResetWithIpvRouter } from "./components/mfa-reset-with-ipv/mfa-reset-with-ipv-routes.js";
import { environmentBannerMiddleware } from "./middleware/environment-banner-middleware.js";
import { statusBannerMiddleware } from "./middleware/status-banner-middleware.js";
import UID from "uid-safe";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { csrfSynchronisedProtection } from "./utils/csrf.js";
import { govukComponentRouter } from "./components/common/govuk-component/demo/govuk-component-routes.js";
import { cannotUseEmailAddressRouter } from "./components/cannot-use-email-address/cannot-use-email-address-routes.js";
import { cannotUseSecurityCodeRouter } from "./components/cannot-use-security-code/cannot-use-security-code-routes.js";
import { changeSecurityCodesSignInRouter } from "./components/change-security-codes-sign-in/change-security-codes-sign-in-routes.js";
import { wellKnownRouter } from "./components/well-known/well-known-routes.js";
import { ssadAuthorizeRouter } from "./components/ssad-authorize/ssad-authorize-routes.js";
import { ssadCallbackRouter } from "./components/ssad-callback/ssad-callback-routes.js";
import { cannotChangeSecurityCodesNoIdentityRouter } from "./components/cannot-change-security-codes-no-identity/cannot-change-security-codes-no-identity-routes.js";
import { createPasskeyRouter } from "./components/create-passkey/create-passkey-routes.js";
import { createPasskeyCallbackRouter } from "./components/create-passkey-callback/create-passkey-callback-routes.js";
import { sessionEndedRouter } from "./components/session-ended/session-ended-routes.js";
import { passkeyCreatedRouter } from "./components/passkey-created/passkey-created-routes.js";
import { accountDeletedRouter } from "./components/account-deleted/account-deleted-routes.js";
import { setGoBackHistoryMiddleware } from "./middleware/set-go-back-history-middleware.js";
import { accountExistsWithPasskeyRouter } from "./components/account-exists-with-passkey/account-exists-with-passkey-routes.js";
import { cannotSignInPasskeyRouter } from "./components/cannot-sign-in-passkey/cannot-sign-in-passkey-routes.js";
import { journeyRouter } from "./components/journey/journey-routes.js";
import { resetPasswordResendCode2faRouter } from "./components/reset-password-resend-code-2fa-sms/reset-password-resend-code-2fa-sms-routes.js";
import { cannotChangeSecurityCodesRouter } from "./components/cannot-change-security-codes/cannot-change-security-codes-routes.js";

const directory_name = dirname(fileURLToPath(import.meta.url));

const APP_VIEWS = [
  path.join(directory_name, "components"),
  path.resolve("node_modules/govuk-frontend/dist"),
  path.resolve("node_modules/@govuk-one-login/"),
];

function registerRoutes(app: express.Application) {
  app.use(landingRouter);
  app.use(signInOrCreateRouter);
  app.use(enterEmailRouter);
  app.use(accountNotFoundRouter);
  app.use(enterPasswordRouter);
  app.use(resetPasswordCheckEmailRouter);
  app.use(checkYourEmailRouter);
  app.use(createPasswordRouter);
  app.use(selectMFAOptionsRouter);
  app.use(enterAuthenticatorAppCodeRouter);
  app.use(setupAuthenticatorAppRouter);
  app.use(enterPhoneNumberRouter);
  app.use(registerAccountCreatedRouter);
  app.use(footerRouter);
  app.use(checkYourPhoneRouter);
  app.use(changeSecurityCodesConfirmationRouter);
  if (supportAuthorizeController()) {
    app.use(authorizeRouter);
  }
  app.use(securityCodeErrorRouter);
  app.use(enterMfaRouter);
  app.use(howDoYouWantSecurityCodesRouter);
  app.use(authCodeRouter);
  app.use(resendMfaCodeRouter);
  app.use(resendMfaCodeAccountCreationRouter);
  app.use(resendEmailCodeRouter);
  app.use(signedOutRouter);
  app.use(updatedTermsConditionsRouter);
  app.use(resetPasswordRouter);
  app.use(resetPassword2FARouter);
  app.use(resetPasswordResendCode2faRouter);
  app.use(resetPassword2FAAuthAppRouter);
  app.use(upliftJourneyRouter);
  app.use(contactUsRouter);
  app.use(proveIdentityCallbackRouter);
  app.use(cookiesRouter);
  app.use(errorPageRouter);
  app.use(sessionEndedRouter);
  if (supportAccountInterventions()) {
    app.use(accountInterventionRouter);
    app.use(permanentlyBlockedRouter);
    app.use(temporarilyBlockedRouter);
  }
  app.use(mfaResetWithIpvRouter);
  app.use(ipvCallbackRouter);
  app.use(cannotUseEmailAddressRouter);
  app.use(cannotUseSecurityCodeRouter);
  app.use(changeSecurityCodesSignInRouter);
  app.use(wellKnownRouter);
  app.use(cannotChangeSecurityCodesRouter);
  if (supportSelfServeAccountDeletion()) {
    app.use(cannotChangeSecurityCodesNoIdentityRouter);
    app.use(ssadAuthorizeRouter);
    // Using amc callback route in this feature flag for now for simplicity
    // in initial implementation. Must create a new broader AMC feature flag
    // when more services are using AMC
    app.use(ssadCallbackRouter);
    app.use(accountDeletedRouter);
  }
  if (supportPasskeyRegistration()) {
    app.use(createPasskeyRouter);
    app.use(createPasskeyCallbackRouter);
    app.use(passkeyCreatedRouter);
  }
  if (supportPasskeyUsage()) {
    app.use(signInWithPasskeyRouter);
    app.use(accountExistsWithPasskeyRouter);
    app.use(cannotSignInPasskeyRouter);
    app.use(journeyRouter);
  }

  // Development tools
  if (getAppEnv() !== APP_ENV_NAME.PROD && getAppEnv() !== APP_ENV_NAME.INT) {
    app.use(templatesRouter);
    app.use(govukComponentRouter);
  }
}

async function createApp(): Promise<express.Application> {
  const app: express.Application = express();
  const isProduction = getNodeEnv() === ENVIRONMENT_NAME.PROD;

  app.enable("trust proxy");

  app.use(loggerMiddleware);
  app.use(healthcheckRouter);

  const staticAssetOptions: serveStatic.ServeStaticOptions<express.Response> = {
    cacheControl: true,
    immutable: false,
    maxAge: "60s",
  };

  // The journey map is not secret (this is a public repo)
  // but we don't want to display it in external-facing environments
  if (getAppEnv() !== APP_ENV_NAME.PROD && getAppEnv() !== APP_ENV_NAME.INT) {
    app.use(
      "/journey-map",
      express.static(
        path.resolve(directory_name, "../journey-map/public"),
        staticAssetOptions
      )
    );
  }

  app.use(
    "/assets",
    express.static(
      path.resolve("node_modules/govuk-frontend/dist/govuk/assets"),
      staticAssetOptions
    )
  );

  app.use(
    "/public",
    express.static(path.join(directory_name, "public"), staticAssetOptions)
  );

  if (
    [
      APP_ENV_NAME.BUILD,
      APP_ENV_NAME.STAGING,
      APP_ENV_NAME.INT,
      APP_ENV_NAME.PROD,
    ].includes(getAppEnv())
  ) {
    logger.info(`applyOverloadProtection`);
    app.use(applyOverloadProtection(isProduction));
  }
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));
  app.disable("x-powered-by");
  app.use(noCacheMiddleware);
  app.set("view engine", configureNunjucks(app, APP_VIEWS));
  app.use(setLocalVarsMiddleware);
  app.use(setGTM);

  await i18next
    .use(Backend)
    .use(i18nextMiddleware.LanguageDetector)
    .init(
      i18nextConfigurationOptions(
        path.join(directory_name, "locales/{{lng}}/{{ns}}.json")
      )
    );

  app.use(i18nextMiddleware.handle(i18next));
  app.use(helmet(helmetConfiguration));

  app.use(cookieParser());

  const SESSION_COOKIE_NAME = "aps";
  // Generate a new session ID asynchronously if no session cookie
  // `express-session` does not support async session ID generation
  // https://github.com/expressjs/session/issues/107
  app.use(async (req, res, next) => {
    if (!req.cookies?.[SESSION_COOKIE_NAME]) {
      req.generatedSessionId = await UID(24);
    }
    next();
  });

  // Use in-memory sessions when running locally
  const sessionStore =
    getAppEnv() === APP_ENV_NAME.LOCAL ? undefined : getSessionStore();

  app.use(
    session({
      name: SESSION_COOKIE_NAME,
      store: sessionStore,
      saveUninitialized: false,
      secret: getSessionSecret(),
      unset: "destroy",
      resave: false,
      cookie: getSessionCookieOptions(
        getAppEnv() !== APP_ENV_NAME.LOCAL,
        getSessionExpiry(),
        getSessionSecret()
      ),
      // Use the newly generated session ID, or fall back to the default behaviour
      genid: (req) => {
        const sessionId = req.generatedSessionId || UID.sync(24);
        delete req.generatedSessionId;
        return sessionId;
      },
    })
  );

  app.use(csrfSynchronisedProtection);

  app.use(channelMiddleware);
  app.use(environmentBannerMiddleware);
  app.use(statusBannerMiddleware);
  app.use(getSessionIdMiddleware);
  app.post("/*splat", sanitizeRequestMiddleware);
  app.use(csrfMiddleware);
  app.use(setHtmlLangMiddleware);
  app.use(initialiseSessionMiddleware);
  app.use(crossDomainTrackingMiddleware);
  app.use(outboundContactUsLinksMiddleware);
  if (getLanguageToggleEnabled()) {
    app.use(setCurrentUrlMiddleware);
  }
  app.use(getAnalyticsPropertiesMiddleware);
  app.use(setGoBackHistoryMiddleware);

  // Attach context to request logs
  app.use((req, res, next) => {
    req.log = req.log.child(getRequestContext(req, res));
    next();
  });

  registerRoutes(app);

  app.use(getCookieLanguageMiddleware);
  app.use(pageNotFoundHandler);

  // Error Handlers
  app.use(csrfMissingHandler);
  app.use(logErrorMiddleware);
  app.use(errorHandler);

  return app;
}

async function startServer(app: Application): Promise<{
  server: Server;
  closeServer: (callback?: (err?: Error) => void) => Promise<void>;
}> {
  const port: number | string = process.env.PORT || 3000;

  const server = await new Promise<Server>((resolve) => {
    const server = app
      .listen(port, () => {
        logger.info(`Server listening on port ${port}`);
        app.emit("appStarted");
        resolve(server);
      })
      .on("error", (error: Error) => {
        logger.error(`Unable to start server because of ${error.message}`);
      });

    server.keepAliveTimeout = 61 * 1000;
    server.headersTimeout = 91 * 1000;
  });

  const stopVitalSigns = frontendVitalSignsInit(server, {
    staticPaths: [/^\/assets\/.*/, /^\/public\/.*/],
    interval: getVitalSignsIntervalSeconds() * 1000,
  });

  const closeServer = async () => {
    if (stopVitalSigns) {
      stopVitalSigns();
      logger.info(`vital-signs stopped`);
    }
    await new Promise<void>((res, rej) =>
      server.close((err) => (err ? rej(err) : res()))
    );
  };

  return { server, closeServer };
}

const shutdownProcess =
  (closeServer: () => Promise<void>) => async (): Promise<void> => {
    try {
      logger.info("closing server");
      await closeServer();
      logger.info("server closed");
      process.exit(0);
    } catch (error) {
      logger.error(error, "error closing server");
      process.exit(1);
    }
  };

export { createApp, startServer, shutdownProcess };
