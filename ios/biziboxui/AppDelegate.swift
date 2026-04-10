import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import RNBootSplash
import Firebase
import BackgroundTasks

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ReactNativeDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    let delegate = ReactNativeDelegate()
    let factory = RCTReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    configureFirebaseForTarget()

    reactNativeDelegate = delegate
    reactNativeFactory = factory

    window = UIWindow(frame: UIScreen.main.bounds)
    factory.startReactNative(
      withModuleName: "biziboxui",
      in: window,
      launchOptions: launchOptions
    )

    return true
  }

  func application(_ application: UIApplication,
                   handleEventsForBackgroundURLSession identifier: String,
                   completionHandler: @escaping () -> Void) {
    if identifier == BackgroundUploaderManager.sessionIdentifier {
      BackgroundUploaderManager.shared.setBackgroundCompletionHandler(completionHandler)
    } else {
      completionHandler()
    }
    
  }
}

private extension AppDelegate {
  func configureFirebaseForTarget() {
    if FirebaseApp.app() != nil { return }

    let targetName = (Bundle.main.object(forInfoDictionaryKey: "CFBundleName") as? String) ?? ""

    let plistBaseName: String
    if targetName == "BiziboxUI_DEV" {
      plistBaseName = "GoogleService-Info-Dev"
    } else if targetName == "BiziboxUI" {
      plistBaseName = "GoogleService-Info-Prod"
    } else {
      plistBaseName = "GoogleService-Info-Prod"
    }

    guard
      let path = Bundle.main.path(forResource: plistBaseName, ofType: "plist"),
      let options = FirebaseOptions(contentsOfFile: path)
    else {
      assertionFailure("Firebase: \(plistBaseName).plist לא נמצא בבאנדל")
      return
    }

    FirebaseApp.configure(options: options)
    print("✅ Firebase configured with \(plistBaseName).plist for target \(targetName)")
  }
}

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    self.bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }

  override func customize(_ rootView: RCTRootView) {
    super.customize(rootView)
    RNBootSplash.initWithStoryboard("BootSplash", rootView: rootView)
  }
}
