import Foundation
import MobileCoreServices
import UIKit

final class BackgroundUploaderManager: NSObject,
                                       URLSessionDelegate,
                                       URLSessionTaskDelegate,
                                       URLSessionDataDelegate {

  static let shared = BackgroundUploaderManager()

  static let sessionIdentifier: String = {
    let b = Bundle.main.bundleIdentifier ?? "com.biziboxapp"
    return "\(b).backgroundupload"
  }()


  private lazy var backgroundSession: URLSession = {
    let c = URLSessionConfiguration.background(withIdentifier: Self.sessionIdentifier)
    c.isDiscretionary = false
    c.sessionSendsLaunchEvents = true
    c.httpMaximumConnectionsPerHost = 8

    c.timeoutIntervalForRequest = 60
    c.timeoutIntervalForResource = 300
    if #available(iOS 11.0, *) {
      c.waitsForConnectivity = false
    }

    return URLSession(configuration: c, delegate: self, delegateQueue: nil)
  }()

  private lazy var foregroundSession: URLSession = {
    let c = URLSessionConfiguration.default
    c.httpMaximumConnectionsPerHost = 8

    c.timeoutIntervalForRequest = 60
    c.timeoutIntervalForResource = 300
    if #available(iOS 11.0, *) {
      c.waitsForConnectivity = false
    }

    return URLSession(configuration: c, delegate: self, delegateQueue: nil)
  }()

  private func appStateSafe() -> UIApplication.State {
    if Thread.isMainThread {
      return UIApplication.shared.applicationState
    }
    var state: UIApplication.State = .inactive
    DispatchQueue.main.sync {
      state = UIApplication.shared.applicationState
    }
    return state
  }

  private func chooseSession() -> URLSession {
    return (appStateSafe() == .active) ? foregroundSession : backgroundSession
  }


  var eventSink: ((_ event: String, _ payload: [String: Any]) -> Void)?
  private var completionHandler: (() -> Void)?

  private var taskMap = [Int: String]()
  private var taskMeta = [Int: [String: Any]]()

  private var lastPctByUploadId = [String: Int]()


  private func emit(_ ev: BackgroundUploader.Event, _ payload: [String: Any]) {
    eventSink?(ev.name, payload)
  }

  private func log(_ uploadId: String, _ msg: String, extra: [String: Any] = [:]) {
    print("[BGUpload][\(uploadId)] \(msg) \(extra)")
  }


  func enqueue(optionsJson: String) {
    guard
      let data = optionsJson.data(using: .utf8),
      let opts = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
    else {
      emit(.error, ["uploadId": UUID().uuidString, "message": "Invalid JSON"])
      return
    }

    let uploadId =
      (opts["uploadId"] as? String) ??
      (opts["clientUploadId"] as? String) ??
      UUID().uuidString

    lastPctByUploadId[uploadId] = 0

    guard let urlStr = opts["url"] as? String,
          let url = URL(string: urlStr) else {
      emit(.error, ["uploadId": uploadId, "message": "Invalid URL"])
      return
    }

    let rawPath = (opts["path"] as? String) ?? (opts["filePath"] as? String)
    guard let path = rawPath else {
      emit(.error, ["uploadId": uploadId, "message": "Missing path"])
      return
    }

    let fileURL = Self.normalizeLocalURL(path)

    do {
      let info = try Self.fileInfo(for: fileURL.absoluteString)
      if (info["exists"] as? Bool) != true {
        emit(.error, ["uploadId": uploadId, "message": "File not found", "path": fileURL.path])
        return
      }
      if (info["isDirectory"] as? Bool) == true {
        emit(.error, ["uploadId": uploadId, "message": "Path is a directory", "path": fileURL.path])
        return
      }
      log(uploadId, "file ok", extra: info)
    } catch {
      emit(.error, ["uploadId": uploadId, "message": error.localizedDescription, "path": fileURL.path])
      return
    }

    let method = (opts["method"] as? String) ?? "POST"

    var headers: [String: String] = [:]
    if let hAny = opts["headers"] as? [String: Any] {
      hAny.forEach { headers[$0.key] = ($0.value as? String) ?? String(describing: $0.value) }
    } else if let hStr = opts["headers"] as? [String: String] {
      headers = hStr
    }

    let useUtf8Charset = (opts["useUtf8Charset"] as? Bool) ?? false
    let multipart = !((opts["type"] as? String)?.lowercased() == "raw")
    let timeoutSec = (opts["timeout"] as? NSNumber)?.doubleValue

    var req = URLRequest(url: url)
    req.httpMethod = method
    if let t = timeoutSec, t > 0 {
      req.timeoutInterval = t
    }

    headers.forEach { req.addValue($0.value, forHTTPHeaderField: $0.key) }

    let task: URLSessionUploadTask
    var contentTypeApplied = ""

    if multipart {
      log(uploadId, "reject multipart (not supported)", extra: ["url": urlStr, "path": fileURL.path])
      emit(.error, ["uploadId": uploadId, "message": "Multipart not supported"])
      return
    } else {
      var ct = headers["Content-Type"] ?? "application/octet-stream"
      if useUtf8Charset && !ct.lowercased().contains("charset=") {
        ct += "; charset=utf-8"
      }
      contentTypeApplied = ct
      req.setValue(ct, forHTTPHeaderField: "Content-Type")

      let chosen = chooseSession()
      task = chosen.uploadTask(with: req, fromFile: fileURL)

      log(uploadId, "session chosen", extra: [
        "appState": "\(appStateSafe().rawValue)",
        "chosen": (chosen === foregroundSession ? "foreground(default)" : "background"),
        "url": urlStr
      ])
    }

    task.taskDescription = uploadId
    taskMap[task.taskIdentifier] = uploadId

    taskMeta[task.taskIdentifier] = [
      "url": urlStr,
      "method": method,
      "path": fileURL.path,
      "contentType": contentTypeApplied,
      "timeout": timeoutSec ?? 0,
      "headersKeys": Array(headers.keys)
    ]

    log(uploadId, "start upload", extra: [
      "url": urlStr,
      "method": method,
      "headersKeys": Array(headers.keys),
      "contentType": contentTypeApplied,
      "path": fileURL.path,
      "timeout": timeoutSec ?? 0
    ])

    task.resume()
    emit(.progress, ["uploadId": uploadId, "progress": 0, "sent": 0, "expected": 0])
  }

  func urlSession(_ session: URLSession,
                  task: URLSessionTask,
                  didSendBodyData bytesSent: Int64,
                  totalBytesSent: Int64,
                  totalBytesExpectedToSend: Int64) {

    let id = taskMap[task.taskIdentifier] ?? "unknown"

    let expectedFromCallback = totalBytesExpectedToSend
    let expectedFromTask = task.countOfBytesExpectedToSend
    let expected = expectedFromCallback > 0
      ? expectedFromCallback
      : (expectedFromTask > 0 ? expectedFromTask : 0)

    if expected == 0 {
      return
    }

    var pct = Int(round(Double(totalBytesSent) * 100.0 / Double(expected)))
    if pct < 0 { pct = 0 }
    if pct > 100 { pct = 100 }

    let last = lastPctByUploadId[id] ?? 0
    if pct < last { pct = last }
    lastPctByUploadId[id] = pct

    emit(.progress, [
      "uploadId": id,
      "progress": pct,
      "sent": totalBytesSent,
      "expected": expected
    ])

    if pct >= 100 {
      log(id, "sent 100% (waiting for server response)", extra: [
        "sent": totalBytesSent,
        "expected": expected
      ])
    }
  }

  func urlSession(_ session: URLSession,
                  task: URLSessionTask,
                  didFinishCollecting metrics: URLSessionTaskMetrics) {

    let id = taskMap[task.taskIdentifier] ?? "unknown"
    let last = metrics.transactionMetrics.last

    log(id, "metrics", extra: [
      "protocol": last?.networkProtocolName ?? "",
      "fetchType": "\(String(describing: last?.resourceFetchType))",
      "responseReceived": (last?.response != nil),
      "sent": task.countOfBytesSent,
      "expected": task.countOfBytesExpectedToSend
    ])
  }

  func urlSession(_ session: URLSession,
                  task: URLSessionTask,
                  didCompleteWithError error: Error?) {

    let id = taskMap[task.taskIdentifier] ?? "unknown"
    let meta = taskMeta[task.taskIdentifier] ?? [:]

    taskMap.removeValue(forKey: task.taskIdentifier)
    taskMeta.removeValue(forKey: task.taskIdentifier)
    lastPctByUploadId.removeValue(forKey: id)

    let status = (task.response as? HTTPURLResponse)?.statusCode ?? 0

    if let e = error as NSError? {
      if e.domain == NSURLErrorDomain, e.code == NSURLErrorCancelled {
        emit(.cancelled, ["uploadId": id])
        return
      }

      let payload: [String: Any] = [
        "uploadId": id,
        "domain": e.domain,
        "code": e.code,
        "message": e.localizedDescription,
        "status": status
      ].merging(meta) { $1 }

      log(id, "completed with error", extra: payload)
      emit(.error, payload)
      return
    }

    let payload: [String: Any] = [
      "uploadId": id,
      "status": status
    ].merging(meta) { $1 }

    log(id, "completed", extra: payload)
    emit(.completed, payload)
  }

  func urlSessionDidFinishEvents(forBackgroundURLSession session: URLSession) {
    completionHandler?()
    completionHandler = nil
  }



  func cancel(uploadId: String, completion: @escaping (Bool, String?) -> Void) {
    backgroundSession.getAllTasks { bgTasks in
      self.foregroundSession.getAllTasks { fgTasks in
        let all = bgTasks + fgTasks
        let found = all.first { t in
          let id = self.taskMap[t.taskIdentifier]
          return id == uploadId
        }
        found?.cancel()
        completion(found != nil, found == nil ? "not found" : nil)
      }
    }
  }

  func stopAll(completion: @escaping (Bool, String?) -> Void) {
    let group = DispatchGroup()

    group.enter()
    backgroundSession.getAllTasks { tasks in
      tasks.forEach { $0.cancel() }
      group.leave()
    }

    group.enter()
    foregroundSession.getAllTasks { tasks in
      tasks.forEach { $0.cancel() }
      group.leave()
    }

    group.notify(queue: .main) {
      completion(true, nil)
    }
  }

  func setBackgroundCompletionHandler(_ h: @escaping () -> Void) {
    completionHandler = h
  }


  static func normalizeLocalURL(_ raw: String) -> URL {
    raw.hasPrefix("file://") ? URL(string: raw)! : URL(fileURLWithPath: raw)
  }

  static func fileInfo(for path: String) throws -> [String: Any] {
    let u = normalizeLocalURL(path)
    var isDir: ObjCBool = false
    let exists = FileManager.default.fileExists(atPath: u.path, isDirectory: &isDir)
    var out: [String: Any] = [
      "path": u.path,
      "exists": exists,
      "isDirectory": isDir.boolValue
    ]
    if exists {
      let a = try FileManager.default.attributesOfItem(atPath: u.path)
      out["size"] = (a[.size] as? NSNumber)?.int64Value ?? 0
    }
    return out
  }
}
