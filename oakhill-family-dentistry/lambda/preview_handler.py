"""Candidate for an isolated, authenticated V1 preview intake; not deployed.
Accepts only non-identifying demo selections. Do not deploy as a public medical intake."""
import json
import os
import uuid
from datetime import datetime,timezone

VISITS={"Family Cleaning & Exam","Emergency / Tooth Pain","Restorative / Crown / Filling","$49 3D Implant Consult","$449 GLO Whitening","Clear Aligners / Braces","Oak Hill Smiles Membership"}
DAYS={"Monday (9 AM – 6 PM)","Tuesday (8 AM – 5 PM)","Wednesday (8 AM – 5 PM)","Thursday (7 AM – 3 PM)"}
LANGUAGES={"English","Korean (한국어)"}
PREFERENCES={"","Insurance questions","Comfort options","Korean-language forms"}
ALLOWED={"requestId","visitType","preferredDay","language","preference"}

def response(code,**body):
    return {"statusCode":code,"headers":{"Content-Type":"application/json","Cache-Control":"no-store"},"body":json.dumps(body,ensure_ascii=False)}

def validate(raw):
    if not isinstance(raw,str) or len(raw.encode("utf-8"))>2048:
        raise ValueError("Invalid or oversized request.")
    data=json.loads(raw)
    if not isinstance(data,dict) or set(data)-ALLOWED:
        raise ValueError("Only demo selection fields are accepted.")
    if not all(isinstance(data.get(k),str) for k in ALLOWED-{"preference"}):
        raise ValueError("Missing or invalid sample selection.")
    try:
        rid=str(uuid.UUID(data["requestId"]))
    except (ValueError,TypeError,AttributeError):
        raise ValueError("Invalid request reference.") from None
    if data["visitType"] not in VISITS or data["preferredDay"] not in DAYS or data["language"] not in LANGUAGES:
        raise ValueError("Use listed visit, day and language options.")
    pref=data.get("preference","")
    if not isinstance(pref,str) or pref not in PREFERENCES:
        raise ValueError("Invalid sample preference.")
    return {"requestId":rid,"visitType":data["visitType"],"preferredDay":data["preferredDay"],"language":data["language"],"preference":pref}

def make_handler(store):
    """store(ref, record) returns True for new, False for a duplicate."""
    def handler(event,_context=None):
        method=event.get("requestContext",{}).get("http",{}).get("method") or event.get("httpMethod") or "GET"
        if method.upper()!="POST":
            return response(405,ok=False,error="POST required.")
        try:
            if event.get("isBase64Encoded"):
                raise ValueError("Unsupported request encoding.")
            data=validate(event.get("body"))
        except (ValueError,TypeError,json.JSONDecodeError):
            return response(400,ok=False,error="Invalid sample request. Use the provided options.")
        ref="DEMO-"+data["requestId"].replace("-","").upper()
        record={**data,"ref":ref,"mode":"non-identifying-preview","receivedAt":datetime.now(timezone.utc).isoformat()}
        try:
            created=store(ref,record)
        except Exception:
            return response(503,ok=False,error="The demonstration could not be recorded. Try again later.")
        return response(200,ok=True,ref=ref,duplicate=not created,notice="Demo only; no appointment has been made.")
    return handler

def s3_store(ref,record):
    # Only for a separately scoped preview role and prefix. Do not use the shared V1/V2/V3 intake.
    import boto3
    from botocore.exceptions import ClientError
    bucket=os.environ["PREVIEW_BOOKING_BUCKET"]
    try:
        boto3.client("s3").put_object(Bucket=bucket,Key="bookings/v1-demo/"+ref+".json",
            Body=json.dumps(record,ensure_ascii=False).encode("utf-8"),ContentType="application/json",IfNoneMatch="*")
        return True
    except ClientError as e:
        if e.response.get("Error",{}).get("Code") in {"PreconditionFailed","412"}:
            return False
        raise

handler=make_handler(s3_store)
