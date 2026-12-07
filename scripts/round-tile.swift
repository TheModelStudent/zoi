// Cuts the rounded tile out of a Quick Look render of design/icon.svg.
// Quick Look always draws on white, which left white corners around the
// icon in the Dock and on dark pages. This keeps the tile and makes
// everything outside it transparent.
//   swift scripts/round-tile.swift in.png out.png
import AppKit

let args = CommandLine.arguments
guard args.count == 3,
      let source = NSImage(contentsOfFile: args[1]),
      let image = source.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
  FileHandle.standardError.write("usage: swift round-tile.swift in.png out.png\n".data(using: .utf8)!)
  exit(1)
}

let width = image.width, height = image.height
let scale = CGFloat(width) / 1024   // the SVG is drawn on a 1024 grid
let ctx = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0,
                    space: CGColorSpace(name: CGColorSpace.sRGB)!,
                    bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!

// The tile in design/icon.svg is x=100 y=100, 824 square, corner radius 186.
// Cutting half a unit inside it drops the white edge and keeps the tile's thin rim.
let tile = CGRect(x: 100.5 * scale, y: 100.5 * scale, width: 823 * scale, height: 823 * scale)
ctx.addPath(CGPath(roundedRect: tile, cornerWidth: 185.5 * scale, cornerHeight: 185.5 * scale, transform: nil))
ctx.clip()
ctx.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))

let png = NSBitmapImageRep(cgImage: ctx.makeImage()!).representation(using: .png, properties: [:])!
try! png.write(to: URL(fileURLWithPath: args[2]))
