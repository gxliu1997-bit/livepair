using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using Windows.Globalization;
using Windows.Graphics.Imaging;
using Windows.Media.Ocr;
using Windows.Storage;
using Windows.Storage.Streams;

public class WinOcrTool
{
    private static OcrEngine CreateEngine()
    {
        var lang = new Language("zh-Hans-CN");
        if (OcrEngine.IsLanguageSupported(lang))
        {
            return OcrEngine.TryCreateFromLanguage(lang);
        }
        return OcrEngine.TryCreateFromUserProfileLanguages();
    }

    private static T WaitWinRt<T>(Windows.Foundation.IAsyncOperation<T> op)
    {
        if (op.Status == Windows.Foundation.AsyncStatus.Completed) return op.GetResults();
        using (var ev = new ManualResetEventSlim(false))
        {
            op.Completed = (info, status) => { ev.Set(); };
            if (op.Status != Windows.Foundation.AsyncStatus.Started) ev.Set();
            ev.Wait(15000);
        }
        return op.GetResults();
    }

    private static OcrResult RecognizeFileSync(OcrEngine engine, string absPath)
    {
        StorageFile file = WaitWinRt(StorageFile.GetFileFromPathAsync(absPath));
        using (IRandomAccessStream stream = WaitWinRt(file.OpenAsync(FileAccessMode.Read)))
        {
            BitmapDecoder decoder = WaitWinRt(BitmapDecoder.CreateAsync(stream));
            uint w = decoder.PixelWidth;
            uint h = decoder.PixelHeight;
            BitmapTransform transform = new BitmapTransform();
            uint maxDim = Math.Max(w, h);
            if (maxDim > 2400)
            {
                double scale = 2400.0 / maxDim;
                transform.ScaledWidth = Math.Max(1u, (uint)Math.Round(w * scale));
                transform.ScaledHeight = Math.Max(1u, (uint)Math.Round(h * scale));
                transform.InterpolationMode = BitmapInterpolationMode.Linear;
            }

            using (SoftwareBitmap sb = WaitWinRt(decoder.GetSoftwareBitmapAsync(
                BitmapPixelFormat.Bgra8,
                BitmapAlphaMode.Premultiplied,
                transform,
                ExifOrientationMode.RespectExifOrientation,
                ColorManagementMode.DoNotColorManage)))
            {
                return WaitWinRt(engine.RecognizeAsync(sb));
            }
        }
    }

    private static string CleanLine(string raw)
    {
        if (string.IsNullOrEmpty(raw)) return "";
        // Remove spurious spaces inserted by Windows OCR between adjacent CJK characters
        var sb = new StringBuilder(raw.Length);
        for (int i = 0; i < raw.Length; i++)
        {
            char c = raw[i];
            if (c == ' ' && i > 0 && i + 1 < raw.Length)
            {
                bool prevCjk = raw[i - 1] >= 0x4E00 && raw[i - 1] <= 0x9FFF;
                bool nextCjk = raw[i + 1] >= 0x4E00 && raw[i + 1] <= 0x9FFF;
                if (prevCjk && nextCjk) continue;
            }
            sb.Append(c);
        }
        return sb.ToString().Trim();
    }

    private static void RunSingle(string imgPath)
    {
        Console.OutputEncoding = Encoding.UTF8;
        var serializer = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
        var engine = CreateEngine();
        if (engine == null)
        {
            Console.WriteLine(serializer.Serialize(new { ok = false, error = "No WinRT OCR engine available" }));
            return;
        }
        try
        {
            string full = Path.GetFullPath(imgPath);
            OcrResult res = RecognizeFileSync(engine, full);
            var lines = new List<string>();
            foreach (var ln in res.Lines)
            {
                string cl = CleanLine(ln.Text);
                if (cl.Length > 0) lines.Add(cl);
            }
            string joined = string.Join("\n", lines);
            Console.WriteLine(serializer.Serialize(new { ok = true, text = joined, lines = lines }));
        }
        catch (Exception ex)
        {
            Console.WriteLine(serializer.Serialize(new { ok = false, error = ex.Message, text = "" }));
        }
    }

    private static void RunBatch(string vaultDir, string pathsListFile, string outJsonlFile)
    {
        Console.OutputEncoding = Encoding.UTF8;
        var linesIn = File.ReadAllLines(pathsListFile, Encoding.UTF8)
            .Where(l => !string.IsNullOrWhiteSpace(l))
            .ToArray();

        int total = linesIn.Length;
        int done = 0;
        int withText = 0;
        var results = new List<string>(linesIn.Length);
        var serializer = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };

        var engine = CreateEngine();
        if (engine == null) throw new Exception("Failed to initialize zh-Hans-CN OcrEngine");

        var t0 = DateTime.UtcNow;

        foreach (string entryLine in linesIn)
        {
            int tab = entryLine.IndexOf('\t');
            if (tab <= 0) continue;
            string id = entryLine.Substring(0, tab);
            string rel = entryLine.Substring(tab + 1);
            string abs = Path.GetFullPath(Path.Combine(vaultDir, rel.Replace('/', Path.DirectorySeparatorChar)));

            string textOut = "";
            if (File.Exists(abs))
            {
                try
                {
                    OcrResult r = RecognizeFileSync(engine, abs);
                    if (r != null && r.Lines != null && r.Lines.Count > 0)
                    {
                        var lns = new List<string>(r.Lines.Count);
                        foreach (var ln in r.Lines)
                        {
                            string cl = CleanLine(ln.Text);
                            if (cl.Length > 0) lns.Add(cl);
                        }
                        textOut = string.Join("\n", lns);
                    }
                }
                catch
                {
                    // Skip unreadable format
                }
            }

            if (textOut.Length > 0)
            {
                withText++;
                results.Add(serializer.Serialize(new { id = id, rel = rel, text = textOut }));
            }

            done++;
            if (done % 150 == 0 || done == total)
            {
                double sec = Math.Max(0.1, (DateTime.UtcNow - t0).TotalSeconds);
                Console.WriteLine(string.Format("[OCR] {0}/{1} ({2:F1} img/s) | withText={3}", done, total, done / sec, withText));
            }
        }

        File.WriteAllLines(outJsonlFile, results, new UTF8Encoding(false));
        Console.WriteLine("BATCH_DONE total=" + total + " withText=" + withText);
    }

    // Contact-sheet grid builder: input lines "label\tabsPath", outputs numbered contact sheet JPEG for visual inspection!
    private static void RunGrid(string listFile, string outJpg, int cols)
    {
        var items = File.ReadAllLines(listFile, Encoding.UTF8)
            .Where(l => !string.IsNullOrWhiteSpace(l))
            .Select(l => {
                int t = l.IndexOf('\t');
                return new { Label = l.Substring(0, t), Path = l.Substring(t + 1) };
            })
            .ToList();

        if (items.Count == 0) return;
        int cellW = 360;
        int cellH = 360;
        int rows = (int)Math.Ceiling(items.Count / (double)cols);

        using (var canvas = new Bitmap(cols * cellW, rows * cellH))
        using (var g = Graphics.FromImage(canvas))
        {
            g.Clear(Color.FromArgb(15, 23, 42));
            g.InterpolationMode = InterpolationMode.HighQualityBicubic;
            using (var font = new Font("Microsoft YaHei", 13, FontStyle.Bold))
            using (var bgBrush = new SolidBrush(Color.FromArgb(210, 0, 0, 0)))
            using (var fgBrush = new SolidBrush(Color.FromArgb(56, 189, 248)))
            using (var borderPen = new Pen(Color.FromArgb(51, 65, 85), 2))
            {
                for (int i = 0; i < items.Count; i++)
                {
                    int r = i / cols;
                    int c = i % cols;
                    int x = c * cellW;
                    int y = r * cellH;
                    try
                    {
                        using (var img = Image.FromFile(items[i].Path))
                        {
                            // Respect EXIF orientation tag (0x0112)
                            if (Array.IndexOf(img.PropertyIdList, 0x0112) >= 0)
                            {
                                int orient = img.GetPropertyItem(0x0112).Value[0];
                                if (orient == 6) img.RotateFlip(RotateFlipType.Rotate90FlipNone);
                                else if (orient == 3) img.RotateFlip(RotateFlipType.Rotate180FlipNone);
                                else if (orient == 8) img.RotateFlip(RotateFlipType.Rotate270FlipNone);
                            }
                            double scale = Math.Min((cellW - 8) / (double)img.Width, (cellH - 34) / (double)img.Height);
                            int dw = Math.Max(1, (int)(img.Width * scale));
                            int dh = Math.Max(1, (int)(img.Height * scale));
                            int dx = x + (cellW - dw) / 2;
                            int dy = y + 4 + (cellH - 34 - dh) / 2;
                            g.DrawImage(img, dx, dy, dw, dh);
                        }
                    }
                    catch { }
                    g.DrawRectangle(borderPen, x + 1, y + 1, cellW - 2, cellH - 2);
                    g.FillRectangle(bgBrush, x + 2, y + cellH - 30, cellW - 4, 28);
                    g.DrawString(items[i].Label, font, fgBrush, x + 6, y + cellH - 28);
                }
            }

            var jpgEncoder = ImageCodecInfo.GetImageDecoders().First(codec => codec.FormatID == ImageFormat.Jpeg.Guid);
            var encParams = new EncoderParameters(1);
            encParams.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, 86L);
            canvas.Save(outJpg, jpgEncoder, encParams);
        }
    }

    public static int Main(string[] args)
    {
        if (args.Length < 2)
        {
            Console.Error.WriteLine("Usage: winocr <single|batch|grid> ...");
            return 1;
        }
        string cmd = args[0].ToLowerInvariant();
        if (cmd == "single")
        {
            RunSingle(args[1]);
        }
        else if (cmd == "batch" && args.Length >= 4)
        {
            RunBatch(args[1], args[2], args[3]);
        }
        else if (cmd == "grid" && args.Length >= 3)
        {
            int cols = args.Length >= 4 ? int.Parse(args[3]) : 4;
            RunGrid(args[1], args[2], cols);
        }
        return 0;
    }
}
