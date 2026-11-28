import datetime
import json
import os
import re
import uuid
import boto3

s3 = boto3.client("s3")
BUCKET = os.environ.get("BOOKING_BUCKET", "oakhill-family-dmd-site-builds-350769147372")


def _clean(val, limit=300):
    s = re.sub(r"[\r\n\t]+", " ", str(val or "")).strip()
    return s[:limit]


def _resp(status, body):
    return {
        "statusCode": status,
        "headers": {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
        },
        "body": json.dumps(body),
    }


def handler(event, _context):
    method = (
        event.get("requestContext", {}).get("http", {}).get("method")
        or event.get("httpMethod")
        or "GET"
    ).upper()

    if method == "OPTIONS":
        return {"statusCode": 204, "headers": {}, "body": ""}

    if method != "POST":
        return _resp(405, {"ok": False, "error": "Method not allowed. Use POST."})

    try:
        raw_body = event.get("body") or "{}"
        if event.get("isBase64Encoded"):
            import base64

            raw_body = base64.b64decode(raw_body).decode("utf-8")
        data = json.loads(raw_body)
    except Exception:
        return _resp(400, {"ok": False, "error": "Invalid JSON body."})

    full_name = _clean(data.get("fullName"), 120)
    phone = _clean(data.get("phone"), 40)
    email = _clean(data.get("email"), 120)
    visit_type = _clean(data.get("visitType") or "Family Cleaning & Exam", 100)
    preferred_day = _clean(data.get("preferredDay") or "Monday (9 AM - 6 PM)", 80)
    language = _clean(data.get("language") or "English", 40)
    notes = _clean(data.get("notes"), 600)
    page_source = _clean(data.get("pageSource") or "index.html", 80)

    if not full_name or not phone:
        return _resp(400, {"ok": False, "error": "Full name and phone number are required."})

    now_utc = datetime.datetime.now(datetime.timezone.utc)
    ref = f"OH-{now_utc.strftime('%Y%m%d')}-{uuid.uuid4().hex[:4].upper()}"

    record = {
        "ref": ref,
        "receivedAt": now_utc.isoformat(),
        "fullName": full_name,
        "phone": phone,
        "email": email or "not-provided",
        "visitType": visit_type,
        "preferredDay": preferred_day,
        "language": language,
        "notes": notes,
        "pageSource": page_source,
        "mode": "preview-test-intake",
    }

    s3.put_object(
        Bucket=BUCKET,
        Key=f"bookings/{ref}.json",
        Body=json.dumps(record, indent=2).encode("utf-8"),
        ContentType="application/json",
    )

    return _resp(
        200,
        {
            "ok": True,
            "ref": ref,
            "receivedAt": record["receivedAt"],
            "testInbox": "test-desk@oakhillfamilydmd-preview.local",
            "summary": f"{visit_type} · {preferred_day} · {language}",
        },
    )
