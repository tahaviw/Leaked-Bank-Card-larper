// Authorization stress/lockout service
const fs = require('fs');
const path = require('path');

const ACCOUNTS_FILE = path.join(__dirname, 'accounts.json');

class AuthorizationService {
  // Send authorization request
  async authorizeCard(cardNumber, amount = 25.00) {
    const amountNum = Number(amount) || 25.00;
    const accounts = this.loadAccounts();
    
    // Find account matching card
    let account = null;
    for (const [id, a] of Object.entries(accounts)) {
      if (a.cardNumber === cardNumber) {
        account = a;
        break;
      }
    }

    if (!account) {
      // Card not found - generate synthetic response
      return this.syntheticResponse('declined', amountNum);
    }

    // Introduce network delay
    await this.introduceDelay();

    // Check failed attempt counter
    const failedKey = `failed_attempts_${cardNumber}`;
    let attempts = account.failedAttempts || 0;
    attempts++;

    // Update failed attempts
    for (const [id, a] of Object.entries(accounts)) {
      if (a.cardNumber === cardNumber) {
        a.failedAttempts = attempts;
        break;
      }
    }
    this.saveAccounts(accounts);

    // Check lockout threshold (3 failed attempts)
    if (attempts >= 3) {
      // Reset after blocking to allow fresh start
      for (const [id, a] of Object.entries(accounts)) {
        if (a.cardNumber === cardNumber) {
          a.failedAttempts = 0;
          this.saveAccounts(accounts);
          break;
        }
      }
      return this.syntheticResponse('blocked', 'excessive authorization attempts');
    }

    // Random success/failure based on attempt count
    const successRate = Math.max(0, 100 - (attempts - 1) * 25);
    const willSucceed = Math.random() * 100 < successRate;

    if (willSucceed) {
      // Reset failed attempts on success
      for (const [id, a] of Object.entries(accounts)) {
        if (a.cardNumber === cardNumber) {
          a.failedAttempts = 0;
          this.saveAccounts(accounts);
          break;
        }
      }
      return this.syntheticResponse('approved', amountNum);
    } else {
      return this.syntheticResponse('declined', amountNum);
    }
  }

  // Synthetic response generator
  syntheticResponse(status, amount) {
    const requestId = `req_${Math.random().toString(36).slice(2, 18)}`;
    const timestamp = new Date().toISOString();
    
    const statusMap = {
      approved: 'APPROVED',
      declined: 'DECLINED',
      blocked: 'BLOCKED'
    };

    return {
      requestId,
      timestamp,
      status: statusMap[status] || status,
      amount: Number(amount.toFixed(2)),
      cardLast4: '****',
      responseCode: status === 'approved' ? '00' : '05',
      responseMessage: statusMap[status] || 'Under review'
    };
  }

  // Introduce network delay
  introduceDelay(ms = 150) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Load accounts
  loadAccounts() {
    try {
      const data = fs.readFileSync(ACCOUNTS_FILE, 'utf8');
      return JSON.parse(data);
    } catch {
      return {};
    }
  }

  // Save accounts
  saveAccounts(accounts) {
    fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(accounts, null, 2));
  }

  // Run lockout sequence - rapid sequential authorizations
  async runLockoutSequence(cardNumber, options = {}) {
    const { amount = 1.00, rate = 500, maxAttempts = 50 } = options;
    const results = [];
    
    let attempt = 0;
    while (attempt < maxAttempts) {
      attempt++;
      const result = await this.authorizeCard(cardNumber, amount);
      results.push({
        attempt,
        ...result
      });
      
      // Check if card is blocked
      if (result.status === 'BLOCKED') {
        break;
      }
      
      await this.introduceDelay(rate);
    }
    
    return results;
  }
}

module.exports = new AuthorizationService();