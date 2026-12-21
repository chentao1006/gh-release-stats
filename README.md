# GitHub Advanced Release Tracker

This is a simple web-based tool to track and visualize download statistics for GitHub releases.

## Usage

1. Visit [https://chentao1006.github.io/gh-release-stats/](https://chentao1006.github.io/gh-release-stats/)
2. Enter a GitHub repository in the format `username/repository`
3. Click "Track Releases" to view the download statistics

## Features

- Displays a chart of download counts per release
- Shows an estimated daily average per release, calculated from cumulative downloads since publication (not historical daily counts)
- Includes a date view with a selectable calendar date range; it repeats the average of the loaded releases' estimated daily downloads because historical daily counts are unavailable
- Shows individual asset downloads and total downloads
- Provides a detailed table of release information
- Saves search history locally for quick re-querying