const el=(tag,cls,text,parent)=>{let child=document.createElement(tag);child.className=cls;child.textContent=text;parent.appendChild(child);return child};
const fullNumber=new Intl.NumberFormat('zh-CN');
const dailyNumber=new Intl.NumberFormat('en',{notation:'compact',maximumSignificantDigits:3});
const exact=n=>n==null?'—':fullNumber.format(n);
 const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
