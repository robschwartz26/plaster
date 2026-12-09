import UIKit
import WebKit
import Capacitor

/// Kept deliberately small. An earlier version of this class claimed to make
/// WebView zoom impossible; a control run disproved that. With the four "pin"
/// lines commented out, min/max/zoomScale logged IDENTICAL values -- WebKit
/// already derives min=max=1.0 from the viewport tag in index.html, and
/// `scrollView.pinchGestureRecognizer` is nil at construction AND nine seconds
/// after load, so disabling it was a permanent no-op. `bouncesZoom` was the one
/// line of four that changed anything, and it is kept only because a rubber-band
/// zoom bounce has no place in this UI.
///
/// The diagnostic harness below is DEBUG-only and does not compile into release
/// builds. It exists because an intermittent, unreproduced bug (see
/// docs/INVESTIGATION-wall-memory-2026-12.md) needed measurement rather than
/// another theory, and it will be wanted again if the bug resurfaces.
class PlasterBridgeViewController: CAPBridgeViewController {

    override func webView(with frame: CGRect, configuration: WKWebViewConfiguration) -> WKWebView {
        let webView = super.webView(with: frame, configuration: configuration)
        webView.scrollView.bouncesZoom = false
        return webView
    }

#if DEBUG
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        DispatchQueue.main.asyncAfter(deadline: .now() + 8.0) { [weak self] in self?.stress(0) }
    }

    private func stress(_ iter: Int) {
        guard iter < 12 else { NSLog("[STRESS] DONE"); return }
        guard let wv = self.webView else { NSLog("[STRESS] iter=\(iter) webView NIL"); return }
        let js = """
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        const count = () => ({ imgs: document.images.length, nodes: document.getElementsByTagName('*').length });
        const fps = async (ms) => {
          let n = 0, stop = false; const t0 = performance.now();
          const tick = () => { n++; if (!stop) requestAnimationFrame(tick); };
          requestAnimationFrame(tick); await sleep(ms); stop = true;
          return Math.round(n / ((performance.now() - t0) / 1000));
        };
        const lag = async () => {
          let worst = 0;
          for (let i = 0; i < 20; i++) {
            const t0 = performance.now();
            await new Promise(r => setTimeout(r, 0));
            worst = Math.max(worst, performance.now() - t0);
          }
          return Math.round(worst);
        };
        const navLatency = async (target) => {
          const el = document.querySelector('[data-tour="nav-' + target + '"]');
          if (!el) return -1;
          const from = location.pathname;
          const t0 = performance.now();
          el.click();
          for (let i = 0; i < 240; i++) {
            await sleep(25);
            if (location.pathname !== from) return Math.round(performance.now() - t0);
          }
          return -2;
        };
        const navReach = () => {
          let bad = [];
          document.querySelectorAll('[data-tour^="nav-"]').forEach(el => {
            const r = el.getBoundingClientRect();
            const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            if (!(hit && (el === hit || el.contains(hit)))) bad.push(el.getAttribute('data-tour'));
          });
          return bad;
        };
        const rep = {};
        if (location.pathname !== '/') { const w = document.querySelector('[data-tour="nav-/"]'); if (w) { w.click(); await sleep(1200); } }
        const btn = document.querySelector('[aria-label="Open search"]');
        if (btn) { btn.click(); await sleep(400); }
        const input = document.querySelector('input[placeholder^="Search events"]');
        if (input) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          setter.call(input, String.fromCharCode(97 + Math.floor(Math.random() * 26)));
          input.dispatchEvent(new Event('input', { bubbles: true }));
          let last = -1, stable = 0;
          for (let i = 0; i < 60; i++) {
            await sleep(600);
            const c = count().imgs;
            if (c === last) { stable++; if (stable >= 3) break; } else stable = 0;
            last = c;
          }
          setter.call(input, '');
          input.dispatchEvent(new Event('input', { bubbles: true }));
          await sleep(500);
        }
        const sc = document.querySelector('.scroll-momentum');
        if (sc) { for (let i = 0; i < 40; i++) { sc.scrollTop = Math.random() * sc.scrollHeight; await sleep(40); } }
        rep.c = count();
        rep.fps = await fps(1500);
        rep.lagMs = await lag();
        rep.toMap = await navLatency('/map');
        await sleep(1500);
        rep.toWall = await navLatency('/');
        await sleep(800);
        rep.navUnreachable = navReach();
        rep.ageS = Math.round(performance.now() / 1000);
        return JSON.stringify(rep);
        """
        wv.callAsyncJavaScript(js, arguments: [:], in: nil, in: .page) { [weak self] result in
            switch result {
            case .success(let v): NSLog("[STRESS] iter=%d %@", iter, String(describing: v))
            case .failure(let e): NSLog("[STRESS] iter=%d FAILED %@", iter, e.localizedDescription)
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { self?.stress(iter + 1) }
        }
    }
#endif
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

