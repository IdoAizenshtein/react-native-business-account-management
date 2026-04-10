#import "NativeModuleEx.h"
#import <React/RCTLog.h>
#import <Vision/Vision.h>
#import <UIKit/UIKit.h>

#include <vector>
#include <algorithm>
#include <cmath>
#include <opencv2/core.hpp>
#include <opencv2/imgproc.hpp>

@implementation NativeModuleEx
RCT_EXPORT_MODULE();


static inline NSURL *URLFromPath(NSString *p) {
  if ([p hasPrefix:@"file://"]) return [NSURL URLWithString:p];
  return [NSURL fileURLWithPath:p];
}

static inline NSString *CachesDir() {
  NSArray *paths = NSSearchPathForDirectoriesInDomains(NSCachesDirectory, NSUserDomainMask, YES);
  return paths.firstObject ?: NSTemporaryDirectory();
}

static inline NSString *UniqueJpgPath(NSString *prefix) {
  return [[CachesDir() stringByAppendingPathComponent:
           [NSString stringWithFormat:@"%@_%@.jpg", prefix, NSUUID.UUID.UUIDString]] copy];
}

static inline UIImage *UIImageFromFile(NSString *path) {
  return [UIImage imageWithContentsOfFile:URLFromPath(path).path];
}

static CGImageRef CGImageCreateUprightFromUIImage(UIImage *image) {
  if (!image) return NULL;

  CGSize size  = image.size;
  CGFloat scale = image.scale;
  CGRect rect  = CGRectMake(0, 0, size.width, size.height);

  UIGraphicsBeginImageContextWithOptions(size, NO, scale);
  [image drawInRect:rect];
  UIImage *upright = UIGraphicsGetImageFromCurrentImageContext();
  UIGraphicsEndImageContext();

  if (!upright.CGImage) return NULL;
  return CGImageCreateCopy(upright.CGImage); // caller must CGImageRelease
}

#pragma mark - CoreGraphics helpers (thread-safe)

static CGContextRef CreateRGBA8Context(size_t w, size_t h) {
  CGColorSpaceRef cs = CGColorSpaceCreateDeviceRGB();

  CGBitmapInfo bitmapInfo =
    kCGBitmapByteOrder32Big | (CGBitmapInfo)kCGImageAlphaPremultipliedLast;

  CGContextRef ctx = CGBitmapContextCreate(
    NULL,
    w,
    h,
    8,
    w * 4,
    cs,
    bitmapInfo
  );

  CGColorSpaceRelease(cs);
  return ctx;
}

static inline CGSize FitLongSide(CGSize s, CGFloat maxLong) {
  CGFloat scale = (MAX(s.width, s.height) > maxLong) ? (maxLong / MAX(s.width, s.height)) : 1.0;
  return CGSizeMake(floor(s.width * scale + 0.5), floor(s.height * scale + 0.5));
}

static CGImageRef CGImageCreateScaled(CGImageRef src, CGFloat maxLongSide) {
  size_t sw = CGImageGetWidth(src), sh = CGImageGetHeight(src);
  CGSize tgt = FitLongSide(CGSizeMake(sw, sh), maxLongSide);
  if ((size_t)tgt.width == sw && (size_t)tgt.height == sh) {
    CGImageRetain(src); return src;
  }

  CGContextRef ctx = CreateRGBA8Context((size_t)tgt.width, (size_t)tgt.height);
  if (!ctx) return NULL;

  CGContextSetInterpolationQuality(ctx, kCGInterpolationHigh);
  CGContextDrawImage(ctx, CGRectMake(0, 0, tgt.width, tgt.height), src);

  CGImageRef out = CGBitmapContextCreateImage(ctx);
  CGContextRelease(ctx);
  return out; // retained
}


static cv::Mat cvMatBGRFromCGImage(CGImageRef cg) {
  size_t w = CGImageGetWidth(cg), h = CGImageGetHeight(cg);
  cv::Mat rgba((int)h, (int)w, CV_8UC4);

  CGColorSpaceRef cs = CGColorSpaceCreateDeviceRGB();
  CGBitmapInfo bitmapInfo =
    kCGBitmapByteOrder32Big | (CGBitmapInfo)kCGImageAlphaPremultipliedLast;

  CGContextRef ctx = CGBitmapContextCreate(
    rgba.data,
    w,
    h,
    8,
    rgba.step[0],
    cs,
    bitmapInfo
  );
  CGColorSpaceRelease(cs);
  if (!ctx) return cv::Mat();

  CGContextTranslateCTM(ctx, 0, h);
  CGContextScaleCTM(ctx, 1.0, -1.0);
  CGContextDrawImage(ctx, CGRectMake(0, 0, w, h), cg);
  CGContextRelease(ctx);

  cv::Mat bgr;
  cv::cvtColor(rgba, bgr, cv::COLOR_RGBA2BGR);
  return bgr;
}

static UIImage *UIImageFromMat(const cv::Mat &src) {
  cv::Mat rgba;
  if (src.type() == CV_8UC3)      cv::cvtColor(src, rgba, cv::COLOR_BGR2RGBA);
  else if (src.type() == CV_8UC4) rgba = src;
  else if (src.type() == CV_8UC1) cv::cvtColor(src, rgba, cv::COLOR_GRAY2RGBA);
  else                            cv::cvtColor(src, rgba, cv::COLOR_BGR2RGBA);

  NSData *data = [NSData dataWithBytes:rgba.data length:rgba.total() * rgba.elemSize()];
  CGColorSpaceRef cs = CGColorSpaceCreateDeviceRGB();
  CGDataProviderRef provider = CGDataProviderCreateWithCFData((__bridge CFDataRef)data);

  CGBitmapInfo bitmapInfo =
    kCGBitmapByteOrder32Big | (CGBitmapInfo)kCGImageAlphaPremultipliedLast;

  CGImageRef ref = CGImageCreate(
    rgba.cols,
    rgba.rows,
    8,
    32,
    rgba.step[0],
    cs,
    bitmapInfo,
    provider,
    NULL,
    false,
    kCGRenderingIntentDefault
  );

  CGColorSpaceRelease(cs);
  CGDataProviderRelease(provider);

  UIImage *img = [UIImage imageWithCGImage:ref scale:1.0 orientation:UIImageOrientationUp];
  CGImageRelease(ref);
  return img;
}

static inline cv::Size WarpSizeFromQuad(const cv::Point2f q[4], int maxLongSide) {
  float w1 = hypotf(q[1].x - q[0].x, q[1].y - q[0].y); // top
  float w2 = hypotf(q[2].x - q[3].x, q[2].y - q[3].y); // bottom
  float h1 = hypotf(q[3].x - q[0].x, q[3].y - q[0].y); // left
  float h2 = hypotf(q[2].x - q[1].x, q[2].y - q[1].y); // right

  float Wf = (w1 + w2) * 0.5f;
  float Hf = (h1 + h2) * 0.5f;

  if (Wf < 1.f) Wf = 1.f;
  if (Hf < 1.f) Hf = 1.f;

  float longSide = std::max(Wf, Hf);
  float s = (longSide > maxLongSide) ? (maxLongSide / longSide) : 1.0f;

  int outW = (int)std::lround(Wf * s);
  int outH = (int)std::lround(Hf * s);

  if (outW < 1) outW = 1;
  if (outH < 1) outH = 1;

  return cv::Size(outW, outH);
}

static inline cv::Size TargetSizeFromQuad(const cv::Point2f q[4], int maxLongSide) {
  float w1 = hypotf(q[2].x - q[3].x, q[2].y - q[3].y); // bottom
  float w2 = hypotf(q[1].x - q[0].x, q[1].y - q[0].y); // top
  float h1 = hypotf(q[1].x - q[2].x, q[1].y - q[2].y); // right
  float h2 = hypotf(q[0].x - q[3].x, q[0].y - q[3].y); // left

  float Wf = std::min(w1, w2);
  float Hf = std::min(h1, h2);

  float longSide = std::max(Wf, Hf);
  if (longSide <= maxLongSide) {
    return cv::Size((int)std::lround(Wf), (int)std::lround(Hf));
  }

  float s = (float)maxLongSide / longSide;
  return cv::Size((int)std::lround(Wf * s), (int)std::lround(Hf * s));
}

static inline float angleDeg(CGPoint a, CGPoint b, CGPoint c) {
  CGPoint v1 = CGPointMake(a.x - b.x, a.y - b.y);
  CGPoint v2 = CGPointMake(c.x - b.x, c.y - b.y);
  double dot = v1.x * v2.x + v1.y * v2.y;
  double n1  = hypot(v1.x, v1.y), n2 = hypot(v2.x, v2.y);
  if (n1 == 0 || n2 == 0) return 0.f;
  double cosv = MAX(-1.0, MIN(1.0, dot / (n1 * n2)));
  return (float)(acos(cosv) * 180.0 / M_PI);
}

static float rectangleGeometryPenalty(CGPoint TL, CGPoint TR, CGPoint BR, CGPoint BL) {
  float a1 = fabsf(angleDeg(TR, TL, BL) - 90.f);
  float a2 = fabsf(angleDeg(TL, TR, BR) - 90.f);
  float a3 = fabsf(angleDeg(TR, BR, BL) - 90.f);
  float a4 = fabsf(angleDeg(TL, BL, BR) - 90.f);
  float anglePenalty = (a1 + a2 + a3 + a4) / 4.f;

  float topW    = hypotf(TR.x - TL.x, TR.y - TL.y);
  float bottomW = hypotf(BR.x - BL.x, BR.y - BL.y);
  float leftH   = hypotf(TL.x - BL.x, TL.y - BL.y);
  float rightH  = hypotf(TR.x - BR.x, TR.y - BR.y);
  float wRatio  = (float)(std::min(topW, bottomW) / std::max(topW, bottomW));
  float hRatio  = (float)(std::min(leftH, rightH)   / std::max(leftH, rightH));
  float parallelPenalty = (1.f - wRatio + 1.f - hRatio) * 50.f;

  return anglePenalty + parallelPenalty; // נמוך = טוב
}

static double varianceOfLaplacianGray(const cv::Mat& gray) {
  cv::Mat lap; cv::Laplacian(gray, lap, CV_64F);
  cv::Scalar mu, sigma; cv::meanStdDev(lap, mu, sigma);
  return sigma.val[0] * sigma.val[0];
}

static CGImageRef CGImageCreateWithOrientationApplied(CGImageRef src, UIImageOrientation orient) {
  size_t sw = CGImageGetWidth(src), sh = CGImageGetHeight(src);
  size_t dw = sw, dh = sh;

  switch (orient) {
    case UIImageOrientationLeft:
    case UIImageOrientationLeftMirrored:
    case UIImageOrientationRight:
    case UIImageOrientationRightMirrored:
      dw = sh; dh = sw; break;
    default: break;
  }

  CGContextRef ctx = CreateRGBA8Context(dw, dh);
  if (!ctx) return NULL;

  CGContextTranslateCTM(ctx, 0, (CGFloat)dh);
  CGContextScaleCTM(ctx, 1.0, -1.0);

  CGAffineTransform t = CGAffineTransformIdentity;
  switch (orient) {
    case UIImageOrientationUp:
      break;
    case UIImageOrientationUpMirrored:
      t = CGAffineTransformTranslate(t, (CGFloat)dw, 0);
      t = CGAffineTransformScale(t, -1, 1);
      break;
    case UIImageOrientationDown:
      t = CGAffineTransformTranslate(t, (CGFloat)dw, (CGFloat)dh);
      t = CGAffineTransformRotate(t, (CGFloat)M_PI);
      break;
    case UIImageOrientationDownMirrored:
      t = CGAffineTransformTranslate(t, 0, (CGFloat)dh);
      t = CGAffineTransformScale(t, 1, -1);
      break;
    case UIImageOrientationLeft:
      t = CGAffineTransformTranslate(t, 0, (CGFloat)dw);
      t = CGAffineTransformRotate(t, (CGFloat)-M_PI_2);
      break;
    case UIImageOrientationLeftMirrored:
      t = CGAffineTransformTranslate(t, (CGFloat)dh, (CGFloat)dw);
      t = CGAffineTransformScale(t, -1, 1);
      t = CGAffineTransformRotate(t, (CGFloat)-M_PI_2);
      break;
    case UIImageOrientationRight:
      t = CGAffineTransformTranslate(t, (CGFloat)dh, 0);
      t = CGAffineTransformRotate(t, (CGFloat)M_PI_2);
      break;
    case UIImageOrientationRightMirrored:
      t = CGAffineTransformScale(t, -1, 1);
      t = CGAffineTransformRotate(t, (CGFloat)M_PI_2);
      break;
  }

  CGContextConcatCTM(ctx, t);
  CGContextDrawImage(ctx, CGRectMake(0, 0, sw, sh), src);

  CGImageRef out = CGBitmapContextCreateImage(ctx);
  CGContextRelease(ctx);
  return out;
}

static inline void orderTLTRBRBL(cv::Point2f p[4]) {
  std::vector<cv::Point2f> v = {p[0],p[1],p[2],p[3]};
  auto tl = *std::min_element(v.begin(), v.end(), [](const cv::Point2f &a, const cv::Point2f &b){ return (a.x+a.y) < (b.x+b.y); });
  auto br = *std::max_element(v.begin(), v.end(), [](const cv::Point2f &a, const cv::Point2f &b){ return (a.x+a.y) < (b.x+b.y); });
  auto tr = *std::min_element(v.begin(), v.end(), [](const cv::Point2f &a, const cv::Point2f &b){ return (a.x-a.y) < (b.x-b.y); });
  auto bl = *std::max_element(v.begin(), v.end(), [](const cv::Point2f &a, const cv::Point2f &b){ return (a.x-a.y) < (b.x-b.y); });
  p[0]=tl; p[1]=tr; p[2]=br; p[3]=bl;
}


RCT_REMAP_METHOD(detectDocument,
  detectDocumentAtPath:(NSString *)filePath
  resolver:(RCTPromiseResolveBlock)resolve
  rejecter:(RCTPromiseRejectBlock)reject)
{
  dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED, 0), ^{
    @autoreleasepool {
      UIImage *ui = UIImageFromFile(filePath);
      if (!ui || !ui.CGImage) {
        resolve(@{@"detectedRectangle": @false});
        return;
      }

      CGImageRef up = CGImageCreateUprightFromUIImage(ui);
      if (!up) {
        resolve(@{@"detectedRectangle": @false});
        return;
      }

      size_t W = CGImageGetWidth(up), H = CGImageGetHeight(up);

      CGImageRef small = CGImageCreateScaled(up, 2000);
      if (!small) {
        CGImageRelease(up);
        resolve(@{@"detectedRectangle": @false});
        return;
      }
      size_t sW = CGImageGetWidth(small), sH = CGImageGetHeight(small);

      VNDetectRectanglesRequest *req = [VNDetectRectanglesRequest new];
      req.minimumConfidence   = 0.3f;
      req.maximumObservations = 10;
      req.minimumAspectRatio  = 0.2f;
      req.minimumSize         = 0.02f;

      VNImageRequestHandler *handler =
        [[VNImageRequestHandler alloc] initWithCGImage:small orientation:kCGImagePropertyOrientationUp options:@{}];

      NSError *err = nil;
      BOOL ok = [handler performRequests:@[req] error:&err];

      if (!ok || err || req.results.count == 0) {
        CGImageRelease(small);
        CGImageRelease(up);
        resolve(@{@"detectedRectangle": @false});
        return;
      }

      VNRectangleObservation *best = nil;
      float bestScore = -FLT_MAX;

      auto denScaled = ^(CGPoint n, size_t w, size_t h){
        return CGPointMake(n.x * w, h * (1.0 - n.y));
      };

      for (VNRectangleObservation *r in req.results) {
        CGPoint tL = denScaled(r.topLeft,     sW, sH);
        CGPoint tR = denScaled(r.topRight,    sW, sH);
        CGPoint bR = denScaled(r.bottomRight, sW, sH);
        CGPoint bL = denScaled(r.bottomLeft,  sW, sH);

        CGFloat wTop = hypotf(tR.x - tL.x, tR.y - tL.y);
        CGFloat hLft = hypotf(tL.x - bL.x, tL.y - bL.y);
        CGFloat area = (wTop * hLft) / (float)(sW * sH);

        float penalty = rectangleGeometryPenalty(tL, tR, bR, bL);
        float score   = (float)(r.confidence * area * 100.0f) - penalty;

        if (score > bestScore) {
          bestScore = score;
          best = r;
        }
      }

      if (!best) {
        CGImageRelease(small);
        CGImageRelease(up);
        resolve(@{@"detectedRectangle": @false});
        return;
      }

      auto denOrig = ^(CGPoint n){
        return CGPointMake(n.x * W, H * (1.0 - n.y));
      };

      CGPoint TL = denOrig(best.topLeft);
      CGPoint TR = denOrig(best.topRight);
      CGPoint BR = denOrig(best.bottomRight);
      CGPoint BL = denOrig(best.bottomLeft);

      CGImageRelease(small);
      CGImageRelease(up);

      resolve(@{
        @"detectedRectangle": @{
          @"topLeft":     @{@"x": @(TL.x), @"y": @(TL.y)},
          @"topRight":    @{@"x": @(TR.x), @"y": @(TR.y)},
          @"bottomRight": @{@"x": @(BR.x), @"y": @(BR.y)},
          @"bottomLeft":  @{@"x": @(BL.x), @"y": @(BL.y)},
        },
        @"dimensions": @{@"width": @(W), @"height": @(H)},
        @"confidence": @(best.confidence),
        @"score": @(bestScore)
      });
    }
  });
}

RCT_REMAP_METHOD(warpAndEnhance,
 warpAtPath:(NSString *)filePath
 points:(NSDictionary *)points
 options:(NSDictionary *)options
 resolver:(RCTPromiseResolveBlock)resolve
 rejecter:(RCTPromiseRejectBlock)reject)
{
 dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED,0), ^{
   @autoreleasepool {
     UIImage *ui = UIImageFromFile(filePath);
     if (!ui || !ui.CGImage) {
       resolve(@{ @"path": [NSNull null] });
       return;
     }

     CGImageRef up = CGImageCreateWithOrientationApplied(ui.CGImage, ui.imageOrientation);
     if (!up) {
       resolve(@{ @"path": [NSNull null] });
       return;
     }

     cv::Mat srcBGR = cvMatBGRFromCGImage(up);
     CGImageRelease(up);
     if (srcBGR.empty()) {
       resolve(@{ @"path": [NSNull null] });
       return;
     }

     auto p = ^cv::Point2f(NSString *k){
       NSDictionary *pt = points[k];
       return cv::Point2f([pt[@"x"] floatValue], [pt[@"y"] floatValue]);
     };

     cv::Point2f tl = p(@"topLeft");
     cv::Point2f tr = p(@"topRight");
     cv::Point2f br = p(@"bottomRight");
     cv::Point2f bl = p(@"bottomLeft");

     auto dist = [](cv::Point2f a, cv::Point2f b) {
       float dx = a.x - b.x;
       float dy = a.y - b.y;
       return std::sqrt(dx*dx + dy*dy);
     };

     float wTop    = dist(tr, tl);
     float wBottom = dist(br, bl);
     float hLeft   = dist(bl, tl);
     float hRight  = dist(br, tr);

     float maxWidth  = std::min(wTop,  wBottom);
     float maxHeight = std::min(hLeft, hRight);

     if (maxWidth <= 0 || maxHeight <= 0) {
       resolve(@{ @"path": [NSNull null] });
       return;
     }

     cv::Point2f src[4] = { tl, tr, br, bl };
     cv::Point2f dst[4];
     dst[0] = cv::Point2f(0.0f,           0.0f);
     dst[1] = cv::Point2f(maxWidth - 1.f, 0.0f);
     dst[2] = cv::Point2f(maxWidth - 1.f, maxHeight - 1.f);
     dst[3] = cv::Point2f(0.0f,           maxHeight - 1.f);

     cv::Mat M = cv::getPerspectiveTransform(src, dst);

     cv::Mat warpedBGR;
     cv::warpPerspective(
       srcBGR,
       warpedBGR,
       M,
       cv::Size((int)std::lround(maxWidth), (int)std::lround(maxHeight)),
       cv::INTER_LINEAR,
       cv::BORDER_REPLICATE
     );

     if (warpedBGR.empty()) {
       resolve(@{ @"path": [NSNull null] });
       return;
     }
     UIImage *outImg = UIImageFromMat(warpedBGR);
     CGFloat qlt = options[@"jpegQuality"]
       ? [options[@"jpegQuality"] doubleValue]
       : 0.92;
     NSData *jpg = UIImageJPEGRepresentation(outImg, qlt);
     if (!jpg) {
       resolve(@{ @"path": [NSNull null] });
       return;
     }

     NSString *dest = UniqueJpgPath(@"scan_crop");
     NSError *err = nil;
     if (![jpg writeToFile:dest options:NSDataWritingAtomic error:&err]) {
       resolve(@{ @"path": [NSNull null] });
       return;
     }
     resolve(@{ @"path": [@"file://" stringByAppendingString:dest] });
   }
 });
}
@end
