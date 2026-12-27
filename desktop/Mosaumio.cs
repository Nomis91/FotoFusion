using System;
using System.IO;
using System.Diagnostics;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal sealed class Mosaumio : Form
{
    private readonly WebView2 view = new WebView2();
    private readonly Uri home = new Uri(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Mosaumio.html"));

    [STAThread]
    static void Main()
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new Mosaumio());
    }

    private Mosaumio()
    {
        Text = "Mosaumio";
        WindowState = FormWindowState.Maximized;
        MinimumSize = new System.Drawing.Size(800, 600);
        view.Dock = DockStyle.Fill;
        Controls.Add(view);
        Shown += Start;
    }

    private async void Start(object sender, EventArgs args)
    {
        try
        {
            if (!File.Exists(home.LocalPath))
                throw new FileNotFoundException("Bitte die gesamte ZIP-Datei entpacken.\nExtract the complete ZIP first.");
            string profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Mosaumio", "WebView2");
            var environment = await CoreWebView2Environment.CreateAsync(null, profile);
            if (IsDisposed) return;
            await view.EnsureCoreWebView2Async(environment);
            var core = view.CoreWebView2;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.AreHostObjectsAllowed = false;
            core.Settings.IsWebMessageEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = true;
            core.Settings.IsSwipeNavigationEnabled = false;
            core.NavigationStarting += (s, e) => {
                Uri target;
                if (!Uri.TryCreate(e.Uri, UriKind.Absolute, out target) || target != home) e.Cancel = true;
            };
            core.NewWindowRequested += (s, e) => {
                e.Handled = true;
                Uri url;
                if (!e.IsUserInitiated || !Uri.TryCreate(e.Uri, UriKind.Absolute, out url) ||
                    url.Scheme != "https" || url.Host != "github.com" ||
                    !(url.AbsolutePath + "/").StartsWith("/Nomis91/FotoFusion/", StringComparison.OrdinalIgnoreCase)) return;
                try { Process.Start(new ProcessStartInfo(url.AbsoluteUri) { UseShellExecute = true }); }
                catch (Exception ex) { MessageBox.Show(this, ex.Message, Text); }
            };
            core.DownloadStarting += (s, e) => {
                // Open modal dialogs after the WebView2 callback has returned.
                var deferral = e.GetDeferral();
                e.Handled = true;
                BeginInvoke(new Action(() => {
                    try
                    {
                        using (var dialog = new SaveFileDialog())
                        {
                            dialog.FileName = Path.GetFileName(e.ResultFilePath);
                            dialog.OverwritePrompt = true;
                            if (dialog.ShowDialog(this) == DialogResult.OK) e.ResultFilePath = dialog.FileName;
                            else e.Cancel = true;
                        }
                    }
                    finally { deferral.Complete(); }
                }));
            };
            view.Source = home;
        }
        catch (Exception ex)
        {
            MessageBox.Show(this, ex.Message + "\n\nMicrosoft Edge WebView2 Runtime (x64)\nhttps://developer.microsoft.com/microsoft-edge/webview2/",
                Text, MessageBoxButtons.OK, MessageBoxIcon.Error);
            Close();
        }
    }
}
