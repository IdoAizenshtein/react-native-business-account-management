import Foundation
import React

@objc(BackgroundUploader)
class BackgroundUploader: RCTEventEmitter {

  static let prefix = "backgroundUpload_"

  enum Event: String {
    case progress, error, completed, cancelled
    var name: String { "\(BackgroundUploader.prefix)\(rawValue)" }
  }

  private let manager = BackgroundUploaderManager.shared

  override static func requiresMainQueueSetup() -> Bool { false }

  override func supportedEvents() -> [String]! {
    [Event.progress.name, Event.error.name, Event.completed.name, Event.cancelled.name]
  }

  override init() {
    super.init()
    manager.eventSink = { [weak self] event, payload in
      self?.sendEvent(withName: event, body: payload)
    }
  }

  @objc(startUploadInService:resolver:rejecter:)
  func startUploadInService(_ optionsJson: NSString,
                            resolver: RCTPromiseResolveBlock,
                            rejecter: RCTPromiseRejectBlock) {
    manager.enqueue(optionsJson: optionsJson as String)
    resolver(true)
  }

  @objc(cancelUpload:resolver:rejecter:)
  func cancelUpload(_ uploadId: NSString,
                    resolver: @escaping RCTPromiseResolveBlock,
                    rejecter: @escaping RCTPromiseRejectBlock) {
    manager.cancel(uploadId: uploadId as String) { ok, err in
      ok ? resolver(true) : rejecter("E_CANCEL", err ?? "cancel failed", nil)
    }
  }

  @objc(stopAllUploads:rejecter:)
  func stopAllUploads(_ resolver: @escaping RCTPromiseResolveBlock,
                      rejecter: @escaping RCTPromiseRejectBlock) {
    manager.stopAll { ok, err in
      ok ? resolver(true) : rejecter("E_STOP_ALL", err ?? "stop failed", nil)
    }
  }

  @objc(getFileInfo:resolver:rejecter:)
  func getFileInfo(_ path: NSString,
                   resolver: RCTPromiseResolveBlock,
                   rejecter: RCTPromiseRejectBlock) {
    do {
      resolver(try BackgroundUploaderManager.fileInfo(for: path as String))
    } catch {
      rejecter("E_FILEINFO", error.localizedDescription, error)
    }
  }

  @objc(handleEventsForBackgroundURLSession:)
  func handleEventsForBackgroundURLSession(_ identifier: NSString) {}
}