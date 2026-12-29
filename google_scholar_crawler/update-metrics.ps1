#requires -Version 7.0
param(
    [string]$OutputFile = (Join-Path $PSScriptRoot '../_data/profile_metrics.json'),
    [switch]$StarsOnly,
    [switch]$CitationsOnly
)

$ErrorActionPreference = 'Stop'
if ($StarsOnly -and $CitationsOnly) { throw 'Choose at most one of -StarsOnly and -CitationsOnly.' }
$OutputFile = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputFile)
$config = Get-Content -LiteralPath (Join-Path $PSScriptRoot '../_config.yml') -Raw -Encoding utf8
$scholar = [regex]::Match($config, '(?m)^  googlescholar:.*[?&]user=([\w-]+)').Groups[1].Value
$github = [regex]::Match($config, '(?m)^  github:\s*"?([a-zA-Z0-9-]+)').Groups[1].Value

function Get-ScholarCitations {
    if (!$scholar) { throw 'Missing author.googlescholar in _config.yml' }
    $url = "https://scholar.google.com/citations?user=$scholar&hl=zh-CN"
    $html = (Invoke-WebRequest -Uri $url -TimeoutSec 25 -UserAgent 'HomepageProfileMetrics/1.0').Content
    # The first cell in Scholar's statistics table is the all-time total.
    $table = [regex]::Match($html, '(?s)<table[^>]+id="gsc_rsb_st"[^>]*>(.*?)</table>').Groups[1].Value
    $cell = [regex]::Match($table, '<td class="gsc_rsb_std">([^<]*)</td>').Groups[1].Value.Trim()
    if ($cell -notmatch '^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)$') {
        throw 'Google Scholar did not return an all-time citation count.'
    }
    return [long]($cell -replace ',', '')
}

function Get-GitHubList([string]$Endpoint) {
    $headers = @{ Accept = 'application/vnd.github+json' }
    if ($env:GITHUB_TOKEN) { $headers.Authorization = "Bearer $env:GITHUB_TOKEN" }
    $separator = if ($Endpoint.Contains('?')) { '&' } else { '?' }
    $page = 1
    do {
        $url = "https://api.github.com/$Endpoint${separator}per_page=100&page=$page"
        $items = Invoke-RestMethod -Uri $url -Headers $headers -TimeoutSec 15 -MaximumRetryCount 1 -RetryIntervalSec 2
        if ($items -isnot [array]) { throw "Invalid GitHub list for $Endpoint" }
        $items
        $page++
    } while ($items.Count -eq 100)
}

function Get-RepositoryStars {
    if (!$github) { throw 'Missing author.github in _config.yml' }
    $organizations = @(Get-GitHubList "users/$github/orgs" | ForEach-Object { $_.login } | Sort-Object -Unique)
    $seen = @{}
    $totals = [ordered]@{}
    foreach ($owner in @($github) + $organizations) {
        if ($owner -notmatch '^[a-zA-Z0-9-]+$') { throw 'Invalid GitHub owner.' }
        $endpoint = if ($owner -eq $github) { "users/$owner/repos?type=owner" } else { "orgs/$owner/repos?type=public" }
        $repos = @(Get-GitHubList $endpoint)
        if ($owner -eq $github -and !$repos.Count) { throw 'Missing personal repositories.' }
        $totals[$owner] = 0
        foreach ($repo in $repos) {
            if (!$repo.id -or $repo.owner.login -ne $owner -or $repo.fork -isnot [bool] -or
                $repo.private -isnot [bool] -or [string]$repo.stargazers_count -notmatch '^[0-9]+$') {
                throw "Incomplete repository data for $owner"
            }
            if ($repo.fork -or $repo.private -or $seen.ContainsKey($repo.id)) { continue }
            $seen[$repo.id] = $true
            $totals[$owner] += $repo.stargazers_count
        }
    }
    return [ordered]@{ value = [long]($totals.Values | Measure-Object -Sum).Sum; owners = $totals }
}

$metrics = @{}
if (Test-Path -LiteralPath $OutputFile) {
    $metrics = Get-Content -LiteralPath $OutputFile -Raw -Encoding utf8 | ConvertFrom-Json -AsHashtable
}
$sources = [ordered]@{}
if (!$CitationsOnly) { $sources.stars = $github }
if (!$StarsOnly) { $sources.citations = $scholar }
$failures = @()
foreach ($key in $sources.Keys) {
    try {
        $record = if ($key -eq 'stars') { Get-RepositoryStars } else { [ordered]@{ value = Get-ScholarCitations } }
        $record.account = $sources[$key]
        $record.checked = [DateTime]::UtcNow.AddHours(8).ToString('yyyy-MM-dd')
        $metrics[$key] = $record
        Write-Output "$key ($($sources[$key])) = $($record.value)"
    } catch {
        $failures += "Could not refresh $key. $($_.Exception.Message)"
    }
}

# Preserve each failed source's last successful count and date.
if ($failures.Count -lt $sources.Count) {
    $json = ($metrics | ConvertTo-Json -Depth 4) -replace "\r\n", "`n"
    [IO.File]::WriteAllText("$OutputFile.tmp", "$json`n")
    [IO.File]::Move("$OutputFile.tmp", $OutputFile, $true)
}
if ($failures.Count) { throw ($failures -join [Environment]::NewLine) }
