//  Zoi — the macOS app.
//
//  A native window around the same web app that runs on the website. It adds
//  three things a browser can't do well: your data saved to a real file on
//  this Mac, native Save/Open panels for backups, and reminders that arrive
//  even when Zoi is closed.
//
//  THE ADDRESS AND THE BUNDLE ID NEVER CHANGE
//  ------------------------------------------
//  The page is served from `zoi://app` through a custom URL scheme. `file://`
//  pages get no real origin in WebKit, so browser storage wouldn't persist.
//  A custom scheme gets a stable origin, and the browser storage is filed
//  under that origin inside this app's container (decided by the bundle id).
//  Change either and Zoi starts empty, as if freshly installed. The data file
//  in ~/Documents/Zoi would still bring everything back, but treat both
//  values as permanent.

import AppKit
import WebKit
import UserNotifications
import UniformTypeIdentifiers

enum Scheme {
    static let name = "zoi"
    static let host = "app"
    static var start: URL { URL(string: "\(name)://\(host)/index.html")! }
}

// MARK: - Serving the bundled web app

/// Serves `Resources/web` over `zoi://app`. Every task is tracked, because
/// WebKit throws an uncatchable exception if a stopped task is completed.
final class BundleSchemeHandler: NSObject, WKURLSchemeHandler {
    private let root: URL
    private var live = Set<ObjectIdentifier>()
    private let lock = NSLock()

    init(root: URL) { self.root = root.standardizedFileURL; super.init() }

    private func isLive(_ t: WKURLSchemeTask) -> Bool { lock.lock(); defer { lock.unlock() }; return live.contains(ObjectIdentifier(t)) }
    private func forget(_ t: WKURLSchemeTask) { lock.lock(); live.remove(ObjectIdentifier(t)); lock.unlock() }

    private static let types: [String: String] = [
        "html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8",
        "css": "text/css; charset=utf-8", "json": "application/json; charset=utf-8",
        "webmanifest": "application/manifest+json", "svg": "image/svg+xml",
        "png": "image/png", "jpg": "image/jpeg", "ico": "image/x-icon",
        "woff2": "font/woff2", "woff": "font/woff", "txt": "text/plain; charset=utf-8",
    ]

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        lock.lock(); live.insert(ObjectIdentifier(task)); lock.unlock()
        guard let url = task.request.url else { return fail(task, URLError(.badURL)) }
        var path = url.path
        if path.isEmpty || path == "/" { path = "/index.html" }
        // There is no server inside the app; /api must never fall back to the page.
        if path.hasPrefix("/api/") { return fail(task, URLError(.fileDoesNotExist)) }

        let target = root.appendingPathComponent(String(path.dropFirst())).standardizedFileURL
        guard target.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: target) else {
            return fail(task, URLError(.fileDoesNotExist))
        }
        let mime = Self.types[target.pathExtension.lowercased()] ?? "application/octet-stream"
        let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: [
            "Content-Type": mime,
            "Content-Length": String(data.count),
            // Everything is bundled; nothing may reach the network.
            "Content-Security-Policy":
                "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
                "img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self';",
        ])!
        guard isLive(task) else { return }; task.didReceive(response)
        guard isLive(task) else { return }; task.didReceive(data)
        guard isLive(task) else { return }; task.didFinish(); forget(task)
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) { forget(task) }

    private func fail(_ task: WKURLSchemeTask, _ error: Error) {
        guard isLive(task) else { return }
        task.didFailWithError(error); forget(task)
    }
}

// MARK: - The data file

/// Where Zoi keeps your data as a plain JSON file. Defaults to ~/Documents/Zoi;
/// Settings can move it, for example into iCloud Drive so other Macs share it.
/// The previous version is always kept beside the current one.
final class DataFolder {
    static let fileName = "Zoi Data.json"
    static let previousName = "Zoi Data (previous).json"
    private let key = "dataFolderPath"
    private let override = ProcessInfo.processInfo.environment["ZOI_DATA_DIR"]

    var dir: URL {
        if let p = UserDefaults.standard.string(forKey: key) { return URL(fileURLWithPath: p, isDirectory: true) }
        if let o = override { return URL(fileURLWithPath: o, isDirectory: true) }   // self-test default
        return FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("Zoi", isDirectory: true)
    }
    var file: URL { dir.appendingPathComponent(Self.fileName) }

    func set(_ url: URL) { UserDefaults.standard.set(url.path, forKey: key) }

    /// nil when there is no file yet. Throws when a file exists but can't be read,
    /// which the page treats as "unknown", never as "empty".
    func read() throws -> String? {
        let fm = FileManager.default
        if !fm.fileExists(atPath: file.path) {
            // iCloud Drive keeps a ".Zoi Data.json.icloud" stand-in until the real file
            // downloads. Saying "no file" then would let this Mac overwrite your data.
            let placeholder = dir.appendingPathComponent("." + Self.fileName + ".icloud")
            if fm.fileExists(atPath: placeholder.path) {
                try? fm.startDownloadingUbiquitousItem(at: file)
                throw NSError(domain: "Zoi", code: 1, userInfo: [NSLocalizedDescriptionKey: "iCloud is still downloading your data file"])
            }
            return nil
        }
        return try String(contentsOf: file, encoding: .utf8)
    }

    func write(_ text: String) throws {
        let fm = FileManager.default
        try fm.createDirectory(at: dir, withIntermediateDirectories: true)
        let tmp = dir.appendingPathComponent(".Zoi Data.tmp")
        try text.write(to: tmp, atomically: false, encoding: .utf8)
        if fm.fileExists(atPath: file.path) {
            let prev = dir.appendingPathComponent(Self.previousName)
            try? fm.removeItem(at: prev)
            try? fm.copyItem(at: file, to: prev)
            _ = try fm.replaceItemAt(file, withItemAt: tmp)
        } else {
            try fm.moveItem(at: tmp, to: file)
        }
    }

    func modified() -> Double? {
        guard let d = (try? FileManager.default.attributesOfItem(atPath: file.path))?[.modificationDate] as? Date else { return nil }
        return d.timeIntervalSince1970 * 1000
    }
}

/// `url.path` inside a `[String: Any]` literal can resolve to a method; this can't.
func pathOf(_ url: URL) -> String { url.path }

/// A JSON-friendly optional: the value, or NSNull.
func orNull(_ v: Any?) -> Any { v ?? NSNull() }

func tilde(_ path: String) -> String {
    let home = NSHomeDirectory()
    return path.hasPrefix(home) ? "~" + path.dropFirst(home.count) : path
}

// MARK: - Reminder banner
//
// macOS only lets apps signed with an Apple Developer ID use the system
// notification centre. Until Zoi is signed that way, reminders appear as
// Zoi's own small banner in the top-right corner, with a sound. When the
// system allows notifications, those are used instead, and they arrive
// even when Zoi isn't running.

final class Banner: NSObject {
    private static var open: [NSPanel] = []
    static var count: Int { open.filter { $0.isVisible }.count }

    static func show(title: String, body: String, onClick: @escaping () -> Void, snapshotTo: URL? = nil) {
        let w: CGFloat = 360, h: CGFloat = 84, gap: CGFloat = 10
        guard let screen = NSScreen.main else { return }
        let vf = screen.visibleFrame
        let y = vf.maxY - h - 12 - CGFloat(open.filter { $0.isVisible }.count) * (h + gap)
        let panel = NSPanel(contentRect: NSRect(x: vf.maxX - w - 12, y: y, width: w, height: h),
                            styleMask: [.nonactivatingPanel, .borderless], backing: .buffered, defer: false)
        panel.level = .statusBar
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = true
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]

        let bg = NSVisualEffectView(frame: NSRect(x: 0, y: 0, width: w, height: h))
        bg.material = .hudWindow; bg.state = .active; bg.appearance = NSAppearance(named: .darkAqua)
        bg.wantsLayer = true; bg.layer?.cornerRadius = 16; bg.layer?.masksToBounds = true
        bg.layer?.borderWidth = 1; bg.layer?.borderColor = NSColor(white: 1, alpha: 0.12).cgColor

        let icon = NSImageView(frame: NSRect(x: 14, y: (h - 44) / 2, width: 44, height: 44))
        icon.image = NSApp.applicationIconImage
        let t = NSTextField(labelWithString: title)
        t.font = .boldSystemFont(ofSize: 13.5); t.textColor = .white; t.lineBreakMode = .byTruncatingTail
        t.frame = NSRect(x: 70, y: h - 36, width: w - 84, height: 18)
        let b = NSTextField(wrappingLabelWithString: body)
        b.font = .systemFont(ofSize: 12); b.textColor = NSColor(white: 1, alpha: 0.72); b.maximumNumberOfLines = 2
        b.frame = NSRect(x: 70, y: 12, width: w - 84, height: 34)
        let button = NSButton(frame: bg.bounds); button.isBordered = false; button.title = ""; button.isTransparent = true
        let target = ClickTarget { panel.orderOut(nil); onClick() }
        button.target = target; button.action = #selector(ClickTarget.fire)
        objc_setAssociatedObject(panel, "target", target, .OBJC_ASSOCIATION_RETAIN)
        [icon, t, b, button].forEach { bg.addSubview($0) }
        panel.contentView = bg

        if let url = snapshotTo, let rep = bg.bitmapImageRepForCachingDisplay(in: bg.bounds) {
            bg.cacheDisplay(in: bg.bounds, to: rep)
            try? rep.representation(using: .png, properties: [:])?.write(to: url)
        }
        open.append(panel)
        panel.alphaValue = 0
        panel.orderFrontRegardless()
        NSAnimationContext.runAnimationGroup { $0.duration = 0.25; panel.animator().alphaValue = 1 }
        NSSound(named: "Glass")?.play()
        DispatchQueue.main.asyncAfter(deadline: .now() + 14) {
            NSAnimationContext.runAnimationGroup({ $0.duration = 0.4; panel.animator().alphaValue = 0 },
                                                 completionHandler: { panel.orderOut(nil); open.removeAll { $0 === panel } })
        }
    }
}

final class ClickTarget: NSObject {
    let action: () -> Void
    init(_ a: @escaping () -> Void) { action = a }
    @objc func fire() { action() }
}

// MARK: - The application

final class Controller: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate,
                        WKUIDelegate, WKScriptMessageHandlerWithReply, UNUserNotificationCenterDelegate {

    private var window: NSWindow!
    private var web: WKWebView!
    private let folder = DataFolder()
    private let env = ProcessInfo.processInfo.environment
    private var selftest: URL? { env["ZOI_SELFTEST_DIR"].map { URL(fileURLWithPath: $0, isDirectory: true) } }
    private var terminating = false
    private var timers: [Timer] = []
    private var statusItem: NSStatusItem?
    private var keepRunning: Bool {
        get { UserDefaults.standard.object(forKey: "keepRunningInMenuBar") as? Bool ?? true }
        set { UserDefaults.standard.set(newValue, forKey: "keepRunningInMenuBar") }
    }

    func applicationDidFinishLaunching(_ note: Notification) {
        NSApp.appearance = NSAppearance(named: .darkAqua)
        UNUserNotificationCenter.current().delegate = self

        let config = WKWebViewConfiguration()
        let webRoot = Bundle.main.resourceURL!.appendingPathComponent("web")
        config.setURLSchemeHandler(BundleSchemeHandler(root: webRoot), forURLScheme: Scheme.name)
        config.websiteDataStore = .default()
        config.preferences.setValue(true, forKey: "developerExtrasEnabled")

        // Errors from before the app's own code runs, for the self-test report.
        let catcher = "window.__zoiErrors=[];"
            + "addEventListener('error',e=>__zoiErrors.push(String(e.message)+' @'+(e.filename||'')+':'+(e.lineno||0)));"
            + "addEventListener('unhandledrejection',e=>__zoiErrors.push('rejection: '+String(e.reason)));"
            + "addEventListener('securitypolicyviolation',e=>__zoiErrors.push('csp: '+e.violatedDirective+' <- '+e.blockedURI));"
        config.userContentController.addUserScript(WKUserScript(source: catcher, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.userContentController.addUserScript(WKUserScript(source: bridgeScript(), injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "zoi")

        web = WKWebView(frame: NSRect(x: 0, y: 0, width: 1440, height: 900), configuration: config)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsBackForwardNavigationGestures = false
        web.setValue(false, forKey: "drawsBackground")

        window = NSWindow(contentRect: web.frame, styleMask: [.titled, .closable, .miniaturizable, .resizable],
                          backing: .buffered, defer: false)
        window.title = "Zoi"
        window.backgroundColor = NSColor(srgbRed: 2/255, green: 4/255, blue: 9/255, alpha: 1)
        window.titlebarAppearsTransparent = true
        window.contentView = web
        window.minSize = NSSize(width: 980, height: 640)
        window.delegate = self
        window.setFrameAutosaveName("ZoiMain")
        if !window.setFrameUsingName("ZoiMain") { window.center() }

        buildMenu()
        buildStatusItem()
        if selftest != nil { window.orderFrontRegardless() }
        else { window.makeKeyAndOrderFront(nil); NSApp.activate(ignoringOtherApps: true) }
        web.load(URLRequest(url: Scheme.start))
    }

    /// The bridge the page uses (`window.zoiDesktop`). The data file's text at
    /// launch is handed over up front, so the first screen already has your data.
    private func bridgeScript() -> String {
        var boot = "null"
        if let text = try? folder.read(),
           let json = try? JSONSerialization.data(withJSONObject: [text]),
           let lit = String(data: json, encoding: .utf8) { boot = "(\(lit))[0]" }
        return """
        (() => {
          const call = (op, args) => window.webkit.messageHandlers.zoi.postMessage(Object.assign({ op }, args || {}));
          window.zoiDesktop = {
            platform: 'darwin', shell: 'mac',
            bootFile: \(boot),
            read:       () => call('read'),
            write:      (text) => call('write', { text: String(text) }),
            info:       () => call('info'),
            reveal:     () => call('reveal'),
            chooseFolder: () => call('chooseFolder'),
            saveAs:     (name, text) => call('saveAs', { name: String(name), text: String(text) }),
            openFile:   () => call('openFile'),
            schedule:   (items) => call('schedule', { items: JSON.stringify(items || []) }),
            notifyStatus:  () => call('notifyStatus'),
            notifyRequest: () => call('notifyRequest'),
            _test: (op, args) => call(op, args)
          };
          document.addEventListener('DOMContentLoaded', () => document.documentElement.classList.add('mac-app'));
        })();
        """
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ app: NSApplication) -> Bool { !keepRunning }

    // Closing the window keeps Zoi running in the menu bar, so reminders still
    // come. The Dock icon goes away until the window is opened again.
    func windowShouldClose(_ sender: NSWindow) -> Bool {
        guard keepRunning, selftest == nil else { return true }
        web.evaluateJavaScript("window.Store && Store.flushNow()", completionHandler: nil)
        window.orderOut(nil)
        NSApp.setActivationPolicy(.accessory)
        if !UserDefaults.standard.bool(forKey: "shownMenuBarHint") {
            UserDefaults.standard.set(true, forKey: "shownMenuBarHint")
            Banner.show(title: "Zoi is still here", body: "It stays in the menu bar so your reminders arrive. Quit it from there.", onClick: { [weak self] in self?.showMain() })
        }
        return false
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        if !flag { showMain() }
        return true
    }

    @objc func showMain() {
        NSApp.setActivationPolicy(.regular)
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    @objc private func toggleKeepRunning(_ sender: NSMenuItem) {
        keepRunning.toggle(); sender.state = keepRunning ? .on : .off
    }

    private func buildStatusItem() {
        let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        let star = NSImage(size: NSSize(width: 18, height: 18), flipped: false) { r in
            let p = NSBezierPath(); let c = NSPoint(x: r.midX, y: r.midY); let R: CGFloat = 8, k: CGFloat = 0.28
            p.move(to: NSPoint(x: c.x, y: c.y + R))
            p.curve(to: NSPoint(x: c.x + R, y: c.y), controlPoint1: NSPoint(x: c.x + R * k * 0.4, y: c.y + R * k), controlPoint2: NSPoint(x: c.x + R * k, y: c.y + R * k * 0.4))
            p.curve(to: NSPoint(x: c.x, y: c.y - R), controlPoint1: NSPoint(x: c.x + R * k, y: c.y - R * k * 0.4), controlPoint2: NSPoint(x: c.x + R * k * 0.4, y: c.y - R * k))
            p.curve(to: NSPoint(x: c.x - R, y: c.y), controlPoint1: NSPoint(x: c.x - R * k * 0.4, y: c.y - R * k), controlPoint2: NSPoint(x: c.x - R * k, y: c.y - R * k * 0.4))
            p.curve(to: NSPoint(x: c.x, y: c.y + R), controlPoint1: NSPoint(x: c.x - R * k, y: c.y + R * k * 0.4), controlPoint2: NSPoint(x: c.x - R * k * 0.4, y: c.y + R * k))
            NSColor.black.setFill(); p.fill(); return true
        }
        star.isTemplate = true
        item.button?.image = star
        item.button?.toolTip = "Zoi"
        let menu = NSMenu()
        let open = NSMenuItem(title: "Open Zoi", action: #selector(showMain), keyEquivalent: "")
        open.target = self
        menu.addItem(open)
        menu.addItem(.separator())
        let keep = NSMenuItem(title: "Keep Running When Window Closes", action: #selector(toggleKeepRunning(_:)), keyEquivalent: "")
        keep.target = self; keep.state = keepRunning ? .on : .off
        menu.addItem(keep)
        menu.addItem(.separator())
        menu.addItem(NSMenuItem(title: "Quit Zoi", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"))
        item.menu = menu
        statusItem = item
    }

    /// Push the last change to the data file before quitting.
    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        if terminating || web == nil { return .terminateNow }
        terminating = true
        var answered = false
        let finish = { if !answered { answered = true; NSApp.reply(toApplicationShouldTerminate: true) } }
        web.callAsyncJavaScript("if (window.Store) await Store.flushNow(); return true;", arguments: [:], in: nil, in: .page) { _ in finish() }
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.5, execute: finish)
        return .terminateLater
    }

    // MARK: Bridge

    func userContentController(_ ucc: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard let body = message.body as? [String: Any], let op = body["op"] as? String else {
            return replyHandler(nil, "Malformed request")
        }
        do {
            switch op {
            case "read":
                replyHandler(["text": orNull(try folder.read())], nil)
            case "write":
                guard let text = body["text"] as? String else { return replyHandler(nil, "No content") }
                try folder.write(text)
                replyHandler(["ok": true, "savedAt": orNull(folder.modified())], nil)
            case "info":
                replyHandler(["file": pathOf(folder.file), "display": tilde(pathOf(folder.file)),
                              "dir": pathOf(folder.dir), "savedAt": orNull(folder.modified())], nil)
            case "reveal":
                if FileManager.default.fileExists(atPath: folder.file.path) { NSWorkspace.shared.activateFileViewerSelecting([folder.file]) }
                else { try? FileManager.default.createDirectory(at: folder.dir, withIntermediateDirectories: true); NSWorkspace.shared.open(folder.dir) }
                replyHandler(true, nil)
            case "chooseFolder":
                chooseFolder(replyHandler)
            case "saveAs":
                saveAs(name: body["name"] as? String ?? "Zoi Backup.json", text: body["text"] as? String ?? "", replyHandler)
            case "openFile":
                openFile(replyHandler)
            case "schedule":
                schedule(body["items"] as? String ?? "[]", replyHandler)
            case "notifyStatus":
                UNUserNotificationCenter.current().getNotificationSettings { s in
                    DispatchQueue.main.async { replyHandler(Self.statusName(s.authorizationStatus), nil) }
                }
            case "testBanner" where selftest != nil:
                Banner.show(title: body["title"] as? String ?? "Zoi", body: body["body"] as? String ?? "",
                            onClick: {}, snapshotTo: selftest!.appendingPathComponent("banner.png"))
                replyHandler(["visible": Banner.count], nil)
            case "bannerCount" where selftest != nil:
                replyHandler(["visible": Banner.count, "timers": timers.filter { $0.isValid }.count], nil)
            case "notifyRequest":
                UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { granted, error in
                    DispatchQueue.main.async { replyHandler(error.map { "error: \($0.localizedDescription)" } ?? (granted ? "granted" : "denied"), nil) }
                }
            default:
                replyHandler(nil, "Unknown operation \(op)")
            }
        } catch {
            replyHandler(nil, error.localizedDescription)
        }
    }

    private static func statusName(_ s: UNAuthorizationStatus) -> String {
        switch s {
        case .authorized, .provisional: return "granted"
        case .denied: return "denied"
        default: return "notDetermined"
        }
    }

    /// Self-test stand-in for the user's pick in a panel (never set in normal use).
    private var testPick: String? { env["ZOI_TEST_PICK"] }

    private func chooseFolder(_ reply: @escaping (Any?, String?) -> Void) {
        let done = { (url: URL) in
            try? FileManager.default.createDirectory(at: url, withIntermediateDirectories: true)
            self.folder.set(url)
            let text: String? = (try? self.folder.read()) ?? nil
            reply(["dir": pathOf(url), "display": tilde(pathOf(url)), "file": tilde(pathOf(self.folder.file)), "text": orNull(text)], nil)
        }
        if let p = testPick { return done(URL(fileURLWithPath: p, isDirectory: true)) }
        let panel = NSOpenPanel()
        panel.title = "Choose where Zoi saves your data"
        panel.message = "Pick a folder. A folder in iCloud Drive or Dropbox lets your other Macs share it."
        panel.canChooseDirectories = true; panel.canChooseFiles = false; panel.canCreateDirectories = true
        panel.directoryURL = folder.dir
        panel.beginSheetModal(for: window) { r in
            if r == .OK, let url = panel.url { done(url) } else { reply(NSNull(), nil) }
        }
    }

    private func saveAs(name: String, text: String, _ reply: @escaping (Any?, String?) -> Void) {
        let write = { (url: URL) in
            do { try text.write(to: url, atomically: true, encoding: .utf8); reply(["file": pathOf(url), "display": tilde(pathOf(url))], nil) }
            catch { reply(nil, error.localizedDescription) }
        }
        if let p = testPick { return write(URL(fileURLWithPath: p).appendingPathComponent(name)) }
        let panel = NSSavePanel()
        panel.title = "Back up your Zoi data"
        panel.nameFieldStringValue = name
        panel.allowedContentTypes = [.json]
        panel.directoryURL = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        panel.beginSheetModal(for: window) { r in
            if r == .OK, let url = panel.url { write(url) } else { reply(NSNull(), nil) }
        }
    }

    private func openFile(_ reply: @escaping (Any?, String?) -> Void) {
        let read = { (url: URL) in
            do { reply(["file": pathOf(url), "display": tilde(pathOf(url)), "text": try String(contentsOf: url, encoding: .utf8)], nil) }
            catch { reply(nil, error.localizedDescription) }
        }
        if let p = env["ZOI_TEST_OPEN"] { return read(URL(fileURLWithPath: p)) }
        let panel = NSOpenPanel()
        panel.title = "Upload a Zoi backup"
        panel.allowedContentTypes = [.json]
        panel.canChooseFiles = true; panel.canChooseDirectories = false
        panel.directoryURL = folder.dir
        panel.beginSheetModal(for: window) { r in
            if r == .OK, let url = panel.url { read(url) } else { reply(NSNull(), nil) }
        }
    }

    /// Replace every pending reminder with the page's list.
    /// Items: {id, title, body, at (ms since 1970)}. With notification permission
    /// they go to macOS (delivered even when Zoi isn't running); otherwise Zoi
    /// keeps its own timers and shows its banner while it's open or in the menu bar.
    private func schedule(_ json: String, _ reply: @escaping (Any?, String?) -> Void) {
        guard let data = json.data(using: .utf8),
              let raw = (try? JSONSerialization.jsonObject(with: data)) as? [[String: Any]] else { return reply(nil, "Bad list") }
        let now = Date().timeIntervalSince1970 * 1000
        let items = raw.prefix(60).compactMap { i -> (String, String, String, Date)? in
            guard let id = i["id"] as? String, let at = i["at"] as? Double, at > now else { return nil }
            return (id, i["title"] as? String ?? "Zoi", i["body"] as? String ?? "", Date(timeIntervalSince1970: at / 1000))
        }
        let center = UNUserNotificationCenter.current()
        center.getNotificationSettings { s in
            DispatchQueue.main.async {
                self.timers.forEach { $0.invalidate() }; self.timers = []
                center.removeAllPendingNotificationRequests()
                if s.authorizationStatus == .authorized || s.authorizationStatus == .provisional {
                    for (id, title, body, date) in items {
                        let c = UNMutableNotificationContent(); c.title = title; c.body = body; c.sound = .default
                        let comps = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: date)
                        center.add(UNNotificationRequest(identifier: id, content: c, trigger: UNCalendarNotificationTrigger(dateMatching: comps, repeats: false)))
                    }
                    return reply(["scheduled": items.count, "via": "system"], nil)
                }
                for (_, title, body, date) in items {
                    let timer = Timer(fire: date, interval: 0, repeats: false) { [weak self] _ in
                        Banner.show(title: title, body: body, onClick: { self?.showMain() })
                    }
                    RunLoop.main.add(timer, forMode: .common)
                    self.timers.append(timer)
                }
                reply(["scheduled": items.count, "via": "banner"], nil)
            }
        }
    }

    // Show reminders even while Zoi is the front app.
    func userNotificationCenter(_ c: UNUserNotificationCenter, willPresent n: UNNotification,
                                withCompletionHandler done: @escaping (UNNotificationPresentationOptions) -> Void) {
        done([.banner, .sound])
    }

    // MARK: Navigation, panels, external links

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url, url.scheme != Scheme.name else { return decisionHandler(.allow) }
        if ["http", "https", "mailto"].contains(url.scheme ?? "") { NSWorkspace.shared.open(url) }
        decisionHandler(.cancel)
    }

    func webView(_ webView: WKWebView, createWebViewWith c: WKWebViewConfiguration, for action: WKNavigationAction,
                 windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url, ["http", "https", "mailto"].contains(url.scheme ?? "") { NSWorkspace.shared.open(url) }
        return nil
    }

    // `<input type="file">` (the browser's own upload path)
    func webView(_ webView: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo,
                 completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.allowsMultipleSelection = p.allowsMultipleSelection
        panel.beginSheetModal(for: window) { r in completionHandler(r == .OK ? panel.urls : nil) }
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo,
                 completionHandler: @escaping () -> Void) {
        let a = NSAlert(); a.messageText = m; a.beginSheetModal(for: window) { _ in completionHandler() }
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo,
                 completionHandler: @escaping (Bool) -> Void) {
        let a = NSAlert(); a.messageText = m; a.addButton(withTitle: "OK"); a.addButton(withTitle: "Cancel")
        a.beginSheetModal(for: window) { completionHandler($0 == .alertFirstButtonReturn) }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if let dir = selftest { runSelftest(dir) }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }

    // MARK: Menu

    private func js(_ code: String) { window.makeKeyAndOrderFront(nil); web.evaluateJavaScript(code, completionHandler: nil) }
    @objc private func goSettings()   { js("App.go('settings')") }
    @objc private func newHabit()     { js("App.go('habits'); Habits.openEditor()") }
    @objc private func newTask()      { js("App.go('tasks'); Views.tasks.openEditor()") }
    @objc private func newNote()      { js("App.go('notes'); setTimeout(()=>{const b=document.getElementById('newNote'); if(b) b.click();},60)") }
    @objc private func backup()       { js("Views.settings.exportData()") }
    @objc private func upload()       { js("Views.settings.importData()") }
    @objc private func revealFile()   { js("zoiDesktop.reveal()") }
    @objc private func replayIntro()  { js("Intro.play()") }
    @objc private func reloadPage()   { web.reload() }
    @objc private func go(_ sender: NSMenuItem) { js("App.go('\(sender.representedObject as? String ?? "dashboard")')") }

    private func buildMenu() {
        let main = NSMenu()
        func submenu(_ title: String, _ items: [NSMenuItem]) {
            let holder = NSMenuItem(); let m = NSMenu(title: title)
            items.forEach { m.addItem($0) }; holder.submenu = m; main.addItem(holder)
        }
        func item(_ t: String, _ a: Selector?, _ k: String = "", _ mods: NSEvent.ModifierFlags = [.command], target: AnyObject? = nil) -> NSMenuItem {
            let i = NSMenuItem(title: t, action: a, keyEquivalent: k); i.keyEquivalentModifierMask = mods
            if let target = target { i.target = target } else if let a = a, responds(to: a) { i.target = self }
            return i
        }
        submenu("Zoi", [
            item("About Zoi", #selector(NSApplication.orderFrontStandardAboutPanel(_:)), target: NSApp),
            .separator(),
            item("Settings…", #selector(goSettings), ","),
            .separator(),
            item("Hide Zoi", #selector(NSApplication.hide(_:)), "h", target: NSApp),
            item("Hide Others", #selector(NSApplication.hideOtherApplications(_:)), "h", [.command, .option], target: NSApp),
            item("Show All", #selector(NSApplication.unhideAllApplications(_:)), target: NSApp),
            .separator(),
            item("Quit Zoi", #selector(NSApplication.terminate(_:)), "q", target: NSApp),
        ])
        submenu("File", [
            item("New Habit", #selector(newHabit), "n"),
            item("New Task", #selector(newTask), "n", [.command, .shift]),
            item("New Note", #selector(newNote), "n", [.command, .option]),
            .separator(),
            item("Backup…", #selector(backup), "e", [.command, .shift]),
            item("Upload Backup…", #selector(upload), "i", [.command, .shift]),
            item("Show Data File in Finder", #selector(revealFile)),
            .separator(),
            item("Close Window", #selector(NSWindow.performClose(_:)), "w"),
        ])
        submenu("Edit", [
            item("Undo", Selector(("undo:")), "z"),
            item("Redo", Selector(("redo:")), "z", [.command, .shift]),
            .separator(),
            item("Cut", #selector(NSText.cut(_:)), "x"),
            item("Copy", #selector(NSText.copy(_:)), "c"),
            item("Paste", #selector(NSText.paste(_:)), "v"),
            item("Select All", #selector(NSText.selectAll(_:)), "a"),
        ])
        let views = [("Today", "dashboard"), ("Tasks", "tasks"), ("Habits", "habits"), ("Focus", "focus"),
                     ("Self-care", "selfcare"), ("Thought Parking", "thoughts"), ("Notes", "notes"), ("Review", "review")]
        submenu("Go", views.enumerated().map { (i, v) in
            let m = item(v.0, #selector(go(_:)), String(i + 1)); m.representedObject = v.1; return m
        })
        submenu("View", [
            item("Replay Opening", #selector(replayIntro)),
            item("Reload", #selector(reloadPage), "r"),
            item("Enter Full Screen", #selector(NSWindow.toggleFullScreen(_:)), "f", [.command, .control]),
        ])
        let windowHolder = NSMenuItem(); let windowMenu = NSMenu(title: "Window")
        windowMenu.addItem(item("Minimize", #selector(NSWindow.performMiniaturize(_:)), "m"))
        windowMenu.addItem(item("Zoom", #selector(NSWindow.performZoom(_:))))
        windowHolder.submenu = windowMenu; main.addItem(windowHolder); NSApp.windowsMenu = windowMenu
        NSApp.mainMenu = main
    }

    // MARK: Self-test (ZOI_SELFTEST_DIR)
    //
    // Drives the real app: runs each step's JavaScript, screenshots the window,
    // and writes result.json, then quits. ZOI_SMOKE_STEPS is a JSON list of
    // [name, expression, waitMs]. Only for testing; never set in normal use.

    private var stepsRan = false

    private func runSelftest(_ dir: URL) {
        if stepsRan { return }       // a page reload inside a step must not restart the run
        stepsRan = true
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let steps = (try? JSONSerialization.jsonObject(with: Data((env["ZOI_SMOKE_STEPS"] ?? "[]").utf8))) as? [[Any]] ?? []
        var results: [[String: Any]] = []
        let settle = Double(env["ZOI_SMOKE_SETTLE"] ?? "2500")! / 1000

        func shot(_ name: String, then: @escaping () -> Void) {
            web.takeSnapshot(with: nil) { image, _ in
                if let tiff = image?.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
                   let png = rep.representation(using: .png, properties: [:]) {
                    try? png.write(to: dir.appendingPathComponent(name + ".png"))
                }
                then()
            }
        }
        func finish() {
            web.callAsyncJavaScript("return JSON.stringify(window.__zoiErrors || [])", arguments: [:], in: nil, in: .page) { r in
                let errors = (try? r.get()) as? String ?? "[]"
                let out: [String: Any] = ["results": results, "errors": errors]
                if let data = try? JSONSerialization.data(withJSONObject: out, options: [.prettyPrinted]) {
                    try? data.write(to: dir.appendingPathComponent("result.json"))
                }
                NSApp.terminate(nil)
            }
        }
        func run(_ i: Int) {
            guard i < steps.count else { return finish() }
            let step = steps[i]
            let name = step.first as? String ?? "step\(i)"
            let code = step.count > 1 ? (step[1] as? String ?? "null") : "null"
            let wait = step.count > 2 ? ((step[2] as? NSNumber)?.doubleValue ?? 1500) / 1000 : 1.5
            web.callAsyncJavaScript("return await (\(code));", arguments: [:], in: nil, in: .page) { r in
                var value: Any
                switch r {
                case .success(let v): value = (v is NSNull) ? "null" : v
                case .failure(let e): value = "ERROR: \(e.localizedDescription)"
                }
                if !JSONSerialization.isValidJSONObject(["v": value]) { value = String(describing: value) }
                results.append(["step": name, "value": value])
                DispatchQueue.main.asyncAfter(deadline: .now() + wait) {
                    shot(String(format: "%02d-", i + 1) + name) { run(i + 1) }
                }
            }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + settle) { shot("00-launch") { run(0) } }
    }
}

let app = NSApplication.shared
let controller = Controller()
app.delegate = controller
app.setActivationPolicy(.regular)
app.run()
