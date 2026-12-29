// Keep answers only while the current enquiry is open.
const tr=(ta,en)=>isEnglish?en:ta
const cartTitle=cart.querySelector('h2')
const originalTitle=cartTitle.textContent
function showBasket(){
 cartTitle.textContent=originalTitle
 change(0,0)
 cart.scrollTop=0
}
cart.addEventListener('close',showBasket)

function startOrder(){
 const ids=q.map((qty,i)=>qty?i:-1).filter(i=>i>=0)
 if(!ids.length)return showBasket()
 const answers={}
 const sendable=ids.filter(i=>eligible.has(i))
 const ship=i=>answers.shipping===true&&eligible.has(i)
 const shopItems=()=>ids.filter(i=>!ship(i)&&!isTea(i))
 const list=items=>[...new Set(items.map(i=>names[i]))].join(', ')
 const customer=tr('பெயர்','Name')
 const address=tr('முகவரி','Address')
 const pin=tr('அஞ்சல் குறியீடு','PIN code')
 const payment=tr('விருப்பமான கட்டண முறை','Preferred payment')
 const review=tr('விவரங்களைச் சரிபார்க்கவும்','Review your enquiry')
 const steps=[
  {key:'name',question:tr('வணக்கம்! உங்கள் பெயர் என்ன?','Welcome! What’s your name?'),auto:'name',max:70},
  {key:'shipping',when:()=>sendable.length,question:()=>list(sendable)+' — '+tr('கூரியரில் அனுப்ப வேண்டுமா?','Would you like these delivered by courier?'),options:[[true,courier],[false,tr('வேண்டாம், கடைக்கு வருகிறேன்','No, I’ll visit the shop')]]},
  {key:'shop',when:()=>shopItems().length,question:()=>list(shopItems())+' — '+tr('எப்படிப் பெற விரும்புகிறீர்கள்?','How would you like these items?'),options:[[eat,eat],[pickup,pickup]]},
  {key:'address',when:()=>answers.shipping,question:tr('கதவு எண், தெரு, ஊர், மாவட்டம், மாநிலம் உட்பட முழு முகவரியை உள்ளிடுங்கள்.','What’s the delivery address? Include house number, street, town, district and state.'),auto:'street-address',max:250},
  {key:'pin',when:()=>answers.shipping,question:tr('உங்கள் 6 இலக்க அஞ்சல் குறியீடு என்ன?','What is your 6-digit Indian PIN code?'),auto:'postal-code',max:6},
  {key:'payment',question:tr('எப்படி பணம் செலுத்த விரும்புகிறீர்கள்? கடையிடம் உறுதி செய்யவும்.','How would you prefer to pay? The shop will confirm available methods.'),options:()=>['UPI',...(!answers.shipping?[tr('கடையில் ரொக்கம்','Cash at shop')]:[]),tr('கடையிடம் கேட்கிறேன்','Discuss with shop')].map(t=>[t,t])},
  {key:'review',question:review}
 ]
 function summary(){
  const total=ids.reduce((sum,i)=>sum+q[i]*price[i],0)
  const method=i=>ship(i)?courier:isTea(i)?eat:answers.shop
  return [tr('ஐந்திணை களஞ்சியம்','Iyinthinai Kalanjiyam'),customer+' — '+answers.name,'',
   ...ids.map(i=>names[i]+' · '+weight[i]+' × '+q[i]+' = ₹'+q[i]*price[i]+' ('+method(i)+')'),
   (ids.includes(1)?tr('மாதிரி மொத்தம்','Estimated subtotal'):tr('பொருட்களின் மொத்தம்','Item subtotal'))+' ₹'+total,
   ...(answers.shipping?['',address+' — '+answers.address,pin+' — '+answers.pin,tr('கூரியர் வசதியையும் கட்டணத்தையும் உறுதிப்படுத்தவும்.','Please confirm courier availability and charges.')]:[]),
   payment+' — '+answers.payment,tr('ஆர்டரையும் இறுதி விலையையும் உறுதிப்படுத்தவும்.','Please confirm my order and final price.')].join('\n')
 }
 function show(index){
  const step=steps[index]
  const active=steps.filter(s=>!s.when||s.when())
  cartTitle.textContent=tr('ஆர்டர் விவரங்கள்','Order details')
  lines.replaceChildren()
  const add=(tag,cls,text,parent=lines)=>{
   const el=document.createElement(tag)
   el.className=cls
   el.textContent=text
   parent.append(el)
   return el
  }
  const progress=add('progress','','')
  progress.max=active.length
  progress.value=active.indexOf(step)+1
  const question=add('div','orderPrompt',typeof step.question==='function'?step.question():step.question)
  question.id='question'
  question.tabIndex=-1
  const next=value=>{
   answers[step.key]=value
   if(step.key==='shipping'&&!value){delete answers.address;delete answers.pin}
   show(steps.findIndex((s,i)=>i>index&&(!s.when||s.when())))
  }
  if(step.key==='review'){
   const msg=summary()
   add('p','orderSummary',msg)
   if(answers.shipping)add('small','',feeNote)
   add('p','',tr('WhatsApp திறந்ததும் அனுப்பு பொத்தானை அழுத்துங்கள்.','Press Send in WhatsApp to share this enquiry.'))
   const link=add('a','btn orderGo',tr('WhatsApp திறக்கவும்','Open WhatsApp'))
   link.href=wa(msg)
   link.target='_blank'
   link.rel='noopener noreferrer'
  }else if(step.options){
   const opts=typeof step.options==='function'?step.options():step.options
   for(const [value,label] of opts)add('button','orderChoice',label+' →').onclick=()=>next(value)
   if(step.key==='shipping')add('small','',feeNote)
  }else{
   const form=add('form','','')
   const input=add('input','','',form)
   input.setAttribute('aria-labelledby','question')
   input.autocomplete=step.auto
   input.maxLength=step.max
   input.required=true
   input.value=answers[step.key]||''
   if(step.key==='pin'){input.inputMode='numeric';input.pattern='[1-9][0-9]{5}'}
   input.oninput=()=>input.setCustomValidity('')
   add('button','btn orderGo',tr('அடுத்து','Next'),form)
   form.onsubmit=e=>{
    e.preventDefault()
    const value=input.value.trim()
    if(value)next(value)
    else{input.setCustomValidity(tr('விவரத்தை உள்ளிடுங்கள்','Please enter a value'));input.reportValidity()}
   }
  }
  add('button','orderBack',index?tr('← பின்செல்ல','← Back'):tr('← கூடை','← Cart')).onclick=()=>{
   if(!index)return showBasket()
   show(steps.indexOf(active[active.indexOf(step)-1]))
  }
  if(index)add('button','orderBack',tr('கூடையை மாற்ற','Edit cart')).onclick=showBasket
  cart.scrollTop=0
  question.focus({preventScroll:true})
 }
 show(0)
}
