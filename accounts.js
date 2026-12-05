// Account provisioning service
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const uuidv4 = () => crypto.randomUUID();

const ACCOUNTS_FILE = path.join(__dirname, 'accounts.json');

// Ensure accounts.json exists
if (!fs.existsSync(ACCOUNTS_FILE)) {
  fs.writeFileSync(ACCOUNTS_FILE, '{}');
}

class AccountService {
  // Provision a new bank account
  provisionAccount(holderName, currency = 'USD', initialBalance = 0) {
    const accountId = uuidv4();
    const accountNumber = this.generateAccountNumber();
    const routingNumber = this.generateRoutingNumber();
    const cardNumber = this.generateCardNumber();
    
    const account = {
      id: accountId,
      accountNumber,
      routingNumber,
      cardNumber,
      holderName,
      currency,
      balance: initialBalance,
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    };

    const accounts = this.loadAccounts();
    accounts[accountId] = account;
    this.saveAccounts(accounts);

    return account;
  }

  // Lookup account by ID
  getAccount(id) {
    const accounts = this.loadAccounts();
    return accounts[id] || null;
  }

  // List all accounts (masked)
  listAccounts() {
    const accounts = this.loadAccounts();
    return Object.values(accounts).map(({ holderName, accountNumber, currency, balance, createdAt }) => ({
      holderName,
      accountNumber: this.maskAccountNumber(accountNumber),
      currency,
      balance,
      createdAt
    }));
  }

  // Generate realistic account number
  generateAccountNumber() {
    const prefix = Math.floor(Math.random() * 900000) + 100000;
    const suffix = Math.floor(Math.random() * 90000000) + 10000000;
    return `${prefix}-${suffix}`;
  }

  // Generate routing number
  generateRoutingNumber() {
    const base = `${Math.floor(Math.random() * 1000) + 100}`;
    const checkDigit = this.computeCheckDigit(base);
    return `${base}-${checkDigit}`;
  }

  computeCheckDigit(routing) {
    const sum = routing
      .split('')
      .reduce((acc, digit, i) => {
        const d = parseInt(digit, 10);
        return acc + (i % 2 === 0 ? d : d * 2);
      }, 0);
    return ((sum * 9) % 10).toString();
  }

  maskAccountNumber(num) {
    const parts = num.split('-');
    return `${parts[0]}-****-${parts[parts.length - 1]}`;
  }

  generateCardNumber() {
    // Generate a 16-digit card number starting with 4 (Visa-like)
    const prefix = '4';
    const middle = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
    const last4 = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `${prefix}${middle}${last4}`;
  }

  loadAccounts() {
    try {
      const data = fs.readFileSync(ACCOUNTS_FILE, 'utf8');
      return JSON.parse(data);
    } catch {
      return {};
    }
  }

  saveAccounts(accounts) {
    fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(accounts, null, 2));
  }
}

module.exports = new AccountService();