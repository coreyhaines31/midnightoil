import Darwin

/// Notices when an app update has replaced this helper's binary on disk.
/// launchd keeps the old process running, but the app can no longer verify
/// its code, so it rejects every reply until this process is restarted.
struct StaleBinaryCheck {
    private let path: String
    private let launchedInode: ino_t?

    init() {
        var buffer = [CChar](repeating: 0, count: 4 * Int(MAXPATHLEN))
        let length = proc_pidpath(getpid(), &buffer, UInt32(buffer.count))
        path = length > 0 ? String(cString: buffer) : ""
        launchedInode = Self.inode(at: path)
    }

    /// True when a different file now sits at the path this process launched from.
    var isStale: Bool {
        guard let launchedInode, let current = Self.inode(at: path) else { return false }
        return current != launchedInode
    }

    private static func inode(at path: String) -> ino_t? {
        var info = stat()
        guard !path.isEmpty, stat(path, &info) == 0 else { return nil }
        return info.st_ino
    }
}
