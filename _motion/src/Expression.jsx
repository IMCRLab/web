import {useLayoutEffect,useRef,useState} from 'react';
const {Face,copy,stream,project,blend,weights,instruction}=window.Emo;
const neutral={joy:0,surprise:0,fear:0,sadness:0,disgust:0,anger:0};
const samples=[{joy:.91,surprise:.16},{sadness:.72},{anger:.4,disgust:.48}];

export default function Expression({en,still}){
  const mount=useRef(),face=useRef(),request=useRef(),timer=useRef();
  const [text,setText]=useState(''),[reply,setReply]=useState(''),[mode,setMode]=useState('');
  const lang=en?'en':'zh',labels=copy[lang],busy=mode==='sending';
  useLayoutEffect(()=>{
    const node=mount.current;
    face.current=new Face(node);
    const resize=new ResizeObserver(()=>face.current.onWindowResize());
    resize.observe(node);
    return ()=>{clearTimeout(timer.current);resize.disconnect();request.current?.abort();node.replaceChildren()};
  },[]);
  function pose(value){
    face.current.setEmotionSet({...neutral,...value},still?0:180);
  }
  function preview(i){
    clearTimeout(timer.current);
    setText(labels.examples[i]);setReply('');setMode('example');
    pose(samples[i]);
    if(!still)timer.current=setTimeout(()=>pose(neutral),2800);
  }
  async function send(e){
    e.preventDefault();
    if(busy){request.current?.abort();return}
    if(!text.trim())return;
    clearTimeout(timer.current);
    const ctrl=request.current=new AbortController();
    const timeout=setTimeout(()=>ctrl.abort('timeout'),30000);
    setReply('');setMode('sending');pose(neutral);
    let last=Array(7).fill(0),hasText=false;
    try{
      await stream([{role:'system',content:instruction(lang)},{role:'user',content:text.trim()}],
        {maxNewTokens:64,temperature:.4,signal:ctrl.signal},token=>{
          if(ctrl.signal.aborted)return;
          if(token.text){hasText=true;setReply(prev=>prev+token.text)}
          if(Number.isFinite(token.valence)&&Number.isFinite(token.arousal)){
            last=blend(last,project(token.valence,token.arousal),.65);
            pose(weights(last));
          }
        });
      setMode(hasText?'done':'error');
    }catch{setMode(ctrl.signal.aborted&&ctrl.signal.reason!=='timeout'?'':'error')}
    finally{clearTimeout(timeout);request.current=null}
  }
  return <section id="emo" className="experience reveal">
    <div className="words">
      <small>{en?'01　 /　Continuous emotion modeling':'01　 /　连续情感建模'}</small>
      <h2>EmoManifold</h2>
      <p>{en?'A robot face should move with the conversation. EmoManifold reads a continuous affective signal from the hidden states of a language model as each token is generated, and drives facial expression in real time.':'机器人的表情应当跟着对话走，而不是等整句话说完再切换一个情绪标签。EmoManifold 在模型逐词生成时，从内部隐状态读取连续的情感变化，并实时驱动面部表情。'}</p>
      <form className="composer" onSubmit={send}>
        <input aria-label={labels.placeholder} placeholder={labels.placeholder} value={text} readOnly={busy} maxLength={800}
          onChange={e=>{setText(e.target.value);setReply('');setMode('');clearTimeout(timer.current);pose(neutral)}}/>
        <button type="submit" disabled={!busy&&!text.trim()}>{busy?labels.stop:labels.send}</button>
      </form>
      <div className="notice" role="status">{mode==='error'?(en?'The lab service is unavailable. Try a local example below.':'暂时无法连接实验室服务，可试用下方本地示例。'):busy&&!reply?(en?'Waiting for a response…':'正在等待回复…'):reply}</div>
      <div className="examples">
        <small>{en?'Try a local preview':'试一试 · 本地表情预览'}</small>
        {labels.examples.map((line,i)=><button type="button" key={line} disabled={busy} onClick={()=>preview(i)}>{line}</button>)}
      </div>
    </div>
    <div className="face"><div ref={mount} className="grimace" aria-hidden="true"/>
      <span>{mode==='example'?(en?'Preset expression · local preview':'预设表情 · 本地预览'):labels.emptyChat}</span>
    </div>
  </section>
}
