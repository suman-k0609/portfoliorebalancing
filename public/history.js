fetch("/history")
.then(res=>res.json())
.then(data=>{

const table=document.getElementById("history");

data.forEach(r=>{

table.innerHTML+=`
<tr>
<td>${r.created_at}</td>
<td>${r.portfolio_value}</td>
<td>${r.total_to_buy}</td>
<td>${r.total_to_sell}</td>
<td>${r.status}</td>
</tr>
`;

});

});