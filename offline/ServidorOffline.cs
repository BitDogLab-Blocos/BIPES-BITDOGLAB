using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;

class ServidorOffline
{
    static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        { ".html", "text/html; charset=utf-8" },
        { ".htm",  "text/html; charset=utf-8" },
        { ".js",   "application/javascript; charset=utf-8" },
        { ".mjs",  "application/javascript; charset=utf-8" },
        { ".css",  "text/css; charset=utf-8" },
        { ".json", "application/json; charset=utf-8" },
        { ".xml",  "application/xml; charset=utf-8" },
        { ".svg",  "image/svg+xml" },
        { ".png",  "image/png" },
        { ".jpg",  "image/jpeg" },
        { ".jpeg", "image/jpeg" },
        { ".gif",  "image/gif" },
        { ".webp", "image/webp" },
        { ".ico",  "image/x-icon" },
        { ".woff", "font/woff" },
        { ".woff2","font/woff2" },
        { ".ttf",  "font/ttf" },
        { ".mp3",  "audio/mpeg" },
        { ".wav",  "audio/wav" },
        { ".txt",  "text/plain; charset=utf-8" },
        { ".md",   "text/markdown; charset=utf-8" },
        { ".py",   "text/plain; charset=utf-8" }
    };

    static int GetFreePort()
    {
        var tcp = new TcpListener(IPAddress.Loopback, 0);
        tcp.Start();
        int port = ((IPEndPoint)tcp.LocalEndpoint).Port;
        tcp.Stop();
        return port;
    }

    static string GetMime(string path)
    {
        string ext = Path.GetExtension(path);
        string mime;
        if (!string.IsNullOrEmpty(ext) && MimeTypes.TryGetValue(ext, out mime))
            return mime;
        return "application/octet-stream";
    }

    static void Main(string[] args)
    {
        Console.Title = "BIPES-BitDogLab Offline";
        Stream zipStream = Assembly.GetExecutingAssembly().GetManifestResourceStream("site.zip");
        if (zipStream == null)
        {
            Console.WriteLine("ERRO: Recurso site.zip nao encontrado dentro do executavel.");
            Console.ReadKey();
            return;
        }

        var archive = new ZipArchive(zipStream, ZipArchiveMode.Read, false);
        var entries = new Dictionary<string, ZipArchiveEntry>(StringComparer.OrdinalIgnoreCase);
        foreach (var entry in archive.Entries)
        {
            if (!string.IsNullOrEmpty(entry.Name))
                entries[entry.FullName.Replace('\\', '/')] = entry;
        }

        int port = GetFreePort();
        string prefix = "http://127.0.0.1:" + port + "/";
        string startUrl = prefix + "src/pages/";

        var listener = new HttpListener();
        listener.Prefixes.Add(prefix);
        listener.Start();

        Console.WriteLine("============================================================");
        Console.WriteLine("  BIPES-BitDogLab Offline (100% local, sem internet)");
        Console.WriteLine("============================================================");
        Console.WriteLine("  Endereco : " + startUrl);
        Console.WriteLine("  Arquivos : " + entries.Count + " carregados direto da memoria");
        Console.WriteLine("  Mantenha esta janela aberta enquanto usa a plataforma.");
        Console.WriteLine("  Feche esta janela ou pressione Ctrl+C para encerrar.");
        Console.WriteLine("============================================================");

        bool noBrowser = args.Length > 0 && args[0] == "--no-browser";
        if (!noBrowser)
        {
            try { Process.Start(new ProcessStartInfo(startUrl) { UseShellExecute = true }); }
            catch { }
        }

        object zipLock = new object();
        while (listener.IsListening)
        {
            HttpListenerContext ctx;
            try { ctx = listener.GetContext(); }
            catch { break; }

            ThreadPool.QueueUserWorkItem(_ =>
            {
                try
                {
                    string rawPath = Uri.UnescapeDataString(ctx.Request.Url.AbsolutePath);
                    string rel = rawPath.TrimStart('/');
                    if (string.IsNullOrEmpty(rel) || rel.EndsWith("/"))
                        rel += "index.html";

                    ZipArchiveEntry entry;
                    if (!entries.TryGetValue(rel, out entry))
                    {
                        if (entries.TryGetValue(rel + "/index.html", out entry))
                        {
                            ctx.Response.StatusCode = 302;
                            ctx.Response.Headers["Location"] = rawPath.TrimEnd('/') + "/";
                            ctx.Response.Close();
                            return;
                        }
                        byte[] notFound = Encoding.UTF8.GetBytes("404 Not Found: " + rel);
                        ctx.Response.StatusCode = 404;
                        ctx.Response.ContentType = "text/plain; charset=utf-8";
                        ctx.Response.ContentLength64 = notFound.Length;
                        ctx.Response.OutputStream.Write(notFound, 0, notFound.Length);
                        ctx.Response.Close();
                        return;
                    }

                    byte[] data;
                    lock (zipLock)
                    {
                        using (var s = entry.Open())
                        using (var ms = new MemoryStream())
                        {
                            s.CopyTo(ms);
                            data = ms.ToArray();
                        }
                    }

                    ctx.Response.StatusCode = 200;
                    ctx.Response.ContentType = GetMime(entry.FullName);
                    ctx.Response.Headers["Cache-Control"] = "no-store";
                    ctx.Response.ContentLength64 = data.Length;
                    ctx.Response.OutputStream.Write(data, 0, data.Length);
                    ctx.Response.Close();
                }
                catch
                {
                    try { ctx.Response.Abort(); } catch { }
                }
            });
        }
    }
}
