import type { Request, Response } from "express";
import type { ExpressRouteFunc } from "../../types.js";
import type { ReverificationResultInterface } from "./types.js";
import {
  REVERIFICATION_ERROR_CODE,
  isReverificationResultFailedResponse,
} from "./types.js";
import { reverificationResultService } from "./reverification-result-service.js";
import { BadRequestError } from "../../utils/error.js";
import { getNextPathAndUpdateJourney } from "../common/state-machine/state-machine-executor.js";
import { USER_JOURNEY_EVENTS } from "../common/state-machine/state-machine.js";
import type { AccountInterventionsInterface } from "../account-intervention/types.js";
import { accountInterventionService } from "../account-intervention/account-intervention-service.js";
import { shouldOfferSelfServeAccountDeletion } from "../../utils/request.js";

const ERROR_TO_EVENT_MAP = new Map<string, string>();
ERROR_TO_EVENT_MAP.set(
  REVERIFICATION_ERROR_CODE.NO_IDENTITY_AVAILABLE,
  USER_JOURNEY_EVENTS.IPV_REVERIFICATION_NO_IDENTITY_AVAILABLE
);
ERROR_TO_EVENT_MAP.set(
  REVERIFICATION_ERROR_CODE.IDENTITY_CHECK_INCOMPLETE,
  USER_JOURNEY_EVENTS.IPV_REVERIFICATION_INCOMPLETE
);
ERROR_TO_EVENT_MAP.set(
  REVERIFICATION_ERROR_CODE.IDENTITY_CHECK_FAILED,
  USER_JOURNEY_EVENTS.IPV_REVERIFICATION_FAILED_OR_DID_NOT_MATCH
);
ERROR_TO_EVENT_MAP.set(
  REVERIFICATION_ERROR_CODE.IDENTITY_DID_NOT_MATCH,
  USER_JOURNEY_EVENTS.IPV_REVERIFICATION_FAILED_OR_DID_NOT_MATCH
);

export function ipvCallbackGet(
  service: ReverificationResultInterface = reverificationResultService(),
  accountInterventionsService: AccountInterventionsInterface = accountInterventionService()
): ExpressRouteFunc {
  return async function (req: Request, res: Response): Promise<void> {
    const { email } = req.session.user;
    const { sessionId, clientSessionId, persistentSessionId } = res.locals;

    const { code, state } = req.query;

    if (code === undefined) {
      throw new BadRequestError("Request query missing auth code param", 400);
    } else if (typeof code !== "string") {
      throw new BadRequestError("Invalid auth code param type", 400);
    }

    if (state === undefined) {
      throw new BadRequestError("Request query missing state param", 400);
    } else if (typeof state !== "string") {
      throw new BadRequestError("Invalid state param type", 400);
    }

    const result = await service.getReverificationResult(
      sessionId,
      clientSessionId,
      persistentSessionId,
      req,
      email,
      code,
      state
    );

    req.log.info(
      `Reverification result for session id ${res.locals.sessionId} is success: ${result.success}`
    );

    if (!result.success) {
      throw new BadRequestError(result.data.message, result.data.code);
    }

    if (isReverificationResultFailedResponse(result.data)) {
      req.session.user.isAccountRecoveryJourney = false;

      const event = await resolveFailureEvent(
        result.data.failure_code,
        req,
        res,
        accountInterventionsService
      );

      return res.redirect(await getNextPathAndUpdateJourney(req, res, event));
    }

    req.session.user.isAccountRecoveryJourney = true;

    res.redirect(
      await getNextPathAndUpdateJourney(
        req,
        res,
        USER_JOURNEY_EVENTS.IPV_REVERIFICATION_COMPLETED
      )
    );
  };

  async function resolveFailureEvent(
    failureCode: string,
    req: Request,
    res: Response,
    accountInterventionsService: AccountInterventionsInterface
  ): Promise<string> {
    if (
      failureCode === REVERIFICATION_ERROR_CODE.NO_IDENTITY_AVAILABLE &&
      shouldOfferSelfServeAccountDeletion(req)
    ) {
      const { email } = req.session.user;
      const { sessionId, clientSessionId, persistentSessionId } = res.locals;

      const accountInterventionsResponse =
        await accountInterventionsService.accountInterventionStatus(
          sessionId,
          email,
          clientSessionId,
          persistentSessionId,
          req
        );

      if (accountInterventionsResponse.data.passwordResetRequired) {
        req.log.info("User not eligible for SSAD");
        return USER_JOURNEY_EVENTS.RESET_PASSWORD_INTERVENTION_EXISTS;
      }
    }

    const event = ERROR_TO_EVENT_MAP.get(failureCode);
    if (!event) {
      throw new Error(failureCode);
    }
    return event;
  }
}
