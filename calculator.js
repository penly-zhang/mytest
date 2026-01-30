class Calculator {
    constructor() {
        this.expressionEl = document.getElementById('expression');
        this.resultEl = document.getElementById('result');
        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.shouldResetDisplay = false;
        this.lastResult = null;

        this.bindEvents();
        this.bindKeyboard();
    }

    bindEvents() {
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.classList.contains('number')) {
                    const action = btn.dataset.action;
                    if (action === 'decimal') {
                        this.inputDecimal();
                    } else {
                        this.inputNumber(btn.dataset.value);
                    }
                } else if (btn.classList.contains('operator')) {
                    const action = btn.dataset.action;
                    if (action === 'equals') {
                        this.calculate();
                    } else {
                        this.setOperator(action);
                    }
                } else if (btn.classList.contains('func')) {
                    const action = btn.dataset.action;
                    if (action === 'clear') this.clear();
                    else if (action === 'toggle-sign') this.toggleSign();
                    else if (action === 'percent') this.percent();
                }
            });
        });
    }

    bindKeyboard() {
        document.addEventListener('keydown', (e) => {
            if (e.key >= '0' && e.key <= '9') {
                this.inputNumber(e.key);
            } else if (e.key === '.') {
                this.inputDecimal();
            } else if (e.key === '+') {
                this.setOperator('add');
            } else if (e.key === '-') {
                this.setOperator('subtract');
            } else if (e.key === '*') {
                this.setOperator('multiply');
            } else if (e.key === '/') {
                e.preventDefault();
                this.setOperator('divide');
            } else if (e.key === 'Enter' || e.key === '=') {
                this.calculate();
            } else if (e.key === 'Escape') {
                this.clear();
            } else if (e.key === '%') {
                this.percent();
            } else if (e.key === 'Backspace') {
                this.backspace();
            }
        });
    }

    inputNumber(num) {
        if (this.shouldResetDisplay) {
            this.currentValue = num;
            this.shouldResetDisplay = false;
        } else {
            if (this.currentValue === '0' && num !== '0') {
                this.currentValue = num;
            } else if (this.currentValue !== '0') {
                this.currentValue += num;
            }
        }
        this.updateDisplay();
    }

    inputDecimal() {
        if (this.shouldResetDisplay) {
            this.currentValue = '0.';
            this.shouldResetDisplay = false;
        } else if (!this.currentValue.includes('.')) {
            this.currentValue += '.';
        }
        this.updateDisplay();
    }

    setOperator(op) {
        if (this.operator && !this.shouldResetDisplay) {
            this.calculate();
        }

        this.previousValue = this.currentValue;
        this.operator = op;
        this.shouldResetDisplay = true;
        this.updateExpression();
        this.highlightOperator(op);
    }

    calculate() {
        if (!this.operator || this.previousValue === '') return;

        const prev = parseFloat(this.previousValue);
        const current = parseFloat(this.currentValue);
        let result;

        switch (this.operator) {
            case 'add':
                result = prev + current;
                break;
            case 'subtract':
                result = prev - current;
                break;
            case 'multiply':
                result = prev * current;
                break;
            case 'divide':
                if (current === 0) {
                    this.resultEl.textContent = '错误';
                    this.expressionEl.textContent = '';
                    this.currentValue = '0';
                    this.previousValue = '';
                    this.operator = null;
                    this.shouldResetDisplay = true;
                    this.clearOperatorHighlight();
                    return;
                }
                result = prev / current;
                break;
            default:
                return;
        }

        const expression = `${this.formatNumber(prev)} ${this.getOperatorSymbol(this.operator)} ${this.formatNumber(current)} =`;
        this.expressionEl.textContent = expression;

        result = this.roundResult(result);
        this.currentValue = String(result);
        this.lastResult = result;
        this.previousValue = '';
        this.operator = null;
        this.shouldResetDisplay = true;
        this.clearOperatorHighlight();
        this.updateDisplay();
    }

    clear() {
        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.shouldResetDisplay = false;
        this.lastResult = null;
        this.expressionEl.textContent = '';
        this.clearOperatorHighlight();
        this.updateDisplay();
    }

    toggleSign() {
        if (this.currentValue !== '0') {
            if (this.currentValue.startsWith('-')) {
                this.currentValue = this.currentValue.slice(1);
            } else {
                this.currentValue = '-' + this.currentValue;
            }
            this.updateDisplay();
        }
    }

    percent() {
        const value = parseFloat(this.currentValue);
        this.currentValue = String(this.roundResult(value / 100));
        this.updateDisplay();
    }

    backspace() {
        if (this.shouldResetDisplay) return;
        if (this.currentValue.length === 1 || (this.currentValue.length === 2 && this.currentValue.startsWith('-'))) {
            this.currentValue = '0';
        } else {
            this.currentValue = this.currentValue.slice(0, -1);
        }
        this.updateDisplay();
    }

    roundResult(num) {
        return Math.round(num * 1e12) / 1e12;
    }

    formatNumber(num) {
        const str = String(num);
        if (str.includes('.')) {
            const [intPart, decPart] = str.split('.');
            return Number(intPart).toLocaleString('en-US') + '.' + decPart;
        }
        return Number(str).toLocaleString('en-US');
    }

    getOperatorSymbol(op) {
        const symbols = {
            add: '+',
            subtract: '−',
            multiply: '×',
            divide: '÷'
        };
        return symbols[op] || '';
    }

    updateDisplay() {
        const num = parseFloat(this.currentValue);
        if (this.currentValue.endsWith('.') || this.currentValue.endsWith('.0')) {
            this.resultEl.textContent = this.currentValue;
        } else {
            this.resultEl.textContent = this.formatNumber(num);
        }
        this.adjustFontSize();
    }

    updateExpression() {
        if (this.previousValue && this.operator) {
            const prev = parseFloat(this.previousValue);
            this.expressionEl.textContent = `${this.formatNumber(prev)} ${this.getOperatorSymbol(this.operator)}`;
        }
    }

    adjustFontSize() {
        const text = this.resultEl.textContent;
        if (text.length > 12) {
            this.resultEl.style.fontSize = '28px';
        } else if (text.length > 9) {
            this.resultEl.style.fontSize = '36px';
        } else {
            this.resultEl.style.fontSize = '48px';
        }
    }

    highlightOperator(op) {
        this.clearOperatorHighlight();
        const btn = document.querySelector(`[data-action="${op}"]`);
        if (btn) btn.classList.add('active');
    }

    clearOperatorHighlight() {
        document.querySelectorAll('.btn.operator').forEach(btn => {
            btn.classList.remove('active');
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});
