import type { RequestOutput, ResponseOutput } from "mock-req-res";
import { mockResponse } from "mock-req-res";
import sinon from "sinon";
import { createMockRequest } from "../../../../test/helpers/mock-request-helper.js";
import {
  AMC_JOURNEY_TYPES,
  HTTP_STATUS_CODES,
  PATH_NAMES,
} from "../../../app.constants.js";
import { ssadAuthorizeGet } from "../ssad-authorize-controller.js";
import { expect } from "chai";
import type { AmcAuthorizeInterface } from "../../amc-service/types.js";
import type { Request, Response } from "express";
import { BadRequestError } from "../../../utils/error.js";
import { strict as assert } from "assert";
import { describe } from "mocha";

const SSAD_REDIRECT_URL = "https://test-amc-url.com/authorize?state=test-state";
const AMC_COOKIE = "some-hashed-value";
const RP_CLIENT_ID = "some-rp-client-id";

const fakeSsadAuthorizeService = (
  successfulAuthorizeResponse: boolean,
  cookie?: string
) => {
  return {
    getRedirectUrl: sinon.fake.returns({
      success: successfulAuthorizeResponse,
      data: {
        redirectUrl: successfulAuthorizeResponse ? SSAD_REDIRECT_URL : null,
        amcCookie: cookie,
        code: successfulAuthorizeResponse
          ? HTTP_STATUS_CODES.OK
          : HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
        message: successfulAuthorizeResponse ? null : "Test error message",
      },
    }),
  } as unknown as AmcAuthorizeInterface;
};

describe("ssad authorize controller", () => {
  let req: RequestOutput;
  let res: ResponseOutput;

  beforeEach(() => {
    req = createMockRequest(PATH_NAMES.SSAD_AUTHORIZE);
    req.session.client.rpClientId = RP_CLIENT_ID;
    res = mockResponse();
  });

  afterEach(() => {
    sinon.restore();
  });

  describe("ssadAuthorizeGet", () => {
    it("should set the amc cookie and redirect to SSAD URL when request is successful", async () => {
      await ssadAuthorizeGet(fakeSsadAuthorizeService(true, AMC_COOKIE))(
        req as Request,
        res as Response
      );
      expect(res.cookie).to.have.been.calledWith("amc", AMC_COOKIE, {
        secure: true,
        httpOnly: true,
        domain: "localhost",
      });
      expect(res.redirect).to.have.been.calledWith(SSAD_REDIRECT_URL);
    });

    it("should call getRedirectUrl with the rpClientId from the session", async () => {
      const service = fakeSsadAuthorizeService(true, AMC_COOKIE);

      await ssadAuthorizeGet(service)(req as Request, res as Response);

      expect(service.getRedirectUrl).to.have.been.calledWithMatch(
        sinon.match.any,
        sinon.match.any,
        sinon.match.any,
        sinon.match.any,
        AMC_JOURNEY_TYPES.SELF_SERVE_ACCOUNT_DELETION,
        RP_CLIENT_ID
      );
    });

    it("should throw an error and not redirect when the response has no amc cookie", async () => {
      await assert.rejects(
        async () =>
          ssadAuthorizeGet(fakeSsadAuthorizeService(true))(
            req as Request,
            res as Response
          ),
        Error,
        "AMC cookie is undefined"
      );
      expect(res.redirect).to.not.have.been.called;
    });

    it("should throw a BadRequestError when the request is not successful", async () => {
      await assert.rejects(
        async () =>
          ssadAuthorizeGet(fakeSsadAuthorizeService(false))(
            req as Request,
            res as Response
          ),
        BadRequestError,
        "500:Test error message"
      );
    });
  });
});
