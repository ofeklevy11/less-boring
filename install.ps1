# less-boring: one command installs everything on Windows. No admin rights, no changes to your PATH.
#   irm https://raw.githubusercontent.com/ofeklevy11/less-boring/main/install.ps1 | iex
# Options go to setup.mjs: .\install.ps1 --no-voice   (or $env:LESS_BORING_ARGS='--no-voice' before the one line command)
& {
  $ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $opt = @($args); if ($env:LESS_BORING_ARGS) { $opt += $env:LESS_BORING_ARGS -split '\s+' }
  $repo = 'ofeklevy11/less-boring'; $ref = $env:LESS_BORING_REF; if (-not $ref) { $ref = 'main' }
  $homeLb = $env:LESS_BORING_HOME; if (-not $homeLb) { $homeLb = Join-Path $env:USERPROFILE '.less-boring' }
  $v = '24.24.0'; New-Item -ItemType Directory -Force $homeLb | Out-Null
  $tmp = Join-Path ([IO.Path]::GetTempPath()) ('lb-' + [guid]::NewGuid().ToString('N')); New-Item -ItemType Directory $tmp | Out-Null
  function Fetch($url, $to) { for ($i = 1; ; $i++) { try { Invoke-WebRequest -UseBasicParsing $url -OutFile $to; return } catch { if ($i -ge 3) { throw }; Start-Sleep 3 } } }
  $code = 1
  try {
    $node = $null; $own = Get-Command node.exe -ErrorAction SilentlyContinue; $try = @((Join-Path $homeLb 'node\node.exe')); if ($own) { $try += $own.Source }
    foreach ($n in $try) { if ((Test-Path $n) -and (Test-Path (Join-Path (Split-Path $n) 'npm.cmd'))) { $x = & $n -p 'process.versions.node'; if ($x -and ([version]$x -ge [version]'22.12.0')) { $node = $n; break } } }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    if (-not $node) {
      $arm = ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') -or ($env:PROCESSOR_ARCHITEW6432 -eq 'ARM64')
      if ($arm) { $p = 'win-arm64'; $h = 'e182bd1026a6811c5ef22d8380dcc0bbb78006f752ee911f830f9b418e0da22f' } else { $p = 'win-x64'; $h = '97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc' }
      Write-Host "[node] downloading a private Node.js $v (your own Node, if any, is not touched)"
      $zip = Join-Path $tmp 'node.zip'; Fetch "https://nodejs.org/dist/v$v/node-v$v-$p.zip" $zip
      $sha = [Security.Cryptography.SHA256]::Create(); $s = [IO.File]::OpenRead($zip); $got = -join ($sha.ComputeHash($s) | ForEach-Object { $_.ToString('x2') }); $s.Close()
      if ($got -ne $h) { throw 'The Node.js download is damaged, nothing was installed. Run the command again.' }
      $new = Join-Path $homeLb 'n'; $to = Join-Path $homeLb 'node'; foreach ($d in $new, $to) { if (Test-Path $d) { Remove-Item -Recurse -Force $d } }
      [IO.Compression.ZipFile]::ExtractToDirectory($zip, $new); Move-Item (Join-Path $new "node-v$v-$p") $to; Remove-Item -Recurse -Force $new; $node = Join-Path $to 'node.exe'
    }
    $src = $PSScriptRoot
    if (-not $src -or -not (Test-Path (Join-Path $src 'skills\less-boring\setup\setup.mjs'))) {
      Write-Host '[skill] downloading less-boring'; $zip = Join-Path $tmp 'src.zip'; Fetch "https://codeload.github.com/$repo/zip/$ref" $zip
      [IO.Compression.ZipFile]::ExtractToDirectory($zip, (Join-Path $tmp 'src')); $src = (Get-ChildItem (Join-Path $tmp 'src') | Select-Object -First 1).FullName
    }
    & $node (Join-Path $src 'skills\less-boring\setup\setup.mjs') @opt; $code = $LASTEXITCODE
  } catch { Write-Host "STOPPED: $($_.Exception.Message)" } finally { Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue }
  if ($code -ne 0) { $global:LASTEXITCODE = $code; if ($PSCommandPath) { exit $code } }
} @args
