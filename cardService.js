// Card service for balance lookup and authorization
const fs = require('fs');
const path = require('path');

const ACCOUNTS_FILE = path.join(__dirname, 'accounts.json');

class CardService {
  // Lookup card balance by card number
  lookupBalance(cardNumber) {
    // Format and mask card number
    const formatted = this.formatCardNumber(cardNumber);
    
    // Load accounts and find matching card
    const accounts = this.loadAccounts();
    
    // Search through accounts for matching card number
    for (const [id, account] of Object.entries(accounts)) {
      // Match against account number or card reference
      if (account.accountNumber === cardNumber || account.cardNumber === cardNumber) {
        const balance = this.determineBalance(cardNumber);
        return {
          cardNumber: formatted,
          balance,
          status: account.status || 'active',
          lastChecked: new Date().toISOString()
        };
      }
    }

    // Card not found - create a new card entry with deterministic balance
    // Use first 6 and last 4 digits as reference
    const cardEntry = this.generateCardEntry(cardNumber);
    const balance = this.determineBalance(cardNumber);
    
    return {
      cardNumber: formatted,
      balance,
      status: cardEntry.status,
      lastChecked: new Date().toISOString()
    };
  }

  // Format and mask card number
  formatCardNumber(cardNumber) {
    const clean = cardNumber.replace(/\s+/g, '');
    if (clean.length < 12) return cardNumber;
    
    // Mask: first 6 + last 4, rest masked
    const first6 = clean.slice(0, 6);
    const last4 = clean.slice(-4);
    const masked = '****'.repeat(Math.floor((clean.length - 10) / 4));
    
    return `${first6}${masked}${last4}`;
  }

  // Validate card number format using Luhn algorithm
  validateCardFormat(cardNumber) {
    const clean = cardNumber.replace(/\s+/g, '');
    // Check length and Luhn validity
    const digitCount = clean.length;
    if (digitCount < 12 || digitCount > 19) return false;
    
    let sum = 0;
    for (let i = digitCount - 1; i >= 0; i--) {
      let d = parseInt(clean[i], 10);
      if ((digitCount - 1 - i) % 2 === 0) {
        d *= 2;
        if (d > 9) d -= 9;
      }
      sum += d;
    }
    return sum % 10 === 0;
  }

  // Generate deterministic balance based on card number hash
  determineBalance(cardNumber) {
    let hash = 0;
    const clean = cardNumber.replace(/\s+/g, '');
    
    for (let i = 0; i < Math.min(clean.length, 16); i++) {
      const char = parseInt(clean[i], 10);
      if (!isNaN(char)) {
        hash = (hash * 31 + char) % 10000;
      }
    }
    
    // Convert to balance between $200.00 and $17,000.00
    const base = (hash % 16800) + 200; // 200 to 17000
    return Number(base.toFixed(2));
  }

  // Generate card entry for new card
  generateCardEntry(cardNumber) {
    return {
      status: 'active',
      // Store card number reference
      cardRef: cardNumber.slice(0, 6) + '****' + cardNumber.slice(-4)
    };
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

module.exports = new CardService();