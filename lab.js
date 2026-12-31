'use strict';
const $ = selector => document.querySelector(selector);
const gh = 'https://github.com/afnanjhadwale/';
const paths = {
  pump:'Major_project/blob/main/pump_controller/pump_controller.ino#L287-L328',
  voice:'ESP32_Voice_-_Gesture_HomeAutomation/blob/main/home_automation.ino#L389-L492',
  gpio:'ARM_CORTEX/blob/main/1.%20LED%20and%20Buzzeer/LED/LED_12.C',
  pwm:'ARM_CORTEX/blob/main/6.%20PWM/pwm1.c',
  mqtt:'Embedded-Linux-Smart-Home/blob/main/codes/Project.c#L179-L250',
  leaf:'Major_project/blob/main/docs/gallery.md#plant-health'
};
const pins=['01 · USB bridge connects the serial console to the board.',
 '02 · Processor and radio run the irrigation loop locally.',
 '03 · The antenna carries Wi-Fi and Bluetooth signals.'];
document.querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('[data-pin]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  $('#pin').textContent=pins[+b.dataset.pin];
});
const modules=[
  ['pump','Irrigation','Would the pump start?','Step through two-second samples. Soil moisture drives a simplified score, not the trained model. Start with dry soil and advance three times.'],
  ['voice','Appliances','Four relay channels','Select a channel with left or right, then switch it on or off. You can also send a sample Bluetooth text command.'],
  ['gpio','GPIO','Bit by bit','Toggle bits 7 through 0 of the LED byte. The LPC1768 example shifts that byte left by 19 positions to drive pins P1.19–P1.26.'],
  ['pwm','PWM','Set the pulse width','Explore a double-edge PWM cycle with 10,000 timer counts. The waveform shows three periods, each starting with a rising edge at the selected offset.'],
  ['mqtt','MQTT','Sensor to dashboard','Publish a simulated gas reading or send a remote LED command. The next sensor cycle takes control of the LED again.'],
  ['leaf','Plant Health','One leaf, two contexts','Compare a recorded Telegram response and a dashboard scan. These are saved examples. No photo is uploaded and no model runs in this browser.']
];
const button=(id,label)=>'<button id="'+id+'">'+label+'</button>';
const range=(id,label,v,max=100,min=0)=>'<label for="'+id+'">'+label+'<output id="'+id+'Out" for="'+id+'"></output></label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+v+'">';
const toggle=(id,v)=>$('#'+id).setAttribute('aria-pressed',String(v));
const paint=(id,text)=>$('#'+id).textContent=text;
const display=(label,value,body,note)=>{$('.screen').innerHTML='<div class="label">'+label+'</div><div class="read">'+value+'</div>'+body+'<p>'+note+'</p>'};
function bind(id,render,unit='%'){
  let e=$('#'+id);
  const update=()=>paint(id+'Out',e.value+unit);
  update();e.oninput=()=>{update();render()};
  return ()=>+e.value;
}
function pump(el){
  el.innerHTML=range('soil','Soil moisture',16,45,10)+range('rain','Rain sensor',0)+range('tank','Tank level',78)+
    '<div class="row">'+button('tick','Advance 2 s')+button('reset','Reset')+'</div>';
  let on=false,hi=0,lo=0,bad=0,t=0,start=0,rest=0,trace=[],reason='Ready after startup. Advance a sample to evaluate.';
  const soil=bind('soil',render), rain=bind('rain',render), tank=bind('tank',render);
  const score=()=>Math.min(1,Math.max(0,(40-soil())/30));
  function render(){
    const bars=trace.map(h=>'<span class="'+(h.on?'on':'')+'" style="height:'+h.v*100+'%"></span>').join('');
    display('Pump · '+t+' s elapsed',on?'ON':'OFF','<div class="track" aria-label="Recent scores, bright green while on">'+bars+'</div><code>Next score '+score().toFixed(2)+'   /   High '+hi+'   Low '+lo+'</code>',reason);
  }
  $('#tick').onclick=()=>{
    t+=2;
    const v=score();
    hi=v>=.6?hi+1:0;lo=v<=.4?lo+1:0;bad=tank()<=10?bad+1:0;
    if(on){
      const stop=t-start>=15?'15 s run limit':bad>=2?'Two low tank readings':rain()>=30?'Rain detected':lo>=2?'Two low scores':'';
      if(stop){
        const end=t-start>=15?start+15:t;
        on=false;rest=end+60;reason=stop+' at '+end+' s. Rest until '+rest+' s.';
      } else reason=bad?'Low tank reading. Confirming at next sample.':'Watering. Relay enabled at '+start+' s.';
    }else if(t<rest)reason='Rest period · '+(rest-t)+' s left.';
    else if(bad)reason='Blocked by the demo tank cutoff (10% or less).';
    else if(rain()>=30)reason='Blocked by rain (30% or higher).';
    else if(hi>=3){on=true;start=t;hi=0;reason='Three scores at or above 0.60. Pump started.'}
    else reason=hi?'Confirming the watering request · '+hi+' of 3.':'Waiting for a score of at least 0.60.';
    trace.push({v,on});trace=trace.slice(-20);render();
  };
  $('#reset').onclick=()=>pump(el);render();
}
function voice(el){
  const names=['Light','Fan','TV','Switch'], states=names.map(()=>false);
  let index=1,msg='Fan selected.';
  el.innerHTML='<div class="row">'+button('left','← Select')+button('right','Select →')+button('up','↑ On')+button('down','↓ Off')+'</div><form><label for="cmd">Bluetooth text</label><input id="cmd" maxlength="28" class="cmd" value="fan on"><button>Send command</button></form>';
  function render(){
    display('OLED · selected channel '+(index+1),names[index],'<div class="lamps">'+names.map((n,i)=>button('relay'+i,n+'<br>'+(states[i]?'ON':'OFF'))).join('')+'</div>',msg);
    states.forEach((s,i)=>{toggle('relay'+i,s);$('#relay'+i).onclick=()=>{index=i;set(!states[i])}});
  }
  function set(v){states[index]=v;msg=names[index]+(v?' switched on.':' switched off.');render()}
  function move(d){index=(index+4+d)%4;msg=names[index]+' selected.';render()}
  $('#left').onclick=()=>move(-1);$('#right').onclick=()=>move(1);
  $('#up').onclick=()=>set(true);$('#down').onclick=()=>set(false);
  el.querySelector('form').onsubmit=e=>{
    e.preventDefault();const m=$('#cmd').value.trim().toLowerCase().match(/^(light|fan|tv|switch)\s+(on|off)$/);
    if(!m){msg='Try light, fan, tv or switch followed by on or off.';render();return}
    index=names.findIndex(x=>x.toLowerCase()===m[1]);set(m[2]==='on');
  };render();
}
function gpio(el){
  let value=129;
  el.innerHTML='<div class="lamps">'+Array.from({length:8},(_,i)=>button('bit'+i,'Bit '+(7-i))).join('')+'</div><div class="row">'+button('next','Next LED pattern')+button('clear','Clear')+'</div>';
  function render(){
    for(let i=0;i<8;i++)toggle('bit'+i,value&(128>>i)?true:false);
    const hex=v=>'0x'+v.toString(16).toUpperCase().padStart(8,'0');
    display('LED byte · binary',value.toString(2).padStart(8,'0'),'<code>FIODIR mask    '+hex(255<<19)+'\nFIOSET value   '+hex(value<<19)+'\nFIOCLR value   '+hex((255-value)<<19)+'</code>','Each lit button corresponds to one high output. The two write masks affect only these eight pins.');
  }
  for(let i=0;i<8;i++)$('#bit'+i).onclick=()=>{value^=128>>i;render()};
  const frames=[129,66,36,24,24,36,66,129];let step=0;
  $('#next').onclick=()=>{step=(step+1)%frames.length;value=frames[step];render()};
  $('#clear').onclick=()=>{value=0;step=-1;render()};render();
}
function pwm(el){
  el.innerHTML=range('duty','Duty cycle',40)+range('freq','Frequency',100,1000,10);
  const duty=bind('duty',render),freq=bind('freq',render,' Hz');
  function render(){
    const w=duty(),r=Math.min(20,100-w);
    let d='M0 82';for(let i=0;i<3;i++){const x=i*100+r;d+=w?' H'+x+' V12 H'+(x+w)+' V82 H'+((i+1)*100):' H'+((i+1)*100)}
    if(w===100)d='M0 12H300';
    display('Pulse high time',(10*w/freq()).toFixed(2)+' ms','<svg viewBox="0 0 300 98" aria-label="PWM waveform"><path d="'+d+'" stroke="#c6f581" stroke-width="2.5" fill="none"/></svg><code>MR0 10000   MR4 '+r*100+'   MR5 '+(w+r)*100+'</code>','Period '+(1000/freq()).toFixed(2)+' ms. The rising edge shifts earlier above 80% duty to keep the pulse inside the period.');
  }render();
}
function mqtt(el){
  el.innerHTML=range('mq','Gas sensor · raw ADC',65,255)+'<div class="row">'+button('pub','Publish reading')+button('ron','RPC on')+button('roff','RPC off')+'</div>';
  const mq=bind('mq',()=>{},'');
  function render(rpc,led){
    const message=rpc?{params:led}:{mq_value:mq(),smoke_detected:+led,led_status:+led};
    display('Local MQTT simulation','LED '+(led?'ON':'OFF'),'<code>v1/devices/me/'+(rpc?'rpc/request/1':'telemetry')+'\n'+JSON.stringify(message,null,2)+'</code>',rpc?'Remote command applied until the next reading.':'The example threshold is a raw value greater than 70. This is a simulated payload.');
  }
  $('#pub').onclick=()=>render(false,mq()>70);$('#ron').onclick=()=>render(true,true);$('#roff').onclick=()=>render(true,false);
  $('#pub').click();
}
function leaf(el){
  el.innerHTML='<div class="row">'+button('maize','Dashboard · maize')+button('rice','Telegram · rice')+'</div>';
  function render(maize){
    toggle('maize',maize);toggle('rice',!maize);
    const src='assets/'+(maize?'plant-health-result.png':'telegram-leaf.jpg');
    display('Recorded model confidence',maize?'94%':'93%','<a href="'+src+'"><img src="'+src+'" alt="Saved '+(maize?'dashboard scan':'Telegram warning')+' showing the common rust prediction"></a>',maize?'The model predicted maize common rust. There is no verified ground truth for this photo.':'The model predicted maize common rust, but the selected crop was rice. The model does not cover rice.');
  }
  $('#maize').onclick=()=>render(true);$('#rice').onclick=()=>render(false);render(true);
}
const renderers={pump,voice,gpio,pwm,mqtt,leaf};
function select(id){
  const current=modules.find(m=>m[0]===id)||modules[0];
  const [key,,title,desc]=current;
  modules.forEach(m=>toggle('tab-'+m[0],m[0]===key));
  $('#bench').innerHTML='<div><h3>'+title+'</h3><p>'+desc+'</p><div class="controls"></div><a href="'+gh+paths[key]+'">Project reference ↗</a></div><div class="screen" aria-live="polite"></div>';
  renderers[key]($('.controls'));
}
$('.labnav').innerHTML=modules.map(([key,name])=>button('tab-'+key,name)).join('');
modules.forEach(([key])=>$('#tab-'+key).onclick=()=>{select(key);history.replaceState(null,'','#lab-'+key)});
function route(){
  if(location.hash.startsWith('#lab-')){select(location.hash.slice(5));$('#lab').scrollIntoView()}
}
select('pump');window.addEventListener('hashchange',route);window.addEventListener('load',route);
function openNote(){ if(/^#note-[1-6]$/.test(location.hash)){const note=document.getElementById(location.hash.slice(1));note.open=true;note.scrollIntoView()} } window.addEventListener('hashchange',openNote);window.addEventListener('load',openNote);
