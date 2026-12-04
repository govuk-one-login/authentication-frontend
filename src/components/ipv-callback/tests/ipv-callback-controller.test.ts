import type { RequestOutput, ResponseOutput } from "mock-req-res";
import { mockResponse } from "mock-req-res";
import sinon from "sinon";
import { createMockRequest } from "../../../../test/helpers/mock-request-helper.js";
import { PATH_NAMES } from "../../../app.constants.js";
import { expect } from "chai";
import type { Request, Response } from "express";
import { ipvCallbackGet } from "../ipv-callback-controller.js";
import type {
  ReverificationResultFailedResponse,
  ReverificationResultInterface,
} from "../types.js";
import { BadRequestError } from "../../../utils/error.js";
import { commonVariables } from "../../../../test/helpers/common-test-variables.js";
import { strict as assert } from "assert";
import { describe } from "mocha";
import { accountInterventionsFakeHelper } from "../../../../test/helpers/account-interventions-helpers.js";

const reverificationResultService = (status: number, data: object) => {
  return {
    getReverificationResult: sinon.fake.returns({
      success: status < 300 && status >= 200,
      data: data,
    }),
  } as unknown as ReverificationResultInterface;
};

const reverificationResultFailureData = (failureCode: string) => {
  return {
    sub: "some-sub",
    success: false,
    failure_code: failureCode,
    failure_description: "some-description",
    code: 200,
    message: "",
  } as ReverificationResultFailedResponse;
};

const reverificationSuccessData = {
  sub: "some-sub",
  success: true,
  code: 200,
  message: "",
};

const failureData = {
  code: 500,
  message: "Internal error occurred in backend",
};

describe("ipv callback controller", () => {
  let req: RequestOutput;
  let res: ResponseOutput;

  const { sessionId, clientSessionId, diPersistentSessionId, email } =
    commonVariables;

  const AUTH_CODE = "5678";
  const STATE = "efghijk";

  beforeEach(() => {
    req = createMockRequest(PATH_NAMES.IPV_CALLBACK);
    req.query = { code: AUTH_CODE, state: STATE };
    req.session.user.email = email;
    req.session.id = sessionId;
    req.cookies.gs = sessionId + clientSessionId;
    req.cookies.aps = sessionId;
    req.session.user.journey = {
      nextPath: PATH_NAMES.IPV_CALLBACK,
      optionalPaths: [],
    };
    res = mockResponse();
    res.locals = {
      sessionId,
      clientSessionId,
      persistentSessionId: diPersistentSessionId,
    };
  });

  afterEach(() => {
    sinon.restore();
  });

  describe("ipv callback get", () => {
    it("get should redirect to GET_SECURITY_CODES when the reverification result is successful", async () => {
      const fakeServiceReturningSuccess = reverificationResultService(
        200,
        reverificationSuccessData
      );
      const fakeInterventionsService = accountInterventionsFakeHelper({
        passwordResetRequired: false,
        blocked: false,
        temporarilySuspended: false,
        reproveIdentity: false,
      });

      await ipvCallbackGet(
        fakeServiceReturningSuccess,
        fakeInterventionsService
      )(req as Request, res as Response);

      expect(
        fakeServiceReturningSuccess.getReverificationResult
      ).to.have.been.calledWith(
        sessionId,
        clientSessionId,
        diPersistentSessionId,
        req,
        email,
        AUTH_CODE,
        STATE
      );
      expect(res.redirect).to.have.been.calledWith(
        PATH_NAMES.GET_SECURITY_CODES
      );
      expect(req.session.user.isAccountRecoveryJourney).to.equal(true);
    });

    it("get should raise error when reverification result is not successful", async () => {
      const fakeServiceReturningFailure = reverificationResultService(
        500,
        failureData
      );

      await assert.rejects(
        async () =>
          ipvCallbackGet(fakeServiceReturningFailure)(
            req as Request,
            res as Response
          ),
        BadRequestError,
        "500:Internal error occurred in backend"
      );

      expect(fakeServiceReturningFailure.getReverificationResult).to.have.been
        .called;
    });

    const ERROR_CODES_REDIRECTING_TO_CANNOT_CHANGE_SECURITY_CODES = [
      ["no_identity_available", PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES],
      ["identity_check_incomplete", PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES],
      [
        "identity_did_not_match",
        PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_IDENTITY_FAIL,
      ],
      [
        "identity_check_failed",
        PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_IDENTITY_FAIL,
      ],
    ];
    ERROR_CODES_REDIRECTING_TO_CANNOT_CHANGE_SECURITY_CODES.forEach(
      ([errorCode, expectedPath]) => {
        it(`get should redirect you to the ${expectedPath} page when result is successful but failure code is ${errorCode}`, async () => {
          const fakeService = reverificationResultService(
            200,
            reverificationResultFailureData(errorCode)
          );
          const fakeInterventionsService = accountInterventionsFakeHelper({
            passwordResetRequired: false,
            blocked: false,
            temporarilySuspended: false,
            reproveIdentity: false,
          });

          await ipvCallbackGet(fakeService, fakeInterventionsService)(
            req as Request,
            res as Response
          );

          expect(req.session.user.isAccountRecoveryJourney).to.equal(false);
          expect(res.redirect).to.be.calledWith(expectedPath);
        });
      }
    );

    describe("when self-serve account deletion is supported", () => {
      beforeEach(() => {
        process.env.SUPPORT_SELF_SERVE_ACCOUNT_DELETION = "1";
      });

      afterEach(() => {
        delete process.env.SUPPORT_SELF_SERVE_ACCOUNT_DELETION;
      });

      [
        [
          "no_identity_available",
          PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_NO_IDENTITY,
        ],
        ["identity_check_incomplete", PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES],
      ].forEach(([errorCode, expectedPath]) => {
        it(`get should redirect you to the ${expectedPath} page when failure code is ${errorCode}`, async () => {
          const fakeService = reverificationResultService(
            200,
            reverificationResultFailureData(errorCode)
          );
          const fakeInterventionsService = accountInterventionsFakeHelper({
            passwordResetRequired: false,
            blocked: false,
            temporarilySuspended: false,
            reproveIdentity: false,
          });

          await ipvCallbackGet(fakeService, fakeInterventionsService)(
            req as Request,
            res as Response
          );

          expect(res.redirect).to.be.calledWith(expectedPath);
        });
      });
    });

    it("get should redirect to /cannot-change-security-codes-no-identity-delete when error is no_identity_available and there is a reset password intervention and self-serve account deletion is supported", async () => {
      process.env.SUPPORT_SELF_SERVE_ACCOUNT_DELETION = "1";

      const fakeService = reverificationResultService(
        200,
        reverificationResultFailureData("no_identity_available")
      );
      const fakeInterventionsService = accountInterventionsFakeHelper({
        passwordResetRequired: true,
        blocked: false,
        temporarilySuspended: false,
        reproveIdentity: false,
      });

      await ipvCallbackGet(fakeService, fakeInterventionsService)(
        req as Request,
        res as Response
      );

      expect(res.redirect).to.be.calledWith(
        PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES_NO_IDENTITY_DELETE
      );
    });

    it("get should redirect to /cannot-change-security-codes and not call account interventions when error is no_identity_available but ssad is not supported", async () => {
      process.env.SUPPORT_SELF_SERVE_ACCOUNT_DELETION = "0";

      const fakeService = reverificationResultService(
        200,
        reverificationResultFailureData("no_identity_available")
      );
      const fakeInterventionsService = accountInterventionsFakeHelper({
        passwordResetRequired: true,
        blocked: false,
        temporarilySuspended: false,
        reproveIdentity: false,
      });

      await ipvCallbackGet(fakeService, fakeInterventionsService)(
        req as Request,
        res as Response
      );

      expect(req.session.user.isAccountRecoveryJourney).to.equal(false);
      expect(fakeInterventionsService.accountInterventionStatus).to.not.have
        .been.called;
      expect(res.redirect).to.be.calledWith(
        PATH_NAMES.CANNOT_CHANGE_SECURITY_CODES
      );
    });

    it(`get should raise error when result is successful but failure code is invalid`, async () => {
      const fakeService = reverificationResultService(
        200,
        reverificationResultFailureData("this_is_an_invalid_failure_code")
      );

      await assert.rejects(
        async () =>
          ipvCallbackGet(fakeService)(req as Request, res as Response),
        {
          name: "Error",
          message: "this_is_an_invalid_failure_code",
        }
      );
    });

    it("get should raise error when auth code param is missing or invalid", async () => {
      const missingOrInvalidQueries = [
        {
          query: {},
          expectedMessage: "400:Request query missing auth code param",
        },
        {
          query: { code: ["string-in-a-list"] },
          expectedMessage: "400:Invalid auth code param type",
        },
      ];

      for (const testCase of missingOrInvalidQueries) {
        const fakeServiceReturningSuccess = reverificationResultService(
          200,
          reverificationSuccessData
        );
        req.query = testCase.query;

        await assert.rejects(
          async () =>
            ipvCallbackGet(fakeServiceReturningSuccess)(
              req as Request,
              res as Response
            ),
          BadRequestError,
          testCase.expectedMessage
        );
      }
    });
  });
});
