let items = [];
let total = 0;
let totalBuy = 0;
let totalSell = 0;
let cash = 0;

fetch("/portfolio")
.then(res => res.json())
.then(data => {

let funds = data.funds;
let holdings = data.holdings;

total = 0;

// calculate total portfolio value
holdings.forEach(h => total += h.current_value);

totalBuy = 0;
totalSell = 0;

const table = document.getElementById("table");

// generate rows for model funds
funds.forEach(fund => {

let holding = holdings.find(h => h.fund_id === fund.fund_id);

let value = holding ? holding.current_value : 0;

let currentPct = (value / total) * 100;

let drift = fund.allocation_pct - currentPct;

let amount = drift / 100 * total;

let action = drift > 0 ? "BUY" : "SELL";

if(action === "BUY") totalBuy += Math.abs(amount);
if(action === "SELL") totalSell += Math.abs(amount);

// store data for saving later
items.push({
fund_id: fund.fund_id,
fund_name: fund.fund_name,
action,
amount: Math.abs(amount),
current_pct: currentPct,
target_pct: fund.allocation_pct,
is_model_fund: 1
});

// display row
table.innerHTML += `
<tr>
<td>${fund.fund_name}</td>
<td>${fund.allocation_pct}%</td>
<td>${currentPct.toFixed(1)}%</td>
<td>${drift.toFixed(1)}%</td>
<td>${action}</td>
<td>${Math.abs(amount).toFixed(0)}</td>
</tr>
`;

});


// handle funds not in model plan (Axis Bluechip)
let review = holdings.find(h => !funds.some(f => f.fund_id === h.fund_id));

if(review){

table.innerHTML += `
<tr>
<td>${review.fund_name}</td>
<td>-</td>
<td>${(review.current_value/total*100).toFixed(1)}%</td>
<td>-</td>
<td>REVIEW</td>
<td>${review.current_value}</td>
</tr>
`;

}

// calculate fresh money needed
cash = totalBuy - totalSell;

// display summary
document.getElementById("summary").innerHTML =
`Total BUY: ${totalBuy.toFixed(0)} | 
Total SELL: ${totalSell.toFixed(0)} | 
Fresh Money Needed: ${cash.toFixed(0)}`;

});


// Save Rebalancing function (NOW OUTSIDE FETCH)
function save(){

fetch("/save-rebalance",{
method:"POST",
headers:{'Content-Type':'application/json'},
body:JSON.stringify({
portfolio_value: total,
total_buy: totalBuy,
total_sell: totalSell,
cash_needed: cash,
items
})
})
.then(res => res.json())
.then(() => alert("Saved successfully"))
.catch(err => console.error(err));

}