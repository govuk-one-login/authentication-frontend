import { describe } from "mocha";
import { sinon } from "../../../../test/utils/test-utils.js";
import {
  AMC_JOURNEY_TYPES,
  API_ENDPOINTS,
  PATH_NAMES,
} from "../../../app.constants.js";
import nock from "nock";
import request from "supertest";
import type { NextFunction, Request, Response } from "express";
import esmock from "esmock";

const SSAD_REDIRECT_URL = "https://test-amc-url.com/authorize?state=test-state";
const AMC_COOKIE = "some-cookie-value";
const RP_CLIENT_ID = "some-rp-client-id";

describe("SSAD authorize", () => {
  const REQUEST_PATH = PATH_NAMES.SSAD_AUTHORIZE;

  describe("SSAD authorize get", () => {
    beforeEach(() => {
      nock.cleanAll();
    });

    after(() => {
      sinon.restore();
    });

    it("should set the amc cookie and redirect to the SSAD URL when request is successful", async () => {
      const app = await setupAppWithSessionMiddleware(REQUEST_PATH);
      allowCallToSsadAuthorizeEndpointReturningRedirectUrl(SSAD_REDIRECT_URL);

      await request(app)
        .get(REQUEST_PATH)
        .expect(302)
        .expect("Location", SSAD_REDIRECT_URL)
        .expect(
          "Set-Cookie",
          new RegExp(
            `amc=${AMC_COOKIE}; Domain=localhost; Path=/; HttpOnly; Secure`
          )
        );
    });

    function allowCallToSsadAuthorizeEndpointReturningRedirectUrl(url: string) {
      const baseApi = process.env.FRONTEND_API_BASE_URL;

      nock(baseApi)
        .post(API_ENDPOINTS.AMC_AUTHORIZE, {
          journeyType: AMC_JOURNEY_TYPES.SELF_SERVE_ACCOUNT_DELETION,
          rpClientId: RP_CLIENT_ID,
        })
        .once()
        .reply(200, {
          redirectUrl: url,
          amcCookie: AMC_COOKIE,
          code: 200,
          success: true,
        });
    }

    async function setupAppWithSessionMiddleware(nextPath: string) {
      const { createApp } = await esmock(
        "../../../app.js",
        {},
        {
          "../../../middleware/session-middleware.js": {
            validateSessionMiddleware: sinon.fake(function (
              req: Request,
              res: Response,
              next: NextFunction
            ): void {
              if (req.path === REQUEST_PATH) {
                res.locals.sessionId = "tDy103saszhcxbQq0-mjdzU854";
                res.locals.clientSessionId = "client-session-id";
                res.locals.persistentSessionId = "persistent-session-id";

                req.session.client = { rpClientId: RP_CLIENT_ID };
                req.session.user = {
                  email: "test@test.com",
                  journey: {
                    nextPath: nextPath,
                    optionalPaths: [],
                  },
                };
              }
              next();
            }),
          },
          "../../../config.js": {
            supportSelfServeAccountDeletion: () => true,
          },
        }
      );

      return await createApp();
    }
  });
});
