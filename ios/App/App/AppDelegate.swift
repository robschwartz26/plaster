import UIKit
import WebKit
import Capacitor

/// Makes WebView zoom impossible rather than merely discouraged.
///
/// Capacitor's own guard is REACTIVE. With `zoomEnabled` false -- the default --
/// CAPBridgeViewController installs a scroll-view delegate whose entire body is
///
///     scrollViewWillBeginZooming { scrollView.pinchGestureRecognizer?.isEnabled = false }
///
/// which runs only once a native zoom has already begun. It never restores
/// `zoomScale` and never re-enables the recogniser, so a single stray two-finger
/// gesture leaves the page permanently scaled with no way to pinch back. The only
/// cure was force-quitting the app.
///
/// It did not look like a zoom bug from the outside. BottomNav is an in-flow flex
/// child at the foot of a full-height column, so above scale 1 it sits below the
/// visual viewport: the wall still scrolled, chips still responded, posters still
/// opened on a double tap -- and the nav was simply unreachable, while panels
/// rendered "blank" because their content laid out off-screen. Every poster
/// carries its own sampled conic-gradient backdrop, so the page also re-rasterised
/// at the new scale and turned choppy.
///
/// Android never had this: Bridge.java calls setBuiltInZoomControls(false) and
/// setDisplayZoomControls(false) at setup, before anything can zoom.
///
/// Pinning the scroll view's zoom range to exactly 1 means zooming can never
/// begin, so Capacitor's delegate is never called and there is no half-zoomed
/// state to recover from. Applied at web-view construction, before content loads.
class PlasterBridgeViewController: CAPBridgeViewController {
    override func webView(with frame: CGRect, configuration: WKWebViewConfiguration) -> WKWebView {
        let webView = super.webView(with: frame, configuration: configuration)
        let scrollView = webView.scrollView
        scrollView.minimumZoomScale = 1.0
        scrollView.maximumZoomScale = 1.0
        scrollView.bouncesZoom = false
        scrollView.pinchGestureRecognizer?.isEnabled = false
        return webView
    }
}

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Override point for customization after application launch.
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // Restart any tasks that were paused (or not yet started) while the application was inactive. If the application was previously in the background, optionally refresh the user interface.
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }

    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        // Called when the app was launched with a url. Feel free to add additional processing here,
        // but if you want the App API to support tracking app url opens, make sure to keep this call
        return ApplicationDelegateProxy.shared.application(app, open: url, options: options)
    }

    func application(_ application: UIApplication, continue userActivity: NSUserActivity, restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void) -> Bool {
        // Called when the app was launched with an activity, including Universal Links.
        // Feel free to add additional processing here, but if you want the App API to support
        // tracking app url opens, make sure to keep this call
        return ApplicationDelegateProxy.shared.application(application, continue: userActivity, restorationHandler: restorationHandler)
    }

}

