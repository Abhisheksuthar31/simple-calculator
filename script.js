// Calculator logic and UI animations
const display = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');
const equals = document.getElementById('equals');
const clear = document.getElementById('clear');
const historyList = document.getElementById('historyList');
const darkModeToggle = document.getElementById('darkModeToggle');
let current = '';
let history = [];
let darkMode = false;

function updateDisplay(value, error = false) {
    display.textContent = value;
    display.classList.remove('error');
    if (error) {
        display.classList.add('error');
        anime({
            targets: '#display',
            translateX: [0, -10, 10, -10, 10, 0],
            duration: 400,
            easing: 'easeInOutSine'
        });
    } else {
        anime({
            targets: '#display',
            scale: [1, 1.08, 1],
            duration: 350,
            easing: 'easeOutElastic(1, .6)'
        });
    }
}

function addToHistory(expr, result) {
    const item = document.createElement('li');
    item.textContent = `${expr} = ${result}`;
    historyList.prepend(item);
    anime({
        targets: item,
        opacity: [0, 0.8],
        translateY: [-20, 0],
        duration: 500,
        easing: 'easeOutExpo'
    });
    history.unshift({ expr, result });
    if (history.length > 10) {
        history.pop();
        historyList.removeChild(historyList.lastChild);
    }
}

function calculate(expr) {
    try {
        // Replace unicode operators
        expr = expr.replace(/÷/g, '/').replace(/×/g, '*').replace(/−/g, '-');
        // Prevent invalid eval
        if (/[^0-9+\-*/.() ]/.test(expr)) throw 'Invalid input';
        let result = eval(expr);
        if (!isFinite(result)) throw 'Error';
        result = Math.round((result + Number.EPSILON) * 100000000) / 100000000;
        addToHistory(expr, result);
        updateDisplay(result);
        current = result.toString();
    } catch (e) {
        updateDisplay('Error', true);
        anime({
            targets: '#display',
            backgroundColor: ['#e0e5ec', '#ffebee', '#e0e5ec'],
            duration: 600,
            easing: 'easeInOutQuad'
        });
    }
}

buttons.forEach(btn => {
    btn.addEventListener('click', () => {
        anime({
            targets: btn,
            scale: [1, 0.92, 1],
            duration: 250,
            easing: 'easeOutElastic(1, .7)'
        });
        if (btn === equals) {
            if (current.trim() === '') return;
            calculate(current);
        } else if (btn === clear) {
            current = '';
            updateDisplay('0');
        } else {
            let val = btn.dataset.value;
            if (val) {
                if (display.textContent === 'Error') current = '';
                current += val;
                updateDisplay(current);
            }
        }
    });
});

darkModeToggle.addEventListener('click', () => {
    darkMode = !darkMode;
    document.body.classList.toggle('dark', darkMode);
    anime({
        targets: 'body',
        backgroundColor: darkMode ? '#23272f' : '#e0e5ec',
        duration: 600,
        easing: 'easeInOutQuad'
    });
    darkModeToggle.textContent = darkMode ? '☀️' : '🌙';
});

// Restore history from localStorage
window.addEventListener('DOMContentLoaded', () => {
    const saved = localStorage.getItem('calcHistory');
    if (saved) {
        history = JSON.parse(saved);
        history.forEach(item => {
            const li = document.createElement('li');
            li.textContent = `${item.expr} = ${item.result}`;
            historyList.appendChild(li);
        });
    }
});
// Save history on change
window.addEventListener('beforeunload', () => {
    localStorage.setItem('calcHistory', JSON.stringify(history));
});
