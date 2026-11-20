import type { RequestOutput, ResponseOutput } from "mock-req-res";
import { mockResponse } from "mock-req-res";
import sinon from "sinon";
import { createMockRequest } from "../../../../test/helpers/mock-request-helper.js";
import { HTTP_STATUS_CODES, PATH_NAMES } from "../../../app.constants.js";
import { ssadAuthorizeGet } from "../ssad-authorize-controller.js";
import { expect } from "chai";
import type { AmcAuthorizeInterface } from "../../amc-service/types.js";
import type { Request, Response } from "express";
import { BadRequestError } from "../../../utils/error.js";
import { strict as assert } from "assert";
import { describe } from "mocha";
import { accountInterventionsFakeHelper } from "../../../../test/helpers/account-interventions-helpers.js";

const SSAD_REDIRECT_URL = "https://test-amc-url.com/authorize?state=test-state";

const AMC_COOKIE = "some-hashed-value";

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
    res = mockResponse();
  });

  afterEach(() => {
    sinon.restore();
  });

  describe("ssadAuthorizeGet", () => {
    it("should set the amc cookie and redirect to SSAD URL when request is successful and no reset password intervention exists", async () => {
      const fakeInterventionsService = accountInterventionsFakeHelper({
        passwordResetRequired: false,
        blocked: false,
        temporarilySuspended: false,
        reproveIdentity: false,
      });

      await ssadAuthorizeGet(
        fakeSsadAuthorizeService(true, AMC_COOKIE),
        fakeInterventionsService
      )(req as Request, res as Response);
      expect(res.cookie).to.have.been.calledWith("amc", AMC_COOKIE, {
        secure: true,
        httpOnly: true,
        domain: "localhost",
      });
      expect(res.redirect).to.have.been.calledWith(SSAD_REDIRECT_URL);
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
      const fakeInterventionsService = accountInterventionsFakeHelper({
        passwordResetRequired: false,
        blocked: false,
        temporarilySuspended: false,
        reproveIdentity: false,
      });

      await assert.rejects(
        async () =>
          ssadAuthorizeGet(
            fakeSsadAuthorizeService(false),
            fakeInterventionsService
          )(req as Request, res as Response),
        BadRequestError,
        "500:Test error message"
      );
    });

    it("should redirect to /cannot-change-security-codes-no-identity-delete if user has reset password intervention", async () => {
      const fakeInterventionsService = accountInterventionsFakeHelper({
        passwordResetRequired: true,
        blocked: false,
        temporarilySuspended: false,
        reproveIdentity: false,
      });
      const ssadAuthorizeService = fakeSsadAuthorizeService(true);

      await ssadAuthorizeGet(ssadAuthorizeService, fakeInterventionsService)(
        req as Request,
        res as Response
      );

      expect(res.redirect).to.have.been.calledWith(
        PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_NO_IDENTITY_DELETE
      );
      expect(ssadAuthorizeService.getRedirectUrl).to.not.have.been.called;
    });
  });
});
