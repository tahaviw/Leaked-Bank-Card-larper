# Banking Operations Terminal

A command-line interface for banking operations with visual enhancements.

## Overview

This CLI tool provides banking operations through a terminal interface with colored output and boxed menus. It demonstrates terminal UI styling using ANSI escape codes.

## Prerequisites

- Node.js installed on your system
- No external dependencies required - uses only built-in Node.js modules

## Installation

1. Clone or navigate to the project directory:
   ```
   cd accounts-clone
   ```

2. Install dependencies (if not already installed):
   ```
   npm install
   ```

## Usage

Run the CLI tool:

```
npm run bot
```
Or Run :

```
node index
```

## Menu Options

The following options are available:

1. **Provision Bank Account** - Create a new bank account
   - Enter account holder name
   - Specify currency (default: USD)
   - Set initial balance (default: 0)

2. **Card Balance Lookup** - Check card balance
   - Enter card number
   - View balance, status, and last checked date

3. **Authorization Stress / Lockout** - Test authorization limits
   - Enter target card number
   - Set delay between requests (ms)
   - Enter transaction amount
   - Set number of spam trials

4. **Exit** - Terminate the application

## Visual Features

- Box-drawn menu layout using Unicode characters (┌, ─, ┐, │, └, ┘)
- Distinct colors for each menu option
- Semantic colors for status indicators:
  - Green: success/active states
  - Cyan: metadata/IDs
  - Yellow: warnings/processing
  - Bold red: blocked/declined alerts
- All styles reset cleanly after each line

## Output Example

```
┌───────────────────────────────────────────────┐
│ Please select an operation:                   │
│ [1] Provision Bank Account                    │
│ [2] Card Balance Lookup                       │
│ [3] Authorization Stress / Lockout            │
│ [4] Exit                                      │
│                                               │
└───────────────────────────────────────────────┘
  Enter selection (1-4): 
```

## Development

- No external npm packages required
- All styling uses built-in ANSI escape codes
- Core banking logic separate from UI formatting
