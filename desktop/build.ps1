param(
    [Parameter(Mandatory=$true)][string]$Html,
    [string]$OutputZip
)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$version = (Get-Content (Join-Path $root 'package.json') -Raw | ConvertFrom-Json).version
if (!$OutputZip) { $OutputZip = Join-Path $root "Mosaumio-$version-Windows-x64.zip" }
if (!(Select-String -LiteralPath $Html -SimpleMatch -Quiet -Pattern 'id="ffPackData" type="application/json">{"libs":')) {
    throw 'Build the offline HTML first'
}
if ($version -notmatch '^\d+\.\d+\.\d+$') { throw 'Invalid version' }
$compiler = Join-Path $env:SystemRoot 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$work = Join-Path ([IO.Path]::GetTempPath()) ('mosaumio-' + [guid]::NewGuid())
$dist = Join-Path $work 'dist'
New-Item $dist -ItemType Directory -Force | Out-Null
try {
    $sdk = Join-Path $work 'sdk.zip'
    $url = 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg'
    Invoke-WebRequest $url -OutFile $sdk -UseBasicParsing
    if ((Get-FileHash $sdk -Algorithm SHA256).Hash -ne 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74') {
        throw 'WebView2 SDK checksum mismatch'
    }
    Expand-Archive $sdk (Join-Path $work 'sdk')
    Copy-Item "$work/sdk/lib/net462/Microsoft.Web.WebView2.Core.dll","$work/sdk/lib/net462/Microsoft.Web.WebView2.WinForms.dll","$work/sdk/runtimes/win-x64/native/WebView2Loader.dll" $dist
    Copy-Item "$work/sdk/LICENSE.txt" "$dist/WebView2-LICENSE.txt"
    Copy-Item "$work/sdk/NOTICE.txt" "$dist/WebView2-NOTICE.txt"
    Copy-Item -LiteralPath $Html -Destination "$dist/Mosaumio.html"
    $exe = "Mosaumio-$version.exe"
    Set-Content "$work/version.cs" -Encoding ASCII -Value @"
using System.Reflection;
[assembly: AssemblyTitle("Mosaumio")]
[assembly: AssemblyProduct("Mosaumio")]
[assembly: AssemblyVersion("$version.0")]
[assembly: AssemblyFileVersion("$version.0")]
[assembly: AssemblyInformationalVersion("$version")]
"@
    Copy-Item "$PSScriptRoot/Mosaumio.cs" "$work/Mosaumio.cs"
    Push-Location $work
    try {
        $diagnostics = & $compiler /nologo /target:winexe /platform:x64 /codepage:65001 /optimize+ "/out:dist\$exe" /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:dist\Microsoft.Web.WebView2.Core.dll /r:dist\Microsoft.Web.WebView2.WinForms.dll version.cs Mosaumio.cs 2>&1
        if ($LASTEXITCODE -ne 0) { throw "Windows compilation failed ($LASTEXITCODE) $diagnostics" }
    } finally { Pop-Location }
    $info = (Get-Item -LiteralPath (Join-Path $dist $exe)).VersionInfo
    if ($info.FileVersion -ne "$version.0" -or $info.ProductVersion -ne $version -or $info.OriginalFilename -ne $exe) {
        throw "Unexpected Windows version metadata for $exe"
    }
    Compress-Archive -Path "$dist/*" -DestinationPath $OutputZip -Force
} finally {
    if ((Split-Path $work -Leaf) -match '^mosaumio-[a-f0-9-]{36}$') { Remove-Item -LiteralPath $work -Recurse -Force }
}
