"""Empty the academy's old Supabase storage bucket after the move to Cloudflare R2.

    apps/api/.venv/bin/python -I scripts/sanx/empty_old_storage.py [--delete]

Old storage = the "#old:" lines that copy_storage_to_r2's switch left in apps/api/.env; new storage = the
current LEARNHOUSE_S3_API_* / AWS_* lines (R2). Only files that exist in R2 with the same size are deleted;
anything else is listed and kept. Without --delete it only reports. Prints no secrets.
"""
import pathlib, sys
import boto3
from botocore.config import Config

ENV = pathlib.Path(__file__).resolve().parents[2] / "apps/api/.env"


def read_env():
    cur, old = {}, {}
    for line in ENV.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        target = cur
        if line.startswith("#old:"):
            line, target = line[len("#old:"):].strip(), old
        elif line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        target[k.strip()] = v.strip().strip('"').strip("'")
    return cur, old


def client(e, region):
    return boto3.client("s3", endpoint_url=e["LEARNHOUSE_S3_API_ENDPOINT_URL"], aws_access_key_id=e["AWS_ACCESS_KEY_ID"],
                        aws_secret_access_key=e["AWS_SECRET_ACCESS_KEY"], region_name=region, config=Config(retries={"max_attempts": 5}))


def listing(s3, bucket):
    return {o["Key"]: o["Size"] for p in s3.get_paginator("list_objects_v2").paginate(Bucket=bucket) for o in p.get("Contents", [])}


cur, old = read_env()
need = ["LEARNHOUSE_S3_API_ENDPOINT_URL", "LEARNHOUSE_S3_API_BUCKET_NAME", "AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY"]
if any(not old.get(k) for k in need):
    sys.exit("No complete '#old:' storage settings in apps/api/.env; nothing to empty.")
if old["LEARNHOUSE_S3_API_ENDPOINT_URL"] == cur.get("LEARNHOUSE_S3_API_ENDPOINT_URL"):
    sys.exit("The old and current storage are the same; refusing to delete.")

src, dst = client(old, old.get("LEARNHOUSE_S3_API_REGION") or "us-east-1"), client(cur, "auto")
sb, db = old["LEARNHOUSE_S3_API_BUCKET_NAME"], cur["LEARNHOUSE_S3_API_BUCKET_NAME"]
in_old, in_r2 = listing(src, sb), listing(dst, db)
safe = [k for k, size in in_old.items() if in_r2.get(k) == size]
keep = sorted(set(in_old) - set(safe))
print(f"old bucket: {len(in_old)} files, {sum(in_old.values()) / 1e6:.0f} MB; safely in R2: {len(safe)}; kept (not in R2 or different): {len(keep)}")
for k in keep[:20]:
    print("  keep:", k)

if "--delete" in sys.argv and safe:
    # One by one: Supabase's S3 API rejects boto3's bulk DeleteObjects request.
    for k in safe:
        src.delete_object(Bucket=sb, Key=k)
    left = listing(src, sb)
    print(f"deleted {len(safe)}; old bucket now holds {len(left)} files")
    assert not (set(left) & set(safe)), "some deleted files are still there"
