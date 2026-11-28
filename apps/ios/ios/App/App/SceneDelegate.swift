import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    /// Dovie's site. Links to it (universal links: sign-up confirmation,
    /// password reset) open inside the app instead of Safari.
    private let siteHost = "dovie-omega.vercel.app"

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = CAPBridgeViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)

        // Launched by tapping a link: open that page once the web view exists.
        if let activity = connectionOptions.userActivities.first(where: { $0.activityType == NSUserActivityTypeBrowsingWeb }) {
            DispatchQueue.main.async { self.openSiteLink(activity.webpageURL) }
        }
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
        if userActivity.activityType == NSUserActivityTypeBrowsingWeb {
            openSiteLink(userActivity.webpageURL)
        }
    }

    /// Loads a link to Dovie's own site in the app's web view. The sign-in code
    /// in a confirmation or reset link is only useful if this page receives it.
    private func openSiteLink(_ url: URL?) {
        guard let url = url, url.scheme == "https", url.host == siteHost,
              let bridge = window?.rootViewController as? CAPBridgeViewController,
              let webView = bridge.webView else { return }
        webView.load(URLRequest(url: url))
    }
}
