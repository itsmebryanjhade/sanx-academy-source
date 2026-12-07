"""Copy the academy's stored files (logos, thumbnails, lesson videos...) from the current
S3 storage (Supabase) to Cloudflare R2, then check that every file arrived with the same size.

    apps/api/.venv/bin/python -I scripts/sanx/copy_storage_to_r2.py [--dry-run]

Reads apps/api/.env and never prints a secret:
  source = LEARNHOUSE_S3_API_ENDPOINT_URL / _BUCKET_NAME + AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY
  target = R2_ENDPOINT_URL / R2_BUCKET_NAME / R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY
Safe to re-run: files already in R2 with the same size are skipped. Nothing is deleted.
"""
import pathlib, sys
import boto3
from botocore.config import Config

ENV = pathlib.Path(__file__).resolve().parents[2] / "apps/api/.env"


def read_env(path):
    out = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            out[k.strip()] = v.strip().strip('"').strip("'")
    return out


def client(endpoint, key, secret, region):
    return boto3.client("s3", endpoint_url=endpoint, aws_access_key_id=key, aws_secret_access_key=secret,
                        region_name=region, config=Config(retries={"max_attempts": 5}))


def listing(s3, bucket):
    """{key: size} for every object in the bucket."""
    out = {}
    for page in s3.get_paginator("list_objects_v2").paginate(Bucket=bucket):
        for o in page.get("Contents", []):
            out[o["Key"]] = o["Size"]
    return out


def main():
    dry = "--dry-run" in sys.argv
    e = read_env(ENV)
    need = ["LEARNHOUSE_S3_API_ENDPOINT_URL", "LEARNHOUSE_S3_API_BUCKET_NAME", "AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY",
            "R2_ENDPOINT_URL", "R2_BUCKET_NAME", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"]
    missing = [k for k in need if not e.get(k)]
    if missing:
        sys.exit("Missing in apps/api/.env: " + ", ".join(missing))
    if e["R2_ENDPOINT_URL"] == e["LEARNHOUSE_S3_API_ENDPOINT_URL"]:
        sys.exit("The academy already points at R2; nothing to copy.")

    src = client(e["LEARNHOUSE_S3_API_ENDPOINT_URL"], e["AWS_ACCESS_KEY_ID"], e["AWS_SECRET_ACCESS_KEY"],
                 e.get("LEARNHOUSE_S3_API_REGION") or "us-east-1")
    dst = client(e["R2_ENDPOINT_URL"], e["R2_ACCESS_KEY_ID"], e["R2_SECRET_ACCESS_KEY"], "auto")
    sb, db = e["LEARNHOUSE_S3_API_BUCKET_NAME"], e["R2_BUCKET_NAME"]

    have_src, have_dst = listing(src, sb), listing(dst, db)
    todo = [k for k, size in have_src.items() if have_dst.get(k) != size]
    total = sum(have_src[k] for k in todo)
    print(f"source: {len(have_src)} files, {sum(have_src.values()) / 1e6:.0f} MB; "
          f"already in R2: {len(have_src) - len(todo)}; to copy: {len(todo)} ({total / 1e6:.0f} MB)")
    if dry:
        return

    for i, key in enumerate(todo, 1):
        body = src.get_object(Bucket=sb, Key=key)
        dst.upload_fileobj(body["Body"], db, key, ExtraArgs={"ContentType": body.get("ContentType", "application/octet-stream")})
        if i % 25 == 0 or i == len(todo):
            print(f"  copied {i}/{len(todo)}")

    # Check: every source file is in R2 with the same size.
    after = listing(dst, db)
    bad = [k for k, size in have_src.items() if after.get(k) != size]
    print("check:", "all files match" if not bad else f"{len(bad)} files missing or different, e.g. {bad[:3]}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
