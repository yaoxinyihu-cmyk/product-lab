import type { MemeResult, Persona } from './types'
export async function generateMemePack(url:string,lines:string[],_name:string,_persona:Persona,style:string):Promise<MemeResult[]>{
 const im=new Image();im.src=url;await im.decode()
 const scale=Math.min(1440/Math.max(im.width,im.height),Math.max(1,720/Math.max(im.width,im.height)))
 const w=Math.round(im.width*scale),h=Math.round(im.height*scale)
 if(w<60||h<60)throw Error('图片太窄或太小，请换一张')
 return lines.map((caption,index)=>{
 const c=document.createElement('canvas'),g=c.getContext('2d')!
 const size=Math.max(9,Math.floor(Math.min(w*.084,h*.115)))
 const chars=Array.from(caption),mid=Math.ceil(chars.length/2)
 const rows=chars.length>10?[chars.slice(0,mid).join(''),chars.slice(mid).join('')]:[caption]
 const block=Math.ceil(size*(rows.length*1.2+.56))
 c.width=w;c.height=h+(style==='底部白条'?block:0)
 g.drawImage(im,0,0,w,h)
 const top=style==='底部白条'?h:style==='顶部大字'?0:h-block
 if(style==='底部白条'){g.fillStyle='#fff';g.fillRect(0,h,w,block)}
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 g.font='900 '+size+'px "Microsoft YaHei", sans-serif'
 rows.forEach((t,i)=>{
 const y=top+block/2+(i-(rows.length-1)/2)*size*1.2
 g.fillStyle='#111'
 if(style!=='底部白条'){g.strokeStyle='#080808';g.lineWidth=size*.13;g.strokeText(t,w/2,y,w*.94);g.fillStyle='#fff'}
 g.fillText(t,w/2,y,w*.94)
 })
 return {id:String(index),caption,template:style,dataUrl:c.toDataURL('image/png')}
 })
}
