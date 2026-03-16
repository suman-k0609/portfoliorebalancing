let funds=[];

fetch("/portfolio")
.then(res=>res.json())
.then(data=>{

funds=data.funds;

const table=document.getElementById("funds");

funds.forEach(f=>{

table.innerHTML+=`
<tr>
<td>${f.fund_name}</td>
<td><input value="${f.allocation_pct}" id="${f.fund_id}"></td>
</tr>
`;

});

});

function savePlan(){

let total=0;

funds.forEach(f=>{
let val=parseFloat(document.getElementById(f.fund_id).value);
f.allocation_pct=val;
total+=val;
});

if(total!==100){
alert("Total must be 100%");
return;
}

fetch("/update-plan",{
method:"POST",
headers:{'Content-Type':'application/json'},
body:JSON.stringify(funds)
})
.then(()=>alert("Plan updated"));

}