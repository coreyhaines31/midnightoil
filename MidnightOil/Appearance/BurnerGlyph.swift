import AppKit

/// The oil-burner menu bar glyph, drawn from the same geometry as mac-app-kit's
/// `Scripts/glyphs/glyphs.mjs` (18 pt grid, SVG coordinates with y down).
/// Awake: the flame lit over the collar and the tank's sight glass.
/// Idle: the same flame, unlit (outline only), so both states keep one footprint.
enum BurnerGlyph {
    static func image(awake: Bool) -> NSImage {
        let image = NSImage(size: NSSize(width: 18, height: 18), flipped: true) { _ in
            NSColor.black.set()
            draw(awake: awake)
            return true
        }
        image.isTemplate = true
        return image
    }

    private static func draw(awake: Bool) {
        if awake {
            flame(centerX: 9, top: 0.1, width: 6.4, height: 7.4).fill()
        } else {
            let unlit = flame(centerX: 9, top: 0.8, width: 5.2, height: 6.4)
            unlit.lineWidth = 1.2
            unlit.lineJoinStyle = .round
            unlit.stroke()
        }
        NSBezierPath(roundedRect: NSRect(x: 5.6, y: 7.7, width: 6.8, height: 1.6), xRadius: 0.5, yRadius: 0.5).fill()

        let tankRect = NSRect(x: 2.25, y: 10.05, width: 13.5, height: 7.2)
        let tank = NSBezierPath(roundedRect: tankRect, xRadius: 1.8, yRadius: 1.8)
        tank.lineWidth = 1.5
        tank.stroke()

        NSBezierPath(roundedRect: NSRect(x: 4.8, y: 13.2, width: 8.4, height: 2.4), xRadius: 0.4, yRadius: 0.4).fill()
    }

    /// The family flame: the tip leans right and curls, and the left flank dips in, so it reads as fire.
    private static func flame(centerX: CGFloat, top: CGFloat, width: CGFloat, height: CGFloat) -> NSBezierPath {
        func pt(_ across: CGFloat, _ down: CGFloat) -> NSPoint {
            NSPoint(x: centerX + across * width, y: top + down * height)
        }
        let path = NSBezierPath()
        path.move(to: pt(0.14, 0))
        path.curve(to: pt(0.5, 0.7), controlPoint1: pt(0.02, 0.22), controlPoint2: pt(0.52, 0.4))
        path.curve(to: pt(0, 1), controlPoint1: pt(0.49, 0.9), controlPoint2: pt(0.27, 1))
        path.curve(to: pt(-0.5, 0.68), controlPoint1: pt(-0.29, 1), controlPoint2: pt(-0.5, 0.88))
        path.curve(to: pt(-0.26, 0.3), controlPoint1: pt(-0.5, 0.5), controlPoint2: pt(-0.34, 0.42))
        path.curve(to: pt(-0.06, 0.5), controlPoint1: pt(-0.2, 0.42), controlPoint2: pt(-0.14, 0.48))
        path.curve(to: pt(0.14, 0), controlPoint1: pt(-0.16, 0.28), controlPoint2: pt(0.02, 0.1))
        path.close()
        return path
    }
}
