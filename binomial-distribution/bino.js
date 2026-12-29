const btn = document.querySelector('button');
const nInput = document.getElementById('n');
const pInput = document.getElementById('p');
const kInput = document.getElementById('k');
const nSlider = document.getElementById('n-slider');
const pSlider = document.getElementById('p-slider');
const kSlider = document.getElementById('k-slider');
const nValue = document.getElementById('n-value');
const pValue = document.getElementById('p-value');
const kValue = document.getElementById('k-value');
const B = document.getElementById('B');
const mu = document.getElementById('mu');
const sigma = document.getElementById('sigma');
const prob = document.getElementById('prob');
const scale = document.getElementById('scale');
const scaleValue = document.getElementById('scale-value');
const canvas = document.getElementById("myCanvas");
const ctx = canvas.getContext("2d");
let distribution;

scale.addEventListener('input', () => {
    scaleValue.textContent = `${scale.value}%`;
    redraw();
});

nSlider.addEventListener('input', () => {
    nInput.value = nSlider.value;
    kSlider.max = nSlider.value;
    if (Number(kInput.value) > Number(nSlider.value)) {
        kInput.value = nSlider.value;
        kSlider.value = nSlider.value;
    }
    nValue.textContent = nSlider.value;
    updateKValue();
});

pSlider.addEventListener('input', () => {
    pInput.value = pSlider.value;
    pValue.textContent = Number(pSlider.value).toFixed(3);
});

kSlider.addEventListener('input', () => {
    kInput.value = kSlider.value;
    updateKValue();
});

nInput.addEventListener('change', () => {
    const n = Number(nInput.value);
    if (Number.isInteger(n) && n >= 1 && n <= 10000) {
        nSlider.value = n;
        nValue.textContent = n;
        kSlider.max = n;
        if (Number(kInput.value) > n) {
            kInput.value = n;
            kSlider.value = n;
        }
        updateKValue();
    }
});

pInput.addEventListener('change', () => {
    const p = Number(pInput.value);
    if (pInput.value !== '' && 0 <= p && p <= 1) {
        pSlider.value = p;
        pValue.textContent = Number(pSlider.value).toFixed(3);
    }
});

kInput.addEventListener('change', () => {
    const n = Number(nInput.value);
    const k = Number(kInput.value);
    if (Number.isInteger(k) && 0 <= k && k <= n) {
        kSlider.value = k;
        updateKValue();
    }
});

btn.addEventListener('click', calculate);

function calculate() {
    const n = Number(nInput.value);
    const p = Number(pInput.value);
    let k = Number(kInput.value);

    let calc = true;

    if (n%1 != 0  || n>10000 || n<1) {
        nInput.value = '';
        calc = false;
    }
    if (!(0<=p && p<=1)) {
        pInput.value = '';
        calc = false;
    }
    if (k%1 != 0 || k<0 || k>n) {
        kInput.value = '';
        k = 'k';
    }
    else if (k == 0) {
        kInput.value = '0';
    }

    if (calc) {
        B.textContent = `B(${n}, ${p})`;
        mu.textContent = `μ ≈ ${Math.round(1000*n*p)/1000}`;
        sigma.textContent = `σ ≈ ${Math.round(1000*Math.sqrt(n*p*(1-p)))/1000}`;
        if (isFinite(k)) {
            prob.textContent = `P(X=${k}) ≈ ${Number(probab(n,p,k).toPrecision(6))}`
        }
        else {
            prob.textContent = `P(X=k) ≈ ${n}Ck*(${p}^k)*(${1-p})^(${n}-k)`
        }
        distribution = { n, p, k };
        redraw();
    }

}

function updateKValue() {
    kValue.textContent = `${kSlider.value} / ${kSlider.max}`;
}

function redraw() {
    if (!distribution) {
        return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    draw(distribution.n, distribution.p, distribution.k);
}

function probab(n,p,k) {
    if (p === 0) {
        return k === 0 ? 1 : 0;
    }
    if (p === 1) {
        return k === n ? 1 : 0;
    }

    let logProbability = k*Math.log(p) + (n-k)*Math.log1p(-p);
    let num = Math.min(k, n-k);

    for (let i=1; i<=num; i++) {
        logProbability += Math.log(n-i+1) - Math.log(i);
    }

    return Math.exp(logProbability);
}

function draw(n,p,k) {
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';

    const probabilities = new Array(n+1).fill(0);
    let maxCase;

    if (p === 0) {
        maxCase = 0;
        probabilities[0] = 1;
    }
    else if (p === 1) {
        maxCase = n;
        probabilities[n] = 1;
    }
    else {
        maxCase = Math.ceil((n+1)*p)-1;
        probabilities[maxCase] = probab(n,p,maxCase);

        for (let i=maxCase; i<n; i++) {
            probabilities[i+1] = probabilities[i] * (n-i)/(i+1) * p/(1-p);
        }
        for (let i=maxCase; i>0; i--) {
            probabilities[i-1] = probabilities[i] * i/(n-i+1) * (1-p)/p;
        }
    }

    const topPadding = 20;
    const maxProbability = probabilities[maxCase];
    const scaleFactor = Number(scale.value)/100;

    for(let i=0; i<=n; i++) {
        const x = i*canvas.width/n;
        const y = topPadding + (canvas.height-topPadding)*(1 - probabilities[i]/maxProbability*scaleFactor);

        ctx.beginPath();
        ctx.moveTo(x, canvas.height);
        ctx.lineTo(x, y);

        if (i == k) {
            ctx.strokeStyle = 'white';
        }
        else if (i == maxCase) {
            ctx.strokeStyle = 'blue';
        }
        else {
            ctx.strokeStyle = 'black';
        }
        ctx.stroke();

        if (ctx.strokeStyle != '#000000') {
            ctx.fillStyle = ctx.strokeStyle;
            ctx.font = '12px sans-serif';
            ctx.textAlign = x === 0 ? 'left' : x === canvas.width ? 'right' : 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(Number(probabilities[i].toPrecision(3)).toString(), x, y - 4);
        }
    }
}