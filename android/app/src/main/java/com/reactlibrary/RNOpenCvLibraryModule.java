package com.reactlibrary;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.WritableMap;

import android.os.Bundle;
import android.util.Base64;
import android.util.Log;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

import org.opencv.core.Core;
import org.opencv.core.CvType;
import org.opencv.core.Mat;
import org.opencv.core.MatOfPoint;
import org.opencv.core.MatOfPoint2f;
import org.opencv.core.MatOfByte;
import org.opencv.core.Point;
import org.opencv.core.Rect;
import org.opencv.core.Scalar;
import org.opencv.core.Size;
import org.opencv.core.MatOfInt;
import org.opencv.imgcodecs.Imgcodecs;
import org.opencv.imgproc.Imgproc;

public class RNOpenCvLibraryModule extends ReactContextBaseJavaModule {

    private final ReactApplicationContext reactContext;
    private Quadrilateral lastDetectedRectangle = null;
    private static final String TAG = "RNOpenCvLibraryModule";
    private static final String BASE64_PREFIX = "data:"; // נזהה כל data:*;base64

    // ===== Detection constants =====
    private static final int TARGET_MAX_DIM = 900;
    private static final double MIN_AREA_RATIO = 0.07;
    private static final double MAX_AREA_RATIO = 0.98;
    private static final double MAX_ANGLE_DEVIATION = Math.toRadians(30);
    private static final double ASPECT_MIN = 1.15;
    private static final double ASPECT_MAX = 2.2;

    public RNOpenCvLibraryModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
    }

    @Override
    public String getName() {
        return "RNOpenCvLibrary";
    }

    // --------- Helpers: IO ---------

    /** מקבל מקור תמונה: file://, נתיב מוחלט, או data:*;base64 ומחזיר Mat */
    private Mat readImageFromSource(String source) throws IOException {
        if (source == null) throw new IOException("image source is null");
        String s = source.trim();
        if (s.startsWith(BASE64_PREFIX)) {
            // data:image/...;base64,xxxx
            int comma = s.indexOf(',');
            if (comma < 0) throw new IOException("invalid data URI");
            String b64 = s.substring(comma + 1).replaceAll("\\s", "");
            byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
            MatOfByte mob = new MatOfByte(bytes);
            Mat img = Imgcodecs.imdecode(mob, Imgcodecs.IMREAD_UNCHANGED);
            mob.release();
            if (img.empty()) throw new IOException("failed to decode base64 image");
            return img;
        } else {
            // path או file://
            String path = s.startsWith("file://") ? s.substring("file://".length()) : s;
            Mat img = Imgcodecs.imread(path, Imgcodecs.IMREAD_UNCHANGED);
            if (img.empty()) throw new IOException("failed to read image from path: " + path);
            return img;
        }
    }

    /** כותב Mat ל-JPEG בקאש ומחזיר file://... */
    private String writeJpegToCache(Mat mat, int quality) throws IOException {
        File out = File.createTempFile("scan_", ".jpg", reactContext.getCacheDir());
        MatOfByte mob = new MatOfByte();
        Imgcodecs.imencode(".jpg", mat, mob,
                new MatOfInt(
                        Imgcodecs.IMWRITE_JPEG_QUALITY, quality,
                        Imgcodecs.IMWRITE_JPEG_OPTIMIZE, 1
                ));
        byte[] data = mob.toArray();
        try (FileOutputStream fos = new FileOutputStream(out)) {
            fos.write(data);
        }
        mob.release();
        return "file://" + out.getAbsolutePath();
    }

    public static double getScaleRatio(Size srcSize) {
        double longSide = Math.max(srcSize.width, srcSize.height);
        return longSide / TARGET_MAX_DIM;
    }

    private static double polygonRectangularity(MatOfPoint cnt) {
        Rect r = Imgproc.boundingRect(cnt);
        double rectArea = r.width * (double) r.height;
        double area = Imgproc.contourArea(cnt);
        if (rectArea <= 0) return 0.0;
        return Math.max(0.0, Math.min(1.0, area / rectArea));
    }

    private static boolean isConvexQuad(Point[] pts) {
        MatOfPoint mop = new MatOfPoint(pts);
        boolean ok = Imgproc.isContourConvex(mop);
        mop.release();
        return ok;
    }

    private static boolean anglesAreNearRight(Point[] p, double maxDevRad) {
        for (int i = 0; i < 4; i++) {
            Point a = p[(i + 3) % 4], b = p[i], c = p[(i + 1) % 4];
            double ux = a.x - b.x, uy = a.y - b.y, vx = c.x - b.x, vy = c.y - b.y;
            double nu = Math.hypot(ux, uy), nv = Math.hypot(vx, vy);
            if (nu < 1e-6 || nv < 1e-6) return false;
            double cos = (ux * vx + uy * vy) / (nu * nv);
            cos = Math.max(-1.0, Math.min(1.0, cos));
            double ang = Math.acos(cos);
            if (Math.abs(ang - Math.PI / 2) > maxDevRad) return false;
        }
        return true;
    }

    private static double aspectRatioNormalized(Point[] pts) {
        double wA = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        double wB = Math.hypot(pts[2].x - pts[3].x, pts[2].y - pts[3].y);
        double hA = Math.hypot(pts[3].x - pts[0].x, pts[3].y - pts[0].y);
        double hB = Math.hypot(pts[2].x - pts[1].x, pts[2].y - pts[1].y);
        double w = Math.max(wA, wB), h = Math.max(hA, hB);
        if (h <= 1e-6) return 1.0;
        double ar = w / h;
        return ar >= 1.0 ? ar : 1.0 / ar;
    }

    private static double aspectScore(double ar) {
        if (ar >= ASPECT_MIN && ar <= ASPECT_MAX) return 1.0;
        double d = (ar < ASPECT_MIN) ? (ASPECT_MIN - ar) : (ar - ASPECT_MAX);
        return 1.0 / (1.0 + d);
    }

    private static double meanGrayInsidePoly(Mat grayResized, Point[] poly) {
        Mat mask = Mat.zeros(grayResized.size(), CvType.CV_8UC1);
        MatOfPoint m = new MatOfPoint(poly);
        List<MatOfPoint> list = new ArrayList<>();
        list.add(m);
        Imgproc.fillPoly(mask, list, new Scalar(255));
        Scalar mean = Core.mean(grayResized, mask);
        m.release();
        mask.release();
        return mean.val[0];
    }

    private static double whitenessScore(double meanGray) {
        double norm = (meanGray - 120.0) / (230.0 - 120.0);
        return Math.max(0.0, Math.min(1.0, norm));
    }

    private Point[] getUpscaledPoints(Point[] points, double scaleFactor) {
        Point[] rescaledPoints = new Point[4];
        for (int i = 0; i < 4; i++) {
            int x = Double.valueOf(points[i].x * scaleFactor).intValue();
            int y = Double.valueOf(points[i].y * scaleFactor).intValue();
            rescaledPoints[i] = new Point(x, y);
        }
        return rescaledPoints;
    }

    private boolean isInside(Point[] points, Size size) {
        int width = Double.valueOf(size.width).intValue();
        int height = Double.valueOf(size.height).intValue();

        boolean isInside = points[0].x >= 0 && points[0].y >= 0
                && points[1].x <= width && points[1].y >= 0
                && points[2].x <= width && points[2].y <= height
                && points[3].x >= 0 && points[3].y <= height;

        Log.i(TAG, "w: " + width + ", h: " + height + "\nPoints: " + points[0] + ", " + points[1] + ", " + points[2] + ", " + points[3] + ", result: " + isInside);
        return isInside;
    }

    private Point[] sortPoints(Point[] src) {
        ArrayList<Point> srcPoints = new ArrayList<>(Arrays.asList(src));
        Point[] result = {null, null, null, null};

        Comparator<Point> sumComparator = (lhs, rhs) -> Double.valueOf(lhs.y + lhs.x).compareTo(rhs.y + rhs.x);
        Comparator<Point> diffComparator = (lhs, rhs) -> Double.valueOf(lhs.y - lhs.x).compareTo(rhs.y - rhs.x);

        result[0] = Collections.min(srcPoints, sumComparator); // TL
        result[2] = Collections.max(srcPoints, sumComparator); // BR
        result[1] = Collections.min(srcPoints, diffComparator); // TR
        result[3] = Collections.max(srcPoints, diffComparator); // BL

        return result;
    }

    private static void clampToImage(Point p, Size s) {
        p.x = Math.max(0, Math.min(p.x, s.width - 1));
        p.y = Math.max(0, Math.min(p.y, s.height - 1));
    }

    // --------- Contours & scoring ---------

    public static List<MatOfPoint> findContours(Mat src) {
        try {
            double ratio = getScaleRatio(src.size());
            int width = (int) Math.round(src.size().width / ratio);
            int height = (int) Math.round(src.size().height / ratio);
            Size newSize = new Size(width, height);

            Mat resized = new Mat();
            Imgproc.resize(src, resized, newSize);

            Mat gray = new Mat();
            if (resized.channels() == 4) {
                Imgproc.cvtColor(resized, gray, Imgproc.COLOR_RGBA2GRAY);
            } else if (resized.channels() == 3) {
                Imgproc.cvtColor(resized, gray, Imgproc.COLOR_BGR2GRAY);
            } else {
                gray = resized.clone();
            }

            Imgproc.medianBlur(gray, gray, 7);
            Mat edges = new Mat();
            Imgproc.Canny(gray, edges, 70, 200, 3, true);
            Imgproc.threshold(edges, edges, 70, 255, Imgproc.THRESH_OTSU);

            Mat dilated = new Mat();
            Mat morph = Imgproc.getStructuringElement(Imgproc.MORPH_RECT, new Size(3, 3));
            Imgproc.dilate(edges, dilated, morph, new Point(-1, -1), 2, 1, new Scalar(1));

            ArrayList<MatOfPoint> contours = new ArrayList<>();
            Mat hierarchy = new Mat();
            Imgproc.findContours(dilated, contours, hierarchy, Imgproc.RETR_EXTERNAL, Imgproc.CHAIN_APPROX_SIMPLE);

            hierarchy.release();
            morph.release();
            dilated.release();
            edges.release();
            gray.release();
            resized.release();

            contours.sort((o1, o2) -> Double.compare(Imgproc.contourArea(o2), Imgproc.contourArea(o1)));
            Log.i(TAG, "contours found: " + contours.size());
            return contours;

        } catch (Exception e) {
            Log.e(TAG, "findContours failed: " + e.getMessage(), e);
            return new ArrayList<>();
        }
    }

    private Quadrilateral getQuadrilateral(List<MatOfPoint> contours, Size srcSize, Mat grayResizedRef) {
        double ratio = getScaleRatio(srcSize);
        int h = (int) Math.round(srcSize.height / ratio);
        int w = (int) Math.round(srcSize.width / ratio);
        Size workSize = new Size(w, h);
        double imgArea = w * (double) h;

        double bestScore = -1.0;
        Point[] bestQuadUpscaled = null;

        for (MatOfPoint c : contours) {
            double area = Imgproc.contourArea(c);
            double areaRatio = area / imgArea;
            if (areaRatio < MIN_AREA_RATIO || areaRatio > MAX_AREA_RATIO) continue;

            MatOfPoint2f c2f = new MatOfPoint2f(c.toArray());
            double peri = Imgproc.arcLength(c2f, true);

            double[] epsilons = new double[]{0.015, 0.02, 0.03};
            for (double e : epsilons) {
                MatOfPoint2f approx = new MatOfPoint2f();
                Imgproc.approxPolyDP(c2f, approx, e * peri, true);
                Point[] pts = approx.toArray();

                if (pts.length == 4) {
                    Point[] ordered = sortPoints(pts);
                    if (!isInside(ordered, workSize)) { approx.release(); continue; }
                    if (!isConvexQuad(ordered))      { approx.release(); continue; }
                    if (!anglesAreNearRight(ordered, MAX_ANGLE_DEVIATION)) { approx.release(); continue; }

                    double ar = aspectRatioNormalized(ordered);
                    double aScore = aspectScore(ar);
                    double rectScore = polygonRectangularity(new MatOfPoint(ordered));
                    double whiteMean = meanGrayInsidePoly(grayResizedRef, ordered);
                    double whiteScore = whitenessScore(whiteMean);

                    double score = 0.42 * areaRatio + 0.28 * whiteScore + 0.18 * rectScore + 0.12 * aScore;

                    if (score > bestScore) {
                        bestScore = score;
                        bestQuadUpscaled = getUpscaledPoints(ordered, ratio);
                    }
                }
                approx.release();
            }
            c2f.release();
        }

        if (bestQuadUpscaled != null) {
            return new Quadrilateral(null, bestQuadUpscaled, new Size(srcSize.width, srcSize.height));
        }
        return null;
    }

    private Quadrilateral getQuadrilateral(List<MatOfPoint> contours, Size srcSize) {
        // שמרתי API ישן למקרה; כאן פשוט יוזם gray "ריק"
        Mat gray = new Mat((int)Math.round(srcSize.height / getScaleRatio(srcSize)),
                (int)Math.round(srcSize.width  / getScaleRatio(srcSize)),
                CvType.CV_8UC1, new Scalar(200));
        try {
            return getQuadrilateral(contours, srcSize, gray);
        } finally {
            gray.release();
        }
    }

    private Mat fourPointTransform(Mat src, Point[] pts) {
        Point tl = pts[0], tr = pts[1], br = pts[2], bl = pts[3];

        double wA = Math.hypot(br.x - bl.x, br.y - bl.y);
        double wB = Math.hypot(tr.x - tl.x, tr.y - tl.y);
        int W = Math.max((int) Math.round(wA), (int) Math.round(wB));

        double hA = Math.hypot(tr.x - br.x, tr.y - br.y);
        double hB = Math.hypot(tl.x - bl.x, tl.y - bl.y);
        int H = Math.max((int) Math.round(hA), (int) Math.round(hB));

        Mat srcMat = new Mat(4, 1, CvType.CV_32FC2);
        Mat dstMat = new Mat(4, 1, CvType.CV_32FC2);
        srcMat.put(0, 0, tl.x, tl.y, tr.x, tr.y, br.x, br.y, bl.x, bl.y);
        dstMat.put(0, 0, 0, 0, W, 0, W, H, 0, H);

        Mat M = Imgproc.getPerspectiveTransform(srcMat, dstMat);
        Mat out = new Mat(H, W, src.type());

        int interp = (W <= src.width() && H <= src.height())
                ? Imgproc.INTER_AREA
                : Imgproc.INTER_CUBIC;

        Imgproc.warpPerspective(src, out, M, new Size(W, H), interp);

        srcMat.release();
        dstMat.release();
        M.release();
        return out;
    }

    private Point[] maybeScaleFromDisplay(ReadableMap points, Size srcSize, Point[] pts) {
        double inW = -1, inH = -1;
        if (points.hasKey("width"))  inW = points.getDouble("width");
        if (points.hasKey("height")) inH = points.getDouble("height");

        if (inW > 0 && inH > 0 && (inW != srcSize.width || inH != srcSize.height)) {
            double sx = srcSize.width / inW;
            double sy = srcSize.height / inH;
            Point[] scaled = new Point[pts.length];
            for (int i = 0; i < pts.length; i++) {
                scaled[i] = new Point(pts[i].x * sx, pts[i].y * sy);
            }
            return scaled;
        }
        return pts;
    }

    // =======================
    //         API
    // =======================

    /** קלט: path/file:// או base64; פלט: Bundle עם detectedRectangle (אין קובץ חדש) */
    @ReactMethod
    public void detectRectangle(String imageSource, Promise promise) {
        Mat mat = null, resized = null, grayForScores = null;
        try {
            mat = readImageFromSource(imageSource);
            if (mat.empty()) {
                promise.reject("ERROR", "Failed to read image");
                return;
            }

            Size srcSize = mat.size();

            double ratio = getScaleRatio(srcSize);
            int w = (int) Math.round(srcSize.width / ratio);
            int h = (int) Math.round(srcSize.height / ratio);
            resized = new Mat();
            Imgproc.resize(mat, resized, new Size(w, h));

            grayForScores = new Mat();
            if (resized.channels() == 4) {
                Imgproc.cvtColor(resized, grayForScores, Imgproc.COLOR_RGBA2GRAY);
            } else if (resized.channels() == 3) {
                Imgproc.cvtColor(resized, grayForScores, Imgproc.COLOR_BGR2GRAY);
            } else {
                grayForScores = resized.clone();
            }

            List<MatOfPoint> contours = findContours(mat);

            Bundle data = new Bundle();
            if (!contours.isEmpty()) {
                Quadrilateral quad = getQuadrilateral(contours, srcSize, grayForScores);
                if (quad != null) {
                    this.lastDetectedRectangle = quad;
                    data.putBundle("detectedRectangle", quad.toBundle());
                } else {
                    data.putBoolean("detectedRectangle", false);
                }
            } else {
                data.putBoolean("detectedRectangle", false);
            }

            promise.resolve(Arguments.fromBundle(data));
        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage());
        } finally {
            if (grayForScores != null) grayForScores.release();
            if (resized != null) resized.release();
            if (mat != null) mat.release();
        }
    }

    /** קלט: path/file:// או base64; פלט: newImagePath (file://...) */
    @ReactMethod
    public void cropAndPerspectiveTransformCorrection(String imageSource, ReadableMap points, Promise promise) {
        Mat imageMat = null, doc = null, blur = null;
        try {
            imageMat = readImageFromSource(imageSource);
            if (imageMat.empty()) {
                promise.reject("ERROR", "Failed to read image");
                return;
            }

            Size srcSize = imageMat.size();
            Log.i(TAG, "cropAndPerspectiveTransformCorrection " + srcSize.width + "x" + srcSize.height);

            Point tl = new Point(points.getMap("topLeft").getDouble("x"),     points.getMap("topLeft").getDouble("y"));
            Point tr = new Point(points.getMap("topRight").getDouble("x"),    points.getMap("topRight").getDouble("y"));
            Point br = new Point(points.getMap("bottomRight").getDouble("x"), points.getMap("bottomRight").getDouble("y"));
            Point bl = new Point(points.getMap("bottomLeft").getDouble("x"),  points.getMap("bottomLeft").getDouble("y"));

            Point[] selectedPoints = new Point[]{tl, tr, br, bl};
            selectedPoints = maybeScaleFromDisplay(points, srcSize, selectedPoints);
            for (Point p : selectedPoints) clampToImage(p, srcSize);
            Point[] ordered = sortPoints(selectedPoints);

            doc = fourPointTransform(imageMat, ordered);
            if (doc.empty() || doc.width() <= 0 || doc.height() <= 0) {
                promise.reject("ERROR", "warpPerspective produced empty output");
                return;
            }

            // שיפור חדות עדין
            blur = new Mat();
            Imgproc.GaussianBlur(doc, blur, new Size(0, 0), 0.8);
            Core.addWeighted(doc, 1.15, blur, -0.15, 0, doc);

            // כתיבה לקובץ בקאש והחזרה כנתיב:
            String outPath = writeJpegToCache(doc, 97);

            WritableMap res = Arguments.createMap();
            res.putString("newImagePath", outPath); // ← מחזירים נתיב בלבד
            promise.resolve(res);

        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage());
        } finally {
            if (blur != null) blur.release();
            if (doc != null) doc.release();
            if (imageMat != null) imageMat.release();
        }
    }
}