$ErrorActionPreference = "Stop"

# On Windows two WEBrick instances can bind to the same port and race to rebuild _site.
$listeners = [System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners()
foreach ($endpoint in $listeners) {
    if ($endpoint.Port -in 4000, 35729 -and $endpoint.Address.ToString() -in '127.0.0.1', '0.0.0.0', '::') {
        Write-Warning "Port $($endpoint.Port) is in use. Check http://127.0.0.1:4000/ or stop the previous preview with Ctrl+C before restarting."
        return
    }
}

$rubyBin = "D:\Ruby31-x64\bin"
if (-not (Test-Path "$rubyBin\bundle.bat" -PathType Leaf)) {
    $rubyBin = "C:\Ruby31-x64\bin"
}
if (-not (Test-Path "$rubyBin\bundle.bat" -PathType Leaf)) {
    throw "Ruby 3.1 with Bundler not found under D:\Ruby31-x64 or C:\Ruby31-x64."
}

$previousPath = $env:PATH
Push-Location -LiteralPath (Join-Path $PSScriptRoot '../..')
try {
    $env:PATH = "$rubyBin;$previousPath"
    & "$rubyBin\bundle.bat" exec jekyll serve --livereload --host 127.0.0.1
}
finally {
    $env:PATH = $previousPath
    Pop-Location
}
