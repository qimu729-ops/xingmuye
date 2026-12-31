# Only the LRCA build is sealed. No SDK, BDS, system data or credentials.
param([Parameter(Mandatory)][string]$Dll,[Parameter(Mandatory)][string]$OutFile)
$ErrorActionPreference='Stop'
$cert=[System.Security.Cryptography.X509Certificates.X509Certificate2]::CreateFromPem([IO.File]::ReadAllText("$PSScriptRoot/recipient.pem"))
$inputBytes=[IO.File]::ReadAllBytes((Resolve-Path -LiteralPath $Dll).Path)
$info=[System.Security.Cryptography.Pkcs.ContentInfo]::new($inputBytes)
$algorithm=[System.Security.Cryptography.Pkcs.AlgorithmIdentifier]::new([System.Security.Cryptography.Oid]::new('2.16.840.1.101.3.4.1.42'))
$cms=[System.Security.Cryptography.Pkcs.EnvelopedCms]::new($info,$algorithm)
$cms.Encrypt([System.Security.Cryptography.Pkcs.CmsRecipient]::new($cert))
[IO.File]::WriteAllBytes($OutFile,$cms.Encode())
Write-Host "R39 SHA256 $([Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($inputBytes)))"
