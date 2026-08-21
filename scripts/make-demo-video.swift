import AppKit
import AVFoundation
import CoreVideo

guard CommandLine.arguments.count >= 4 else {
  fputs("usage: make-demo-video.swift OUTPUT.mp4 INPUT.png...\n", stderr)
  exit(2)
}

let outputURL = URL(fileURLWithPath: CommandLine.arguments[1])
let imageURLs = CommandLine.arguments.dropFirst(2).map(URL.init(fileURLWithPath:))
guard let firstImage = NSImage(contentsOf: imageURLs[0]),
      let firstCGImage = firstImage.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
  throw NSError(domain: "ShipProofDemo", code: 3, userInfo: [NSLocalizedDescriptionKey: "Cannot read first image"])
}
let width = firstCGImage.width
let height = firstCGImage.height
let framesPerSecond: Int32 = 30
let secondsPerSlide: Int64 = 4

try? FileManager.default.removeItem(at: outputURL)
let writer = try AVAssetWriter(outputURL: outputURL, fileType: .mp4)
let settings: [String: Any] = [
  AVVideoCodecKey: AVVideoCodecType.h264,
  AVVideoWidthKey: width,
  AVVideoHeightKey: height,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 4_000_000]
]
let input = AVAssetWriterInput(mediaType: .video, outputSettings: settings)
input.expectsMediaDataInRealTime = false
let attributes: [String: Any] = [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32ARGB,
  kCVPixelBufferWidthKey as String: width,
  kCVPixelBufferHeightKey as String: height
]
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: attributes)
guard writer.canAdd(input) else { throw NSError(domain: "ShipProofDemo", code: 1) }
writer.add(input)
guard writer.startWriting() else { throw writer.error ?? NSError(domain: "ShipProofDemo", code: 2) }
writer.startSession(atSourceTime: .zero)

func pixelBuffer(for image: CGImage) -> CVPixelBuffer? {
  var buffer: CVPixelBuffer?
  CVPixelBufferCreate(kCFAllocatorDefault, width, height, kCVPixelFormatType_32ARGB, attributes as CFDictionary, &buffer)
  guard let buffer else { return nil }
  CVPixelBufferLockBaseAddress(buffer, [])
  defer { CVPixelBufferUnlockBaseAddress(buffer, []) }
  guard let context = CGContext(data: CVPixelBufferGetBaseAddress(buffer), width: width, height: height,
                                bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(buffer),
                                space: CGColorSpaceCreateDeviceRGB(),
                                bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue) else { return nil }
  context.setFillColor(NSColor.black.cgColor)
  context.fill(CGRect(x: 0, y: 0, width: width, height: height))
  context.interpolationQuality = .high
  context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
  return buffer
}

var frame: Int64 = 0
for imageURL in imageURLs {
  guard let source = NSImage(contentsOf: imageURL),
        let cgImage = source.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
    throw NSError(domain: "ShipProofDemo", code: 3, userInfo: [NSLocalizedDescriptionKey: "Cannot read \(imageURL.path)"])
  }
  for _ in 0..<(Int64(framesPerSecond) * secondsPerSlide) {
    while !input.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.002) }
    guard let buffer = pixelBuffer(for: cgImage) else { throw NSError(domain: "ShipProofDemo", code: 4) }
    let time = CMTime(value: frame, timescale: framesPerSecond)
    guard adaptor.append(buffer, withPresentationTime: time) else { throw writer.error ?? NSError(domain: "ShipProofDemo", code: 5) }
    frame += 1
  }
}

input.markAsFinished()
let semaphore = DispatchSemaphore(value: 0)
writer.finishWriting { semaphore.signal() }
semaphore.wait()
guard writer.status == .completed else { throw writer.error ?? NSError(domain: "ShipProofDemo", code: 6) }
print(outputURL.path)
