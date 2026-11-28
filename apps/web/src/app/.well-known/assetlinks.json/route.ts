// Digital Asset Links: proves to Android that the Google Play app (a Trusted
// Web Activity, apps/android) belongs to this site, so it opens full-screen
// with no browser bar. docs/app-stores.md explains where the values come from.
//
//   ANDROID_PACKAGE_NAME              e.g. app.dovie.planner
//   ANDROID_SHA256_CERT_FINGERPRINTS  comma-separated SHA-256 fingerprints
//                                     (your upload key and Play's app signing key)

export function GET() {
  const pkg = process.env.ANDROID_PACKAGE_NAME?.trim();
  const fingerprints = (process.env.ANDROID_SHA256_CERT_FINGERPRINTS ?? "")
    .split(",")
    .map((f) => f.trim().toUpperCase())
    .filter((f) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(f));

  const body =
    pkg && fingerprints.length
      ? [
          {
            relation: ["delegate_permission/common.handle_all_urls", "delegate_permission/common.get_login_creds"],
            target: { namespace: "android_app", package_name: pkg, sha256_cert_fingerprints: fingerprints },
          },
        ]
      : [];
  return Response.json(body, { headers: { "Cache-Control": "public, max-age=3600" } });
}
