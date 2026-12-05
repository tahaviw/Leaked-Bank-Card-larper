// CLI entry point for banking operations
const readline = require('readline');
const accountService = require('./accounts');
const cardService = require('./cardService');
const authService = require('./authorizationService');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const menuOptions = [
  'Provision Bank Account',
  'Card Balance Lookup',
  'Authorization Stress / Lockout',
  'Exit'
];

// ANSI color codes for distinct option styling
const GREEN = "\x1b[92m";
const CYAN = "\x1b[96m";
const RED = "\x1b[91m";
const DIM_GRAY = "\x1b[90m";
const RESET = "\x1b[0m";

// Fixed box width: 47 chars wide (includes room for option number, text, and ANSI codes)
// ┌───────────────────────────────────────────────┐ = 47 dashes
const BOX_WIDTH = 47;

// Semantic colors for output formatting
const SUCCESS_GREEN = "\x1b[32m";
const CYAN_BOLD = "\x1b[96m";
const WARNING_YELLOW = "\x1b[93m";
const BOLD_RED = "\x1b[91m";
const WHITE = "\x1b[97m";
const RESET_ALL = "\x1b[0m";

// Build the boxed menu layout with clean Unicode borders
// Box is fixed at 47 chars wide to ensure consistent right-border alignment
function printBoxedMenu() {
  const topBorder = `┌${'─'.repeat(BOX_WIDTH)}┐`;
  const bottomBorder = `└${'─'.repeat(BOX_WIDTH)}┘`;

  console.log(topBorder);
  console.log(`│ ${'Please select an operation:'.padEnd(BOX_WIDTH - 2)} │`);

  menuOptions.forEach((option, index) => {
    const numberColor = [GREEN, CYAN, RED, DIM_GRAY][index];
    const displayedOption = `${numberColor}[${index + 1}]${RESET} ${option}`;
    // Pad to fill the box width (minus the 2 chars for side borders)
    const optionLine = `${displayedOption.padEnd(BOX_WIDTH - 2)}`;
    console.log(`│ ${optionLine}          │`);
  });

  // Empty line inside box for visual breathing room
  console.log(`│ ${' '.repeat(BOX_WIDTH - 2)} │`);
  console.log(bottomBorder);
}

function askQuestion(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

function formatTimestamp() {
  return new Date().toLocaleTimeString('en-US', { hour12: false });
}

// Styled header with boxed border
function printHeader() {
  const logo = [
    `${GREEN}        ██╗${RESET}`,
    `${GREEN}   ███████╗${RESET}`,
    `${GREEN}  ██╔═════╝${RESET}`,
    `${GREEN}  ███████╗ ${RESET}`,
    `${GREEN}  ╚═════██╗${RESET}`,
    `${GREEN}  ███████╔╝${RESET}`,
    `${GREEN}  ╚══██╔═╝ ${RESET}`,
    `${WHITE}  -----------------${RESET}`,
  ].join("\n");

  console.log(logo);
  console.log('\n' + '─'.repeat(BOX_WIDTH));
  console.log(`  ${'BANKING OPERATIONS TERMINAL'.padEnd(BOX_WIDTH - 4)}`);
  console.log('─'.repeat(BOX_WIDTH) + '\n');
}

// Print a status line with semantic coloring
function printStatusLine(prefix, value, color) {
  console.log(`${color}${prefix}${RESET}${WHITE}: ${RESET}${value}${RESET}`);
}

// Print a success/styled message
function printSuccess(message) {
  console.log(`${SUCCESS_GREEN}${message}${RESET}`);
}

// Print a warning message
function printWarning(message) {
  console.log(`${WARNING_YELLOW}${message}${RESET}`);
}

// Print an error/blocked message
function printError(message) {
  console.log(`${BOLD_RED}${message}${RESET}`);
}

// Print a formatted key-value pair with semantic color for the key
function printColoredKV(label, value, color) {
  console.log(`${color}${label}${RESET}: ${value}`);
}

async function provisionAccount() {
  printHeader();
  console.log('  PROVISION NEW BANK ACCOUNT\n');

  const holderName = await askQuestion('  Enter account holder name: ');
  if (!holderName.trim()) {
    console.log('  >>> Holder name is required');
    await wait(1000);
    return;
  }

  const currency = await askQuestion('  Enter currency (default USD): ') || 'USD';

  const initialStr = await askQuestion('  Enter initial balance (default 0): ') || '0';
  const initialBalance = parseFloat(initialStr) || 0;

  console.log('\n  >>> Generating account...');

  const account = accountService.provisionAccount(holderName.trim(), currency, initialBalance);

  console.log('\n  ─────────────────────────────────');
  console.log(`  ${'ACCOUNT CONFIRMATION'.padEnd(BOX_WIDTH - 21)}`);
  console.log('  ─────────────────────────────────');
  printColoredKV('Account ID', account.id, CYAN_BOLD);
  printColoredKV('Account Number', account.accountNumber, CYAN_BOLD);
  printColoredKV('Routing Number', account.routingNumber, CYAN_BOLD);
  printColoredKV('Holder Name', account.holderName, CYAN_BOLD);
  printColoredKV('Currency', account.currency, CYAN_BOLD);
  console.log(`  ${SUCCESS_GREEN}Initial Balance: ${account.balance.toFixed(2)}${RESET}`);
  printColoredKV('Created At', new Date(account.createdAt).toLocaleString(), CYAN_BOLD);
  console.log('  ─────────────────────────────────\n');

  await wait(1500);
}

async function cardBalanceLookup() {
  printHeader();
  console.log('  CARD BALANCE LOOKUP\n');

  const cardNumber = await askQuestion('  Enter card number: ');
  if (!cardNumber.trim()) {
    console.log('  >>> Card number is required');
    await wait(1000);
    return;
  }

  console.log('  >>> Retrieving card balance...');

  try {
    const result = cardService.lookupBalance(cardNumber.trim());

    console.log('\n  ─────────────────────────────────');
    console.log(`  ${'CARD BALANCE REPORT'.padEnd(BOX_WIDTH - 21)}`);
    console.log('  ─────────────────────────────────');
    printColoredKV('Card', result.cardNumber, CYAN_BOLD);
    printColoredKV('Status', result.status, result.status === 'APPROVED' ? SUCCESS_GREEN : BOLD_RED);
    console.log(`  ${SUCCESS_GREEN}Balance: $${result.balance.toFixed(2)}${RESET}`);
    printColoredKV('Last Checked', new Date(result.lastChecked).toLocaleString(), CYAN_BOLD);
    console.log('  ─────────────────────────────────\n');
  } catch (error) {
    printError(`Error: ${error.message}\n`);
  }

  await wait(1500);
}

async function authorizationLockout() {
  printHeader();
  console.log('  AUTHORIZATION STRESS / LOCKOUT\n');

  const cardNumber = await askQuestion('  Enter target card number: ');
  if (!cardNumber.trim()) {
    console.log('  >>> Card number is required');
    await wait(1000);
    return;
  }

  const rateStr = await askQuestion('  Enter delay between requests (ms, default 500): ') || '500';
  const rate = parseInt(rateStr) || 500;
  const amountStr = await askQuestion('  Enter transaction amount (default 25.00): ') || '25.00';
  const amount = parseFloat(amountStr) || 25.00;
  const maxAttemptsStr = await askQuestion('  Enter number of spam trials (default 50): ') || '50';
  const maxAttempts = parseInt(maxAttemptsStr) || 50;

  console.log('\n  >>> Starting authorization sequence...');
  printColoredKV('Target card', `${cardNumber.trim().slice(0, 6)}${cardNumber.trim().slice(-4).padStart(4, '*')}`, CYAN_BOLD);
  printColoredKV('Delay', `${rate}ms per request`, CYAN_BOLD);
  console.log(`  ${CYAN_BOLD}Amount: $${amount.toFixed(2)}${RESET}`);
  printColoredKV('Trials', `${maxAttempts}`, CYAN_BOLD);
  console.log('  (Press Ctrl+C to stop early)\n');

  try {
    const results = await authService.runLockoutSequence(cardNumber.trim(), { amount, rate, maxAttempts });

    console.log('\n  ─────────────────────────────────');
    console.log('  AUTHORIZATION RESULTS');
    console.log('  ─────────────────────────────────');

    results.forEach(r => {
      const statusIcon = r.status === 'APPROVED' ? '✓' : r.status === 'DECLINED' ? '✗' : '🔒';
      const statusColor = r.status === 'APPROVED' ? SUCCESS_GREEN : r.status === 'DECLINED' ? BOLD_RED : WARNING_YELLOW;
      const amountColor = SUCCESS_GREEN;
      console.log(`  [${r.attempt.toString().padStart(2, '0')}] ${statusColor}${statusIcon}${RESET} ${statusColor}${r.status}${RESET} - ${amountColor}$${r.amount.toFixed(2)}${RESET} - ${r.requestId}`);
    });

    // Find block event
    const blocked = results.find(r => r.status === 'BLOCKED');
    if (blocked) {
      printWarning(`\n  >>> CARD BLOCKED after ${blocked.attempt} attempts`);
      printError(`  >>> Last response: ${blocked.responseMessage}`);
    }

    console.log('  ─────────────────────────────────\n');
  } catch (error) {
    printError(`\n  >>> Sequence interrupted: ${error.message}\n`);
  }

  await wait(2000);
}

async function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  try {
    while (true) {
      await printBoxedMenu();
      const choice = await askQuestion('  Enter selection (1-4): ');

      const selection = parseInt(choice);

      switch (selection) {
        case 1:
          await provisionAccount();
          break;
        case 2:
          await cardBalanceLookup();
          break;
        case 3:
          await authorizationLockout();
          break;
        case 4:
          console.log('\n  >>> Goodbye!\n');
          rl.close();
          return;
        default:
          printWarning('  >>> Invalid selection. Please choose 1-4.');
          await wait(1000);
      }
    }
  } catch (error) {
    console.log('\n  >>> Application terminated\n');
    rl.close();
  }
}

run();