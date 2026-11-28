// Apple App Site Association: lets the App Store app (apps/ios) open links to
// this site (sign-up confirmation, password reset) and offer saved passwords.
// docs/app-stores.md explains where the value comes from.
//
//   IOS_APP_ID   <Team ID>.<bundle ID>, e.g. ABCDE12345.app.dovie.planner

export function GET() {
  const appId = process.env.IOS_APP_ID?.trim();
  if (!appId || !/^[A-Z0-9]{10}\.[A-Za-z0-9.-]+$/.test(appId)) {
    return new Response("Not found", { status: 404 });
  }
  return Response.json(
    {
      applinks: {
        details: [
          {
            appIDs: [appId],
            // Every page opens in the app except the API.
            components: [{ "/": "/api/*", exclude: true }, { "/": "/*" }],
          },
        ],
      },
      webcredentials: { apps: [appId] },
    },
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
