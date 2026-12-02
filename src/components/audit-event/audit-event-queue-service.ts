import {
  createEvent,
  sendToTXMA,
} from "@govuk-one-login/event-catalogue-utils";
import type { Events } from "@govuk-one-login/event-catalogue";
import { sqsClient } from "../../config/sqs-client.js";
import type { Request, Response } from "express";

const someAsyncFunc = async (req: Request) => {
  sendAuditEvent(
    "AUTH_PASSKEY_AUTHENTICATION_FAILED",
    req,
    {
      "journey-type": "SIGN_IN",
      passkey: {
        passkey_authentication_failure_reason: "AbortError",
      },
    },
    {
      device_information: {
        encoded: "someEncodedThing",
      },
    },
  );
};

type Extensions<T extends keyof Events> = "extensions" extends keyof Events[T]
  ? Events[T]["extensions"]
  : never;

type Restricted<T extends keyof Events> = "restricted" extends keyof Events[T]
  ? Events[T]["restricted"]
  : never;
// should be async await
// follow amc approach of sending event ourselves
function sendAuditEvent<T extends keyof Events>(
  eventName: T,
  req: Request,
  extensions: Extensions<T>,
  restricted: Restricted<T>,
) {
  const baseAuditEvent = {
    component_id: "",
    event_timestamp_ms: 0,
    timestamp: 0,
    event_name: eventName,
    ip_address: req.ip
  };

  const event = createEvent(eventName, {
    ...baseAuditEvent,
    extensions,
    restricted,
  });

  sendToTXMA(eventName, event, process.env.SQS_ENDPOINT, {
    sqsClient: sqsClient,
  });
}
