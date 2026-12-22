# GitHub Advanced Release Tracker

This is a simple web-based tool to track and visualize download statistics for GitHub releases.

## Usage

1. Visit [https://chentao1006.github.io/gh-release-stats/](https://chentao1006.github.io/gh-release-stats/)
2. Enter a GitHub repository in the format `username/repository`
3. Click "Track Releases" to view the download statistics
4. Copy the resulting URL (for example, `?repo=chentao1006%2Fbrowsync`) to share or reopen the same repository directly

## Features

- Displays a chart of download counts per release
- Shows an estimated daily average per release, calculated from cumulative downloads divided by the days until the next release, or through today for the latest release (UTC dates; not historical daily counts)
- Includes a date view with a selectable calendar date range; it plots a stepped estimated daily average for each release period. Releases published on the same UTC date are combined; date filters clip the period without changing its average. Older releases may receive downloads after a newer release, so this is an approximation
- Shows individual asset downloads and total downloads
- Provides a detailed table of release information
- Saves search history and the selected chart view locally across page reloads
