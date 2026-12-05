# Banking Operations Terminal

A command line interface for banking operations with visual enhancements.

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
